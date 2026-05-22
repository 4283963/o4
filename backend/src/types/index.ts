export type StepStatus = 'pending' | 'in_progress' | 'completed' | 'skipped';

export type TransferStatus = 'in_progress' | 'completed' | 'cancelled';

export type TransferType = 'local' | 'outbound' | 'inherit' | 'gift';

export type UserRole = 'agent' | 'dealer' | 'admin';

export interface User {
  id: number;
  phone: string;
  name: string;
  password: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface ProcessTemplate {
  id: number;
  name: string;
  code: string;
  type: TransferType;
  description: string;
  created_at: string;
  updated_at: string;
  steps?: TemplateStep[];
}

export interface TemplateStep {
  id: number;
  template_id: number;
  name: string;
  description: string;
  sort_order: number;
  requires_evidence: boolean;
  created_at: string;
  updated_at: string;
}

export interface TransferOrder {
  id: number;
  order_no: string;
  template_id: number;
  user_id: number;
  vehicle_plate: string;
  owner_name: string;
  buyer_name: string;
  buyer_id_card: string;
  status: TransferStatus;
  progress: number;
  remark: string;
  created_at: string;
  updated_at: string;
  template?: ProcessTemplate;
  steps?: TransferStep[];
  user?: User;
}

export interface TransferStep {
  id: number;
  transfer_id: number;
  template_step_id: number;
  name: string;
  description: string;
  sort_order: number;
  status: StepStatus;
  requires_evidence: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  evidences?: Evidence[];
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

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: Omit<User, 'password'>;
}

export interface CreateTransferRequest {
  template_id: number;
  vehicle_plate: string;
  owner_name: string;
  buyer_name: string;
  buyer_id_card: string;
  remark?: string;
}

export interface UpdateStepStatusRequest {
  status: StepStatus;
}

export interface TransferListQuery {
  status?: TransferStatus;
  keyword?: string;
  page?: number;
  page_size?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}
