import { BaseRepository } from './base.repository';
import { TransferStep, StepStatus, Evidence } from '../types';
import { db } from '../config/database';

export class StepRepository extends BaseRepository<TransferStep> {
  protected tableName = 'transfer_steps';

  findByTransferId(transferId: number): TransferStep[] {
    const stmt = db.prepare('SELECT * FROM transfer_steps WHERE transfer_id = ? ORDER BY sort_order');
    return stmt.all(transferId) as TransferStep[];
  }

  findByTransferIdWithEvidences(transferId: number): (TransferStep & { evidences: Evidence[] })[] {
    const steps = this.findByTransferId(transferId);
    const evidenceStmt = db.prepare('SELECT * FROM evidences WHERE transfer_step_id = ?');
    
    return steps.map((step) => ({
      ...step,
      evidences: evidenceStmt.all(step.id) as Evidence[],
    }));
  }

  updateStatus(id: number, status: StepStatus): boolean {
    const completedAt = status === 'completed' ? 'CURRENT_TIMESTAMP' : 'NULL';
    const stmt = db.prepare(`
      UPDATE transfer_steps 
      SET status = ?, completed_at = ${completedAt}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    const result = stmt.run(status, id);
    return result.changes > 0;
  }

  countCompletedByTransferId(transferId: number): number {
    const stmt = db.prepare(
      "SELECT COUNT(*) as count FROM transfer_steps WHERE transfer_id = ? AND status = 'completed'"
    );
    const result = stmt.get(transferId) as { count: number };
    return result.count;
  }

  countByTransferId(transferId: number): number {
    const stmt = db.prepare('SELECT COUNT(*) as count FROM transfer_steps WHERE transfer_id = ?');
    const result = stmt.get(transferId) as { count: number };
    return result.count;
  }
}

export const stepRepository = new StepRepository();
