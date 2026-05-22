export interface User {
  id: number;
  phone: string;
  name: string;
  role: string;
}

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface TemplateStep {
  id: number;
  template_id: number;
  name: string;
  description: string;
  sort_order: number;
  requires_evidence: number;
  created_at: string;
  updated_at: string;
}

export interface TransferTemplate {
  id: number;
  name: string;
  code: string;
  type: string;
  description: string;
  created_at: string;
  updated_at: string;
  steps: TemplateStep[];
}

export interface Evidence {
  id: number;
  transfer_id: number;
  transfer_step_id: number;
  file_name: string;
  file_path: string;
  thumbnail_path: string;
  file_size: number;
  mime_type: string;
  uploaded_by: number;
  created_at: string;
  updated_at: string;
}

export interface TransferStep {
  id: number;
  transfer_id: number;
  template_step_id: number;
  name: string;
  description: string;
  sort_order: number;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  requires_evidence: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  evidences: Evidence[];
}

export interface Transfer {
  id: number;
  order_no: string;
  template_id: number;
  user_id: number;
  vehicle_plate: string;
  owner_name: string;
  buyer_name: string;
  buyer_id_card: string;
  status: 'in_progress' | 'completed' | 'cancelled';
  progress: number;
  remark: string;
  created_at: string;
  updated_at: string;
  user_name: string;
  template_name: string;
  steps: TransferStep[];
}

export interface CreateTransferRequest {
  template_id: number;
  vehicle_plate: string;
  owner_name: string;
  buyer_name: string;
  buyer_id_card: string;
  remark?: string;
}

export interface UpdateStepRequest {
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
}

export type TransferStatus = 'all' | 'in_progress' | 'completed' | 'cancelled';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}
