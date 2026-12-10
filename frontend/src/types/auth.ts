export type UserRole = 'admin' | 'faculty' | 'student';

export interface AuthSession {
  role: UserRole;
  id: string;
  name: string;
  identifier: string; // Username for admin/faculty, PRN for student
  department?: string;
  semester?: string;
  requiresPasswordChange?: boolean;
}