import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, AuthSession } from '../models/user.model';
import { MockDatabaseService } from './mock-database.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly AUTH_KEY = 'construction_auth_session';
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor(
    private mockDb: MockDatabaseService,
    private router: Router
  ) {
    const session = this.getStoredSession();
    this.currentUserSubject = new BehaviorSubject<User | null>(session?.user || null);
    this.currentUser = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  login(email: string, password: string): boolean {
    const user = this.mockDb.users.find(u => u.email === email && u.password === password);

    if (user) {
      const session: AuthSession = {
        user: { ...user, password: '' }, // Don't store password
        token: this.generateFakeToken(),
        loginTime: new Date()
      };

      localStorage.setItem(this.AUTH_KEY, JSON.stringify(session));
      this.currentUserSubject.next(session.user);
      return true;
    }

    return false;
  }

  register(email: string, password: string, name: string, role: 'admin' | 'project_manager' | 'engineer'): boolean {
    // Check if user already exists
    if (this.mockDb.users.find(u => u.email === email)) {
      return false;
    }

    const newUser: User = {
      id: this.mockDb.users.length + 1,
      email,
      password,
      name,
      role,
      avatar: `https://i.pravatar.cc/150?img=${this.mockDb.users.length + 1}`
    };

    this.mockDb.users.push(newUser);

    // Auto-login after registration
    return this.login(email, password);
  }

  logout(): void {
    localStorage.removeItem(this.AUTH_KEY);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return this.currentUserValue !== null;
  }

  hasRole(roles: string[]): boolean {
    const user = this.currentUserValue;
    return user ? roles.includes(user.role) : false;
  }

  private getStoredSession(): AuthSession | null {
    const sessionData = localStorage.getItem(this.AUTH_KEY);
    return sessionData ? JSON.parse(sessionData) : null;
  }

  private generateFakeToken(): string {
    return 'fake-jwt-token-' + Math.random().toString(36).substring(2, 15);
  }
}
