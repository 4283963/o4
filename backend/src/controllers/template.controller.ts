import { Request, Response, NextFunction } from 'express';
import { templateService } from '../services/template.service';

export class TemplateController {
  async getTemplates(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await templateService.getAllTemplates();
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const templateController = new TemplateController();
