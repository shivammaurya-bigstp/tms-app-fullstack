export const Role = {
  ADMIN: 'ADMIN',
  TRANSPORT_OWNER: 'TRANSPORT_OWNER',
  TRANSPORT_EMPLOYEE: 'TRANSPORT_EMPLOYEE',
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export interface SignupDto {
  firmName: string;
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface FirmDto {
  id: string;
  name: string;
}

export interface UserDto {
  id: string;
  email: string;
  role: Role;
  firmId: string | null;
}

export interface AuthResponse {
  token: string;
  user: UserDto;
  firm: FirmDto | null;
}

export interface MeResponse {
  user: UserDto;
  firm: FirmDto | null;
}
