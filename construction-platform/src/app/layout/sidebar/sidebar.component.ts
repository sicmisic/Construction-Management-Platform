import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed">
      <div class="sidebar-header">
        <span class="logo">🏗️</span>
        <h2 *ngIf="!collapsed">ConstrMgr</h2>
        <button class="toggle-btn" (click)="toggleSidebar()">
          {{ collapsed ? '→' : '←' }}
        </button>
      </div>

      <nav class="sidebar-nav">
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
          <span class="icon">📊</span>
          <span *ngIf="!collapsed" class="label">Dashboard</span>
        </a>
        <a routerLink="/projects" routerLinkActive="active" class="nav-item">
          <span class="icon">🏗️</span>
          <span *ngIf="!collapsed" class="label">Projects</span>
        </a>
        <a routerLink="/tasks" routerLinkActive="active" class="nav-item">
          <span class="icon">✓</span>
          <span *ngIf="!collapsed" class="label">Tasks</span>
        </a>
        <a routerLink="/resources" routerLinkActive="active" class="nav-item">
          <span class="icon">👷</span>
          <span *ngIf="!collapsed" class="label">Resources</span>
        </a>
        <a routerLink="/schedule" routerLinkActive="active" class="nav-item">
          <span class="icon">📅</span>
          <span *ngIf="!collapsed" class="label">Schedule</span>
        </a>
        <a routerLink="/analytics" routerLinkActive="active" class="nav-item">
          <span class="icon">📈</span>
          <span *ngIf="!collapsed" class="label">Analytics</span>
        </a>
        <a routerLink="/settings" routerLinkActive="active" class="nav-item">
          <span class="icon">⚙️</span>
          <span *ngIf="!collapsed" class="label">Settings</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <div class="user-info" *ngIf="currentUser">
          <div class="avatar">{{ currentUser.name.charAt(0) }}</div>
          <div *ngIf="!collapsed" class="user-details">
            <div class="user-name">{{ currentUser.name }}</div>
            <div class="user-role">{{ formatRole(currentUser.role) }}</div>
          </div>
        </div>
        <button class="logout-btn" (click)="logout()" [title]="collapsed ? 'Logout' : ''">
          <span class="icon">🚪</span>
          <span *ngIf="!collapsed">Logout</span>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      height: 100vh;
      background: linear-gradient(180deg, #1e2a38 0%, #2d3748 100%);
      color: white;
      display: flex;
      flex-direction: column;
      transition: width 0.3s ease;
      position: fixed;
      left: 0;
      top: 0;
      z-index: 100;
      box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
    }

    .sidebar.collapsed {
      width: 80px;
    }

    .sidebar-header {
      padding: 24px 20px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      position: relative;
    }

    .logo {
      font-size: 32px;
    }

    .sidebar-header h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      white-space: nowrap;
    }

    .toggle-btn {
      position: absolute;
      right: -12px;
      top: 50%;
      transform: translateY(-50%);
      width: 24px;
      height: 24px;
      background: #ff6a00;
      border: none;
      border-radius: 50%;
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      transition: transform 0.2s;
    }

    .toggle-btn:hover {
      transform: translateY(-50%) scale(1.1);
    }

    .sidebar-nav {
      flex: 1;
      padding: 20px 0;
      overflow-y: auto;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 20px;
      color: rgba(255, 255, 255, 0.8);
      text-decoration: none;
      transition: all 0.2s;
      position: relative;
    }

    .collapsed .nav-item {
      justify-content: center;
      padding: 14px;
    }

    .nav-item .icon {
      font-size: 24px;
      min-width: 24px;
      text-align: center;
    }

    .nav-item .label {
      font-size: 15px;
      font-weight: 500;
      white-space: nowrap;
    }

    .nav-item:hover {
      background: rgba(255, 255, 255, 0.1);
      color: white;
    }

    .nav-item.active {
      background: linear-gradient(90deg, #ff6a00 0%, rgba(255, 106, 0, 0.8) 100%);
      color: white;
      border-left: 4px solid #ffd700;
    }

    .nav-item.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4px;
      background: #ffd700;
    }

    .sidebar-footer {
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      padding: 16px;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 8px;
      margin-bottom: 12px;
    }

    .collapsed .user-info {
      justify-content: center;
    }

    .avatar {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #ff6a00, #ffd700);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 18px;
      flex-shrink: 0;
    }

    .user-details {
      flex: 1;
      overflow: hidden;
    }

    .user-name {
      font-size: 14px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-role {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.6);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .logout-btn {
      width: 100%;
      padding: 12px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 8px;
      color: white;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all 0.2s;
    }

    .collapsed .logout-btn {
      padding: 12px;
    }

    .logout-btn:hover {
      background: rgba(255, 106, 0, 0.3);
      border-color: #ff6a00;
    }

    .logout-btn .icon {
      font-size: 18px;
    }
  `]
})
export class SidebarComponent {
  collapsed = false;
  currentUser: any;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.currentUser = this.authService.currentUserValue;
  }

  toggleSidebar(): void {
    this.collapsed = !this.collapsed;
  }

  formatRole(role: string): string {
    return role.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  logout(): void {
    this.authService.logout();
  }
}
