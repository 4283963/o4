import { Request, Response, NextFunction } from 'express';
import { transferService } from '../services/transfer.service';
import { uploadService } from '../services/upload.service';
import { 
  CreateTransferRequest, 
  UpdateStepStatusRequest, 
  TransferListQuery 
} from '../types';
import { AppError } from '../utils';

export class TransferController {
  async getTransfers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = req.query as TransferListQuery;
      const result = await transferService.getTransferList({
        status: query.status,
        keyword: query.keyword,
        page: query.page ? Number(query.page) : undefined,
        page_size: query.page_size ? Number(query.page_size) : undefined,
      });
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTransfer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        throw new AppError('无效的ID', 400);
      }
      const result = await transferService.getTransferDetail(id);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async createTransfer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('未认证', 401);
      }
      const result = await transferService.createTransfer(
        req.body as CreateTransferRequest,
        req.user.userId
      );
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateStepStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const transferId = Number(req.params.id);
      const stepId = Number(req.params.stepId);
      if (isNaN(transferId) || isNaN(stepId)) {
        throw new AppError('无效的ID', 400);
      }
      const result = await transferService.updateStepStatus(
        transferId,
        stepId,
        req.body as UpdateStepStatusRequest
      );
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async uploadEvidence(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('未认证', 401);
      }
      if (!req.file) {
        throw new AppError('请选择要上传的文件', 400);
      }
      const transferId = Number(req.params.id);
      const stepId = Number(req.params.stepId);
      if (isNaN(transferId) || isNaN(stepId)) {
        throw new AppError('无效的ID', 400);
      }
      const result = await uploadService.uploadEvidence(
        transferId,
        stepId,
        req.file,
        req.user.userId
      );
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteEvidence(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const transferId = Number(req.params.id);
      const stepId = Number(req.params.stepId);
      const evidenceId = Number(req.params.evidenceId);
      if (isNaN(transferId) || isNaN(stepId) || isNaN(evidenceId)) {
        throw new AppError('无效的ID', 400);
      }
      await uploadService.deleteEvidence(transferId, stepId, evidenceId);
      res.json({
        success: true,
        message: '删除成功',
      });
    } catch (error) {
      next(error);
    }
  }
}

export const transferController = new TransferController();
