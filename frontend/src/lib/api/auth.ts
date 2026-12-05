// /api/auth calls and the user type they return (UC-01, D3, D4).
import { api } from "./client";

export type Role = "CUSTOMER" | "CLOTHING_PROVIDER" | "ADMINISTRATOR";
export type ProviderType = "INDIVIDUAL" | "BOUTIQUE";
export type HandoverOption = "PICKUP" | "DELIVERY";

export type User = {
  userId: number;
  name: string;
  email: string;
  role: Role;
  phone: string;
  city: string | null;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  accountStatus: "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED";
  providerType: ProviderType | null;
  boutiqueName: string | null;
  about: string | null;
  pickupAddress: string | null;
  handoverOptions: HandoverOption[] | null;
  photoUrl: string | null;
};

export type Session = { accessToken: string; remember: boolean; user: User };

export type RegisterInput = {
  role: "CUSTOMER" | "CLOTHING_PROVIDER";
  name: string;
  email: string;
  phone: string;
  city: string;
  password: string;
  acceptTerms: boolean;
  providerType?: ProviderType;
  boutiqueName?: string;
};

type Resend = { retryAfter: number };
type Message = { detail: string };

export const authApi = {
  register: (input: RegisterInput) => api<Resend>("/auth/register", { method: "POST", body: input }),
  verifyEmail: (email: string, code: string) =>
    api<Session>("/auth/verify-email", { method: "POST", body: { email, code } }),
  resendCode: (email: string) => api<Resend>("/auth/resend-code", { method: "POST", body: { email } }),
  login: (email: string, password: string, remember: boolean) =>
    api<Session>("/auth/login", { method: "POST", body: { email, password, remember } }),
  refresh: () => api<Session>("/auth/refresh", { method: "POST", retry: false }),
  logout: () => api<Message>("/auth/logout", { method: "POST", retry: false }),
  forgotPassword: (email: string) => api<Message>("/auth/forgot-password", { method: "POST", body: { email } }),
  resetPassword: (token: string, password: string) =>
    api<Message>("/auth/reset-password", { method: "POST", body: { token, password } }),
};
