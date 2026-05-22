import { BaseRepository } from './base.repository';
import { ProcessTemplate, TemplateStep } from '../types';
import { db } from '../config/database';

export class TemplateRepository extends BaseRepository<ProcessTemplate> {
  protected tableName = 'transfer_templates';

  findAllWithSteps(): (ProcessTemplate & { steps: TemplateStep[] })[] {
    const templates = this.findAll();
    const stmt = db.prepare('SELECT * FROM template_steps WHERE template_id = ? ORDER BY sort_order');
    
    return templates.map((template) => ({
      ...template,
      steps: stmt.all(template.id) as TemplateStep[],
    }));
  }

  findWithSteps(id: number): (ProcessTemplate & { steps: TemplateStep[] }) | undefined {
    const template = this.findById(id);
    if (!template) return undefined;

    const stmt = db.prepare('SELECT * FROM template_steps WHERE template_id = ? ORDER BY sort_order');
    const steps = stmt.all(id) as TemplateStep[];

    return { ...template, steps };
  }

  findByCode(code: string): ProcessTemplate | undefined {
    const stmt = this.query('SELECT * FROM transfer_templates WHERE code = ?');
    return stmt.get(code) as ProcessTemplate | undefined;
  }

  addStep(templateId: number, step: Omit<TemplateStep, 'id' | 'template_id' | 'created_at' | 'updated_at'>): number {
    const stmt = db.prepare(`
      INSERT INTO template_steps (template_id, name, description, sort_order, requires_evidence)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      templateId,
      step.name,
      step.description,
      step.sort_order,
      step.requires_evidence ? 1 : 0
    );
    return result.lastInsertRowid as number;
  }

  deleteStepsByTemplateId(templateId: number): boolean {
    const stmt = db.prepare('DELETE FROM template_steps WHERE template_id = ?');
    const result = stmt.run(templateId);
    return result.changes > 0;
  }
}

export const templateRepository = new TemplateRepository();
