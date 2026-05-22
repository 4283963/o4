import client from './client';
import { LoginRequest, LoginResponse, ApiResponse } from '../types';

export const login = (data: LoginRequest) => {
  return client.post<ApiResponse<LoginResponse>>('/auth/login', data);
};
