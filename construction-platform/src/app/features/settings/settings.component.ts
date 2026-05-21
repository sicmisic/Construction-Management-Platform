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
      <h1>Settings</h1>
      <p class="subtitle">Manage your account and preferences</p>

      <div class="settings-grid">
        <div class="settings-card">
          <h2>Profile Information</h2>
          <div class="form-group">
            <label>Name</label>
            <input type="text" [value]="currentUser?.name" disabled />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" [value]="currentUser?.email" disabled />
          </div>
          <div class="form-group">
            <label>Role</label>
            <input type="text" [value]="formatRole(currentUser?.role || '')" disabled />
          </div>
          <p class="note">
            <span class="material-icons">info</span>
            This is a demo. Profile editing is not available.
          </p>
        </div>

        <div class="settings-card">
          <h2>Preferences</h2>
          <div class="preference-item">
            <div class="preference-info">
              <span class="material-icons">email</span>
              <div>
                <h4>Email Notifications</h4>
                <p>Receive email updates about your projects</p>
              </div>
            </div>
            <label class="toggle">
              <input type="checkbox" [(ngModel)]="emailNotifications" />
              <span class="slider"></span>
            </label>
          </div>

          <div class="preference-item">
            <div class="preference-info">
              <span class="material-icons">{{ darkMode ? 'dark_mode' : 'light_mode' }}</span>
              <div>
                <h4>Dark Mode</h4>
                <p>Switch to dark theme</p>
              </div>
            </div>
            <label class="toggle">
              <input type="checkbox" [(ngModel)]="darkMode" (change)="toggleDarkMode()" />
              <span class="slider"></span>
            </label>
          </div>

          <div class="preference-item">
            <div class="preference-info">
              <span class="material-icons">assessment</span>
              <div>
                <h4>Weekly Reports</h4>
                <p>Get weekly project summaries</p>
              </div>
            </div>
            <label class="toggle">
              <input type="checkbox" [(ngModel)]="weeklyReports" />
              <span class="slider"></span>
            </label>
          </div>
        </div>

        <div class="settings-card danger-zone">
          <h2>Danger Zone</h2>
          <p>These actions cannot be undone</p>
          <button class="btn-danger" (click)="showLogoutConfirm = true">
            <span class="material-icons">logout</span>
            Logout from Account
          </button>
        </div>
      </div>
    </div>

    <div *ngIf="showLogoutConfirm" class="modal-overlay" (click)="showLogoutConfirm = false">
      <div class="modal" (click)="$event.stopPropagation()">
        <h2>Confirm Logout</h2>
        <p>Are you sure you want to logout?</p>
        <div class="modal-actions">
          <button class="btn-secondary" (click)="showLogoutConfirm = false">Cancel</button>
          <button class="btn-danger" (click)="logout()">Logout</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-page {
      padding: 0;

      h1 {
        margin: 0 0 var(--spacing-sm) 0;
        font-size: 28px;
        font-weight: 600;
        color: var(--text-primary);
      }

      .subtitle {
        margin: 0 0 var(--spacing-2xl) 0;
        color: var(--text-secondary);
      }

      .settings-grid {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-xl);
        max-width: 800px;
      }

      .settings-card {
        background: var(--bg-surface);
        border: 1px solid var(--border);
        padding: var(--spacing-2xl);
        border-radius: var(--radius-lg);

        h2 {
          margin: 0 0 var(--spacing-xl) 0;
          font-size: 18px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .form-group {
          margin-bottom: var(--spacing-lg);

          label {
            display: block;
            margin-bottom: var(--spacing-sm);
            color: var(--text-primary);
            font-weight: 600;
            font-size: 14px;
          }

          input {
            width: 100%;
            padding: var(--spacing-md);
            border: 1px solid var(--border);
            border-radius: var(--radius-md);
            font-size: 14px;
            box-sizing: border-box;
            background: var(--bg-surface);
            color: var(--text-primary);

            &:disabled {
              background: var(--bg-surface-2);
              color: var(--text-secondary);
            }
          }
        }

        .note {
          margin: var(--spacing-lg) 0 0 0;
          padding: var(--spacing-md);
          background: var(--warning-light);
          border-radius: var(--radius-md);
          color: #856404;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);

          .material-icons {
            font-size: 18px;
          }
        }

        .preference-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--spacing-lg) 0;
          border-bottom: 1px solid var(--border);

          &:last-child {
            border-bottom: none;
          }

          .preference-info {
            display: flex;
            align-items: center;
            gap: var(--spacing-md);
            flex: 1;

            .material-icons {
              font-size: 24px;
              color: var(--text-secondary);
            }

            h4 {
              margin: 0 0 var(--spacing-xs) 0;
              font-size: 15px;
              font-weight: 600;
              color: var(--text-primary);
            }

            p {
              margin: 0;
              font-size: 13px;
              color: var(--text-secondary);
            }
          }
        }

        &.danger-zone {
          border: 1px solid var(--danger-light);

          p {
            color: var(--text-secondary);
            margin-bottom: var(--spacing-lg);
          }
        }
      }

      .toggle {
        position: relative;
        display: inline-block;
        width: 52px;
        height: 28px;

        input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: var(--border);
          transition: var(--transition-base);
          border-radius: 28px;

          &:before {
            position: absolute;
            content: "";
            height: 20px;
            width: 20px;
            left: 4px;
            bottom: 4px;
            background-color: white;
            transition: var(--transition-base);
            border-radius: 50%;
          }
        }

        input:checked + .slider {
          background: var(--primary);
        }

        input:checked + .slider:before {
          transform: translateX(24px);
        }
      }

      .btn-danger {
        display: inline-flex;
        align-items: center;
        gap: var(--spacing-sm);

        .material-icons {
          font-size: 18px;
        }
      }
    }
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
