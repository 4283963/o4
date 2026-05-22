import { BaseRepository } from './base.repository';
import { TransferOrder, TransferStatus, TransferStep, ProcessTemplate, User, Evidence } from '../types';
import { db } from '../config/database';

export class TransferRepository extends BaseRepository<TransferOrder> {
  protected tableName = 'transfer_orders';

  findAllWithDetails(
    status?: TransferStatus,
    keyword?: string,
    page = 1,
    pageSize = 10
  ): { items: TransferOrder[]; total: number } {
    let whereClause = 'WHERE 1=1';
    const params: unknown[] = [];

    if (status) {
      whereClause += ' AND t.status = ?';
      params.push(status);
    }

    if (keyword) {
      whereClause += ' AND (t.order_no LIKE ? OR t.vehicle_plate LIKE ? OR t.buyer_name LIKE ? OR t.owner_name LIKE ?)';
      const keywordParam = `%${keyword}%`;
      params.push(keywordParam, keywordParam, keywordParam, keywordParam);
    }

    const countStmt = db.prepare(`SELECT COUNT(*) as count FROM transfer_orders t ${whereClause}`);
    const countResult = countStmt.get(...params) as { count: number };

    const offset = (page - 1) * pageSize;
    const stmt = db.prepare(`
      SELECT t.*, 
             u.name as user_name, u.phone as user_phone, u.role as user_role,
             tm.name as template_name, tm.code as template_code, tm.type as template_type
      FROM transfer_orders t
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN transfer_templates tm ON t.template_id = tm.id
      ${whereClause}
      ORDER BY t.created_at DESC
      LIMIT ? OFFSET ?
    `);
    
    const items = stmt.all(...params, pageSize, offset) as (TransferOrder & {
      user_name: string;
      user_phone: string;
      user_role: string;
      template_name: string;
      template_code: string;
      template_type: string;
    })[];

    const formattedItems = items.map((item) => ({
      ...item,
      user: {
        id: item.user_id,
        name: item.user_name,
        phone: item.user_phone,
        role: item.user_role,
      } as User,
      template: {
        id: item.template_id,
        name: item.template_name,
        code: item.template_code,
        type: item.template_type,
      } as ProcessTemplate,
    })) as TransferOrder[];

    return { items: formattedItems, total: countResult.count };
  }

  findByIdWithDetails(id: number): (TransferOrder & {
    template: ProcessTemplate;
    steps: (TransferStep & { evidences: Evidence[] })[];
    user: User;
  }) | undefined {
    const stmt = db.prepare(`
      SELECT t.*, 
             u.name as user_name, u.phone as user_phone, u.role as user_role,
             tm.name as template_name, tm.code as template_code, tm.type as template_type, tm.description as template_description
      FROM transfer_orders t
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN transfer_templates tm ON t.template_id = tm.id
      WHERE t.id = ?
    `);
    
    const result = stmt.get(id) as (TransferOrder & {
      user_name: string;
      user_phone: string;
      user_role: string;
      template_name: string;
      template_code: string;
      template_type: string;
      template_description: string;
    }) | undefined;

    if (!result) return undefined;

    const stepsStmt = db.prepare(`
      SELECT ts.*,
             (SELECT JSON_GROUP_ARRAY(JSON_OBJECT(
               'id', e.id,
               'file_name', e.file_name,
               'file_path', e.file_path,
               'thumbnail_path', e.thumbnail_path,
               'file_size', e.file_size,
               'mime_type', e.mime_type,
               'uploaded_by', e.uploaded_by,
               'created_at', e.created_at
             )) FROM evidences e WHERE e.transfer_step_id = ts.id) as evidences_json
      FROM transfer_steps ts
      WHERE ts.transfer_id = ?
      ORDER BY ts.sort_order
    `);
    
    const steps = stepsStmt.all(id) as (TransferStep & { evidences_json: string | null })[];
    
    const formattedSteps = steps.map((step) => {
      let evidences: Evidence[] = [];
      if (step.evidences_json) {
        try {
          evidences = JSON.parse(step.evidences_json);
        } catch {
          evidences = [];
        }
      }
      const { evidences_json, ...rest } = step;
      return { ...rest, evidences };
    });

    return {
      ...result,
      user: {
        id: result.user_id,
        name: result.user_name,
        phone: result.user_phone,
        role: result.user_role,
      } as User,
      template: {
        id: result.template_id,
        name: result.template_name,
        code: result.template_code,
        type: result.template_type,
        description: result.template_description,
      } as ProcessTemplate,
      steps: formattedSteps,
    };
  }

  updateProgress(id: number, progress: number): boolean {
    const stmt = db.prepare('UPDATE transfer_orders SET progress = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    const result = stmt.run(progress, id);
    return result.changes > 0;
  }

  updateStatus(id: number, status: TransferStatus): boolean {
    const stmt = db.prepare('UPDATE transfer_orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    const result = stmt.run(status, id);
    return result.changes > 0;
  }

  findByOrderNo(orderNo: string): TransferOrder | undefined {
    const stmt = this.query('SELECT * FROM transfer_orders WHERE order_no = ?');
    return stmt.get(orderNo) as TransferOrder | undefined;
  }
}

export const transferRepository = new TransferRepository();
