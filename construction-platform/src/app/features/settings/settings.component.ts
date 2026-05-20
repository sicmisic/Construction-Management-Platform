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
          <p class="note">💡 This is a demo. Profile editing is not available.</p>
        </div>

        <div class="settings-card">
          <h2>Preferences</h2>
          <div class="preference-item">
            <div class="preference-info">
              <h4>Email Notifications</h4>
              <p>Receive email updates about your projects</p>
            </div>
            <label class="toggle">
              <input type="checkbox" [(ngModel)]="emailNotifications" />
              <span class="slider"></span>
            </label>
          </div>

          <div class="preference-item">
            <div class="preference-info">
              <h4>Dark Mode</h4>
              <p>Switch to dark theme</p>
            </div>
            <label class="toggle">
              <input type="checkbox" [(ngModel)]="darkMode" />
              <span class="slider"></span>
            </label>
          </div>

          <div class="preference-item">
            <div class="preference-info">
              <h4>Weekly Reports</h4>
              <p>Get weekly project summaries</p>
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
      animation: fadeIn 0.5s;

      h1 {
        margin: 0 0 8px 0;
        font-size: 32px;
        font-weight: 700;
        color: #1e2a38;
      }

      .subtitle {
        margin: 0 0 32px 0;
        color: #6b7280;
      }

      .settings-grid {
        display: flex;
        flex-direction: column;
        gap: 24px;
        max-width: 800px;
      }

      .settings-card {
        background: white;
        padding: 32px;
        border-radius: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

        h2 {
          margin: 0 0 24px 0;
          font-size: 20px;
          font-weight: 700;
          color: #1e2a38;
        }

        .form-group {
          margin-bottom: 20px;

          label {
            display: block;
            margin-bottom: 8px;
            color: #374151;
            font-weight: 600;
            font-size: 14px;
          }

          input {
            width: 100%;
            padding: 12px 16px;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            font-size: 15px;
            box-sizing: border-box;

            &:disabled {
              background: #f9fafb;
              color: #6b7280;
            }
          }
        }

        .note {
          margin: 16px 0 0 0;
          padding: 12px;
          background: #fef3c7;
          border-radius: 8px;
          color: #92400e;
          font-size: 14px;
        }

        .preference-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 0;
          border-bottom: 1px solid #e5e7eb;

          &:last-child {
            border-bottom: none;
          }

          .preference-info {
            h4 {
              margin: 0 0 4px 0;
              font-size: 16px;
              color: #1e2a38;
            }

            p {
              margin: 0;
              font-size: 14px;
              color: #6b7280;
            }
          }
        }

        &.danger-zone {
          border: 2px solid #fecaca;

          p {
            color: #6b7280;
            margin-bottom: 16px;
          }
        }
      }

      .toggle {
        position: relative;
        display: inline-block;
        width: 56px;
        height: 30px;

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
          background-color: #e5e7eb;
          transition: 0.3s;
          border-radius: 30px;

          &:before {
            position: absolute;
            content: "";
            height: 22px;
            width: 22px;
            left: 4px;
            bottom: 4px;
            background-color: white;
            transition: 0.3s;
            border-radius: 50%;
          }
        }

        input:checked + .slider {
          background: linear-gradient(135deg, #667eea, #764ba2);
        }

        input:checked + .slider:before {
          transform: translateX(26px);
        }
      }

      .btn-danger {
        padding: 12px 24px;
        background: #ef4444;
        color: white;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.2s;

        &:hover {
          background: #dc2626;
        }
      }

      .btn-secondary {
        padding: 12px 24px;
        background: #f3f4f6;
        color: #1e2a38;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;

        &:hover {
          background: #e5e7eb;
        }
      }
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal {
      background: white;
      border-radius: 16px;
      padding: 32px;
      max-width: 400px;
      width: 90%;

      h2 {
        margin: 0 0 16px 0;
        color: #1e2a38;
      }

      p {
        margin: 0 0 24px 0;
        color: #6b7280;
      }

      .modal-actions {
        display: flex;
        gap: 12px;
        justify-content: flex-end;
      }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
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
