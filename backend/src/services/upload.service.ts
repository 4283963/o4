import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { evidenceRepository } from '../repositories/evidence.repository';
import { transferRepository } from '../repositories/transfer.repository';
import { stepRepository } from '../repositories/step.repository';
import { AppError, logger } from '../utils';
import { Evidence } from '../types';

export class UploadService {
  async uploadEvidence(
    transferId: number,
    stepId: number,
    file: Express.Multer.File,
    uploadedBy: number
  ): Promise<Evidence> {
    const transfer = transferRepository.findById(transferId);
    if (!transfer) {
      throw new AppError('过户单不存在', 404);
    }

    const step = stepRepository.findById(stepId);
    if (!step || step.transfer_id !== transferId) {
      throw new AppError('步骤不存在', 404);
    }

    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    const thumbnailsDir = path.join(uploadPath, 'thumbnails');
    const fileName = path.basename(file.filename);
    const ext = path.extname(fileName);
    const thumbnailName = `${path.basename(fileName, ext)}-thumb${ext}`;
    const thumbnailPath = path.join(thumbnailsDir, thumbnailName);

    try {
      await sharp(file.path)
        .resize(200, 200, {
          fit: 'cover',
          position: 'center',
        })
        .toFile(thumbnailPath);
    } catch (error) {
      logger.error('生成缩略图失败:', error);
      throw new AppError('处理图片失败', 500);
    }

    const evidenceId = evidenceRepository.create({
      transfer_id: transferId,
      transfer_step_id: stepId,
      file_name: file.originalname,
      file_path: `/uploads/${fileName}`,
      thumbnail_path: `/uploads/thumbnails/${thumbnailName}`,
      file_size: file.size,
      mime_type: file.mimetype,
      uploaded_by: uploadedBy,
    });

    const evidence = evidenceRepository.findById(evidenceId);
    if (!evidence) {
      throw new AppError('创建凭证失败', 500);
    }

    return evidence;
  }

  async deleteEvidence(transferId: number, stepId: number, evidenceId: number): Promise<void> {
    const evidence = evidenceRepository.findById(evidenceId);
    if (!evidence) {
      throw new AppError('凭证不存在', 404);
    }

    if (evidence.transfer_id !== transferId || evidence.transfer_step_id !== stepId) {
      throw new AppError('凭证不属于该步骤', 400);
    }

    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    const filePath = path.join(__dirname, '../../', evidence.file_path);
    const thumbnailPath = path.join(__dirname, '../../', evidence.thumbnail_path);

    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      if (fs.existsSync(thumbnailPath)) {
        fs.unlinkSync(thumbnailPath);
      }
    } catch (error) {
      logger.error('删除文件失败:', error);
    }

    const deleted = evidenceRepository.delete(evidenceId);
    if (!deleted) {
      throw new AppError('删除凭证失败', 500);
    }
  }
}

export const uploadService = new UploadService();
