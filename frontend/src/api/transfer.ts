import client from './client';
import {
  Transfer,
  TransferTemplate,
  CreateTransferRequest,
  UpdateStepRequest,
  TransferStatus,
  ApiResponse,
  PaginatedResponse,
  Evidence,
  TransferStep,
} from '../types';

export const getTemplates = () => {
  return client.get<ApiResponse<TransferTemplate[]>>('/templates');
};

export const getTransfers = (
  status?: TransferStatus,
  keyword?: string,
  page = 1,
  pageSize = 20
) => {
  const params: Record<string, string | number> = {
    page,
    page_size: pageSize,
  };
  if (status && status !== 'all') {
    params.status = status;
  }
  if (keyword) {
    params.keyword = keyword;
  }
  return client.get<ApiResponse<PaginatedResponse<Transfer>>>('/transfers', {
    params,
  });
};

export const getTransfer = (id: number) => {
  return client.get<ApiResponse<Transfer>>(`/transfers/${id}`);
};

export const createTransfer = (data: CreateTransferRequest) => {
  return client.post<ApiResponse<Transfer>>('/transfers', data);
};

export const updateStepStatus = (
  transferId: number,
  stepId: number,
  data: UpdateStepRequest
) => {
  return client.put<ApiResponse<TransferStep>>(
    `/transfers/${transferId}/steps/${stepId}`,
    data
  );
};

export const uploadEvidence = (
  transferId: number,
  stepId: number,
  file: File
) => {
  const formData = new FormData();
  formData.append('file', file);
  return client.post<ApiResponse<Evidence>>(
    `/transfers/${transferId}/steps/${stepId}/evidence`,
    formData
  );
};

export const deleteEvidence = (
  transferId: number,
  stepId: number,
  evidenceId: number
) => {
  return client.delete<ApiResponse<null>>(
    `/transfers/${transferId}/steps/${stepId}/evidence/${evidenceId}`
  );
};
