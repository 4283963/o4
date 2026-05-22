import Joi from 'joi';
import { db } from '../config/database';
import { transferRepository } from '../repositories/transfer.repository';
import { stepRepository } from '../repositories/step.repository';
import { templateRepository } from '../repositories/template.repository';
import { 
  generateOrderNo, 
  calculateProgress, 
  AppError, 
  logger 
} from '../utils';
import {
  CreateTransferRequest,
  UpdateStepStatusRequest,
  TransferListQuery,
  TransferOrder,
  TransferStep,
  StepStatus,
  TransferStatus,
  PaginatedResponse,
} from '../types';

const createTransferSchema = Joi.object({
  template_id: Joi.number().required().messages({
    'any.required': '模板ID不能为空',
  }),
  vehicle_plate: Joi.string().required().messages({
    'any.required': '车牌号不能为空',
  }),
  owner_name: Joi.string().required().messages({
    'any.required': '原车主姓名不能为空',
  }),
  buyer_name: Joi.string().required().messages({
    'any.required': '买方姓名不能为空',
  }),
  buyer_id_card: Joi.string().required().messages({
    'any.required': '买方身份证号不能为空',
  }),
  remark: Joi.string().allow('').optional(),
});

const updateStepStatusSchema = Joi.object({
  status: Joi.string().valid('pending', 'in_progress', 'completed', 'skipped').required().messages({
    'any.only': '状态必须是 pending, in_progress, completed, skipped 之一',
    'any.required': '状态不能为空',
  }),
});

export class TransferService {
  async createTransfer(data: CreateTransferRequest, userId: number): Promise<TransferOrder> {
    const { error } = createTransferSchema.validate(data);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    const template = templateRepository.findWithSteps(data.template_id);
    if (!template) {
      throw new AppError('模板不存在', 404);
    }

    let orderNo = generateOrderNo();
    while (transferRepository.findByOrderNo(orderNo)) {
      orderNo = generateOrderNo();
    }

    const transaction = db.transaction(() => {
      const transferId = transferRepository.create({
        order_no: orderNo,
        template_id: data.template_id,
        user_id: userId,
        vehicle_plate: data.vehicle_plate,
        owner_name: data.owner_name,
        buyer_name: data.buyer_name,
        buyer_id_card: data.buyer_id_card,
        status: 'in_progress' as TransferStatus,
        progress: 0,
        remark: data.remark || '',
      });

      for (const templateStep of template.steps) {
        stepRepository.create({
          transfer_id: transferId,
          template_step_id: templateStep.id,
          name: templateStep.name,
          description: templateStep.description,
          sort_order: templateStep.sort_order,
          status: 'pending' as StepStatus,
          requires_evidence: templateStep.requires_evidence,
          completed_at: null,
        });
      }

      return transferId;
    });

    try {
      const transferId = transaction();
      const transfer = transferRepository.findByIdWithDetails(transferId);
      if (!transfer) {
        throw new AppError('创建过户单失败', 500);
      }
      return transfer;
    } catch (error) {
      logger.error('创建过户单失败:', error);
      throw new AppError('创建过户单失败', 500);
    }
  }

  async getTransferList(query: TransferListQuery): Promise<PaginatedResponse<TransferOrder>> {
    const page = query.page || 1;
    const pageSize = query.page_size || 10;

    const { items, total } = transferRepository.findAllWithDetails(
      query.status,
      query.keyword,
      page,
      pageSize
    );

    const totalPages = Math.ceil(total / pageSize);

    return {
      items,
      total,
      page,
      page_size: pageSize,
      total_pages: totalPages,
    };
  }

  async getTransferDetail(id: number): Promise<TransferOrder> {
    const transfer = transferRepository.findByIdWithDetails(id);
    if (!transfer) {
      throw new AppError('过户单不存在', 404);
    }
    return transfer;
  }

  async updateStepStatus(
    transferId: number,
    stepId: number,
    data: UpdateStepStatusRequest
  ): Promise<TransferStep> {
    const { error } = updateStepStatusSchema.validate(data);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    const transfer = transferRepository.findById(transferId);
    if (!transfer) {
      throw new AppError('过户单不存在', 404);
    }

    const step = stepRepository.findById(stepId);
    if (!step || step.transfer_id !== transferId) {
      throw new AppError('步骤不存在', 404);
    }

    const updated = stepRepository.updateStatus(stepId, data.status);
    if (!updated) {
      throw new AppError('更新步骤状态失败', 500);
    }

    const totalSteps = stepRepository.countByTransferId(transferId);
    const completedSteps = stepRepository.countCompletedByTransferId(transferId);
    const progress = calculateProgress(totalSteps, completedSteps);
    
    transferRepository.updateProgress(transferId, progress);

    if (progress === 100) {
      transferRepository.updateStatus(transferId, 'completed');
    } else if (transfer.status === 'completed') {
      transferRepository.updateStatus(transferId, 'in_progress');
    }

    const updatedStep = stepRepository.findById(stepId);
    if (!updatedStep) {
      throw new AppError('获取步骤信息失败', 500);
    }

    return updatedStep;
  }
}

export const transferService = new TransferService();
