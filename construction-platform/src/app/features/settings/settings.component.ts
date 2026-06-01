import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="settings-page">
      <div class="page-header">
        <div>
          <h1>Settings</h1>
          <p class="subtitle">Manage your account and preferences</p>
        </div>
      </div>

      <div class="settings-layout">

        <!-- Profile Card -->
        <div class="settings-card">
          <div class="sc-header">
            <h2>Profile</h2>
            <span class="sc-badge">Demo</span>
          </div>
          <div class="sc-body">
            <div class="profile-avatar-row">
              <div class="profile-avatar">{{ currentUser?.name?.charAt(0)?.toUpperCase() }}</div>
              <div>
                <div class="profile-name">{{ currentUser?.name }}</div>
                <div class="profile-role">{{ formatRole(currentUser?.role || '') }}</div>
              </div>
            </div>

            <div class="form-group">
              <label>Full Name</label>
              <input type="text" [value]="currentUser?.name" disabled/>
            </div>
            <div class="form-group">
              <label>Email Address</label>
              <input type="email" [value]="currentUser?.email" disabled/>
            </div>
            <div class="form-group">
              <label>Role</label>
              <input type="text" [value]="formatRole(currentUser?.role || '')" disabled/>
            </div>

            <div class="info-note">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              Profile editing is disabled in demo mode.
            </div>
          </div>
        </div>

        <!-- Preferences Card -->
        <div class="settings-card">
          <div class="sc-header">
            <h2>Preferences</h2>
          </div>
          <div class="sc-body pref-body">
            <div class="pref-item">
              <div class="pref-icon icon-blue">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div class="pref-text">
                <h4>Email Notifications</h4>
                <p>Receive email updates about your projects</p>
              </div>
              <label class="toggle">
                <input type="checkbox" [(ngModel)]="emailNotifications"/>
                <span class="slider"></span>
              </label>
            </div>

            <div class="pref-item">
              <div class="pref-icon icon-violet">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                  <path *ngIf="!darkMode" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
                  <g *ngIf="darkMode">
                    <circle cx="12" cy="12" r="5"/>
                    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
                  </g>
                </svg>
              </div>
              <div class="pref-text">
                <h4>Dark Mode</h4>
                <p>Switch between light and dark theme</p>
              </div>
              <label class="toggle">
                <input type="checkbox" [(ngModel)]="darkMode" (change)="toggleDarkMode()"/>
                <span class="slider"></span>
              </label>
            </div>

            <div class="pref-item">
              <div class="pref-icon icon-green">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                  <path d="M18 20V10M12 20V4M6 20v-6"/>
                </svg>
              </div>
              <div class="pref-text">
                <h4>Weekly Reports</h4>
                <p>Get weekly project performance summaries</p>
              </div>
              <label class="toggle">
                <input type="checkbox" [(ngModel)]="weeklyReports"/>
                <span class="slider"></span>
              </label>
            </div>
          </div>
        </div>

        <!-- Danger Zone -->
        <div class="settings-card danger-card">
          <div class="sc-header">
            <h2>Danger Zone</h2>
          </div>
          <div class="sc-body">
            <p class="danger-desc">The following action will sign you out of your account.</p>
            <button class="btn-danger" (click)="showLogoutConfirm = true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
              </svg>
              Sign Out of Account
            </button>
          </div>
        </div>

      </div>
    </div>

    <div *ngIf="showLogoutConfirm" class="modal-overlay" (click)="showLogoutConfirm = false">
      <div class="modal modal-small" (click)="$event.stopPropagation()">
        <h2>Sign out?</h2>
        <p>You will be redirected to the login page.</p>
        <div class="modal-actions">
          <button class="btn-secondary" (click)="showLogoutConfirm = false">Cancel</button>
          <button class="btn-danger" (click)="logout()">Sign out</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-page { padding: 0; }

    .settings-layout {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xl);
      max-width: 720px;
    }

    .settings-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-xs);
      overflow: hidden;
    }

    .sc-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--spacing-xl) var(--spacing-2xl);
      border-bottom: 1px solid var(--border);

      h2 { margin: 0; font-size: 16px; font-weight: 700; }
    }

    .sc-badge {
      background: var(--warning-light);
      color: var(--warning);
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 3px 8px;
      border-radius: var(--radius-full);
    }

    .sc-body {
      padding: var(--spacing-2xl);
    }

    /* Profile */
    .profile-avatar-row {
      display: flex;
      align-items: center;
      gap: var(--spacing-lg);
      margin-bottom: var(--spacing-2xl);
      padding-bottom: var(--spacing-2xl);
      border-bottom: 1px solid var(--border);
    }

    .profile-avatar {
      width: 56px;
      height: 56px;
      border-radius: var(--radius-lg);
      background: var(--primary);
      color: #fff;
      font-size: 22px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .profile-name {
      font-size: 16px;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 3px;
    }

    .profile-role {
      font-size: 13px;
      color: var(--text-secondary);
    }

    .form-group {
      margin-bottom: var(--spacing-lg);

      label {
        display: block;
        margin-bottom: 6px;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: var(--text-tertiary);
      }

      input {
        width: 100%;
        padding: 10px var(--spacing-md);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        font-family: inherit;
        font-size: 14px;
        color: var(--text-primary);
        background: var(--bg-surface);
        box-sizing: border-box;
        outline: none;

        &:disabled {
          background: var(--bg-surface-2);
          color: var(--text-secondary);
          cursor: not-allowed;
        }
      }
    }

    .info-note {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      background: var(--info-light);
      color: var(--info);
      padding: var(--spacing-md) var(--spacing-lg);
      border-radius: var(--radius-md);
      font-size: 13px;
      font-weight: 500;
      margin-top: var(--spacing-lg);

      svg { width: 16px; height: 16px; flex-shrink: 0; }
    }

    /* Preferences */
    .pref-body { padding: 0 !important; }

    .pref-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-lg);
      padding: var(--spacing-xl) var(--spacing-2xl);
      border-bottom: 1px solid var(--border-light);
      transition: background var(--transition-fast);

      &:last-child { border-bottom: none; }
      &:hover { background: var(--bg-surface-2); }
    }

    .pref-icon {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      svg { width: 18px; height: 18px; }

      &.icon-blue   { background: #DBEAFE; color: #1D4ED8; }
      &.icon-violet { background: #EDE9FE; color: #7C3AED; }
      &.icon-green  { background: var(--success-light); color: var(--success); }
    }

    .pref-text {
      flex: 1;

      h4 { margin: 0 0 3px 0; font-size: 14px; font-weight: 600; }
      p  { margin: 0; font-size: 12px; color: var(--text-secondary); }
    }

    .toggle {
      position: relative;
      display: inline-block;
      width: 48px;
      height: 26px;
      flex-shrink: 0;

      input { opacity: 0; width: 0; height: 0; }

      .slider {
        position: absolute;
        cursor: pointer;
        inset: 0;
        background: var(--border);
        transition: var(--transition-base);
        border-radius: 26px;

        &::before {
          content: '';
          position: absolute;
          height: 18px;
          width: 18px;
          left: 4px;
          bottom: 4px;
          background: white;
          transition: var(--transition-base);
          border-radius: 50%;
          box-shadow: var(--shadow-sm);
        }
      }

      input:checked + .slider { background: var(--primary); }
      input:checked + .slider::before { transform: translateX(22px); }
    }

    /* Danger zone */
    .danger-card { border-color: #FECACA; }

    .danger-desc {
      color: var(--text-secondary);
      font-size: 14px;
      margin: 0 0 var(--spacing-xl) 0;
    }

    .btn-danger svg { width: 16px; height: 16px; }
  `]
})
export class SettingsComponent {
  currentUser: any;
  emailNotifications = true;
  darkMode = false;
  weeklyReports = true;
  showLogoutConfirm = false;

  constructor(private authService: AuthService) {
    this.currentUser = this.authService.currentUserValue;
    this.darkMode = document.body.classList.contains('dark-theme');
  }

  formatRole(role: string): string {
    return role.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  toggleDarkMode(): void {
    if (this.darkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
