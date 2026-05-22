import Joi from 'joi';
import { userRepository } from '../repositories/user.repository';
import { generateToken, comparePassword, AppError } from '../utils';
import { LoginRequest, LoginResponse } from '../types';

const loginSchema = Joi.object({
  phone: Joi.string().pattern(/^1[3-9]\d{9}$/).required().messages({
    'string.pattern.base': '请输入正确的手机号',
    'any.required': '手机号不能为空',
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': '密码长度不能少于6位',
    'any.required': '密码不能为空',
  }),
});

export class AuthService {
  async login(data: LoginRequest): Promise<LoginResponse> {
    const { error } = loginSchema.validate(data);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    const user = userRepository.findByPhone(data.phone);
    if (!user) {
      throw new AppError('用户不存在', 401);
    }

    const isValid = comparePassword(data.password, user.password);
    if (!isValid) {
      throw new AppError('密码错误', 401);
    }

    const token = generateToken(user.id, user.role);
    const { password, ...userWithoutPassword } = user;

    return {
      token,
      user: userWithoutPassword,
    };
  }
}

export const authService = new AuthService();
