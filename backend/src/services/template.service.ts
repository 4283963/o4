import { templateRepository } from '../repositories/template.repository';
import { templates } from '../templates';
import { logger } from '../utils';
import { ProcessTemplate, TemplateStep } from '../types';

export class TemplateService {
  async syncTemplates(): Promise<void> {
    logger.info('开始同步流程模板...');

    for (const templateData of templates) {
      const existing = templateRepository.findByCode(templateData.template.code);
      
      if (existing) {
        templateRepository.deleteStepsByTemplateId(existing.id);
        for (const step of templateData.steps) {
          templateRepository.addStep(existing.id, step);
        }
        logger.info(`更新模板: ${templateData.template.name}`);
      } else {
        const templateId = templateRepository.create(templateData.template);
        for (const step of templateData.steps) {
          templateRepository.addStep(templateId, step);
        }
        logger.info(`创建模板: ${templateData.template.name}`);
      }
    }

    logger.info('流程模板同步完成');
  }

  async getAllTemplates(): Promise<(ProcessTemplate & { steps: TemplateStep[] })[]> {
    return templateRepository.findAllWithSteps();
  }

  async getTemplateById(id: number): Promise<(ProcessTemplate & { steps: TemplateStep[] }) | undefined> {
    return templateRepository.findWithSteps(id);
  }
}

export const templateService = new TemplateService();
