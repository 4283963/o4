import { BaseRepository } from './base.repository';
import { Evidence } from '../types';
import { db } from '../config/database';

export class EvidenceRepository extends BaseRepository<Evidence> {
  protected tableName = 'evidences';

  findByStepId(transferStepId: number): Evidence[] {
    const stmt = db.prepare('SELECT * FROM evidences WHERE transfer_step_id = ? ORDER BY created_at DESC');
    return stmt.all(transferStepId) as Evidence[];
  }

  create(evidence: Omit<Evidence, 'id' | 'created_at' | 'updated_at'>): number {
    const stmt = db.prepare(`
      INSERT INTO evidences (
        transfer_id, transfer_step_id, file_name, file_path, 
        thumbnail_path, file_size, mime_type, uploaded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      evidence.transfer_id,
      evidence.transfer_step_id,
      evidence.file_name,
      evidence.file_path,
      evidence.thumbnail_path,
      evidence.file_size,
      evidence.mime_type,
      evidence.uploaded_by
    );
    return result.lastInsertRowid as number;
  }
}

export const evidenceRepository = new EvidenceRepository();
