export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'client' | 'admin';
  createdAt: Date;
  updatedAt: Date;
  emailVerified?: boolean;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'client' | 'admin';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  role: 'client' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}
