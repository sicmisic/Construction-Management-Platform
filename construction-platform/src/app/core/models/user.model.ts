export interface User {
  id: number;
  email: string;
  password: string;
  role: 'admin' | 'project_manager' | 'engineer';
  name: string;
  avatar?: string;
}

export interface AuthSession {
  user: User;
  token: string;
  loginTime: Date;
}
