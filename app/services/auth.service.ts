import { axiosInstance } from "../lib/axios";
import { AuthResponse, MessageResponse } from "../types/auth";

type LoginPayload = { email: string; password: string };
type RegisterPayload = LoginPayload & { firstName: string; lastName: string };
type VerifyEmailPayload = { email: string; code: string };
type VerifyResetPayload = { email: string; code: string };
type ResetPasswordPayload = { email: string; code: string; newPassword?: string; password?: string };

export const authService = {
  getMe: async (): Promise<AuthResponse> => {
    const { data } = await axiosInstance.get<AuthResponse>("/api/auth/me");
    return data;
  },

  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const { data } = await axiosInstance.post<AuthResponse>("/api/auth/login", payload);
    return data;
  },

  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const { data } = await axiosInstance.post<AuthResponse>("/api/auth/register", payload);
    return data;
  },

  logout: async (): Promise<MessageResponse> => {
    const { data } = await axiosInstance.post<MessageResponse>("/api/auth/logout");
    return data;
  },

  verifyEmail: async (payload: VerifyEmailPayload): Promise<AuthResponse> => {
    const { data } = await axiosInstance.post<AuthResponse>("/api/auth/verify-email", payload);
    return data;
  },
  
  resendVerification: async (payload: { email: string }): Promise<MessageResponse> => {
    const { data } = await axiosInstance.post<MessageResponse>("/api/auth/resend-verification", payload);
    return data;
  },

  forgotPassword: async (payload: { email: string }): Promise<MessageResponse> => {
    const { data } = await axiosInstance.post<MessageResponse>("/api/auth/forgot-password", payload);
    return data;
  },

  verifyPasswordReset: async (payload: VerifyResetPayload): Promise<MessageResponse> => {
    const { data } = await axiosInstance.post<MessageResponse>("/api/auth/verify-password-reset", payload);
    return data;
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<MessageResponse> => {
    const { data } = await axiosInstance.post<MessageResponse>("/api/auth/reset-password", payload);
    return data;
  },
};
