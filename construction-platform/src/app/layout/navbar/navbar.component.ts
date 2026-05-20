import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { FakeApiService } from '../../core/services/fake-api.service';
import { RealtimeSimulationService } from '../../core/services/realtime-simulation.service';
import { Notification } from '../../core/models/notification.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <nav class="navbar">
      <div class="search-container">
        <span class="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search projects, tasks, resources..."
          [(ngModel)]="searchQuery"
          (input)="onSearch()"
          class="search-input"
        />
      </div>

      <div class="navbar-actions">
        <div class="notification-container">
          <button class="icon-btn" (click)="toggleNotifications()">
            <span class="icon">🔔</span>
            <span *ngIf="unreadCount > 0" class="badge">{{ unreadCount }}</span>
          </button>

          <div *ngIf="showNotifications" class="notifications-panel">
            <div class="panel-header">
              <h3>Notifications</h3>
              <button *ngIf="unreadCount > 0" (click)="markAllRead()" class="mark-read-btn">
                Mark all read
              </button>
            </div>

            <div class="notifications-list">
              <div *ngIf="notifications.length === 0" class="empty-state">
                No notifications
              </div>

              <div
                *ngFor="let notification of notifications"
                class="notification-item"
                [class.unread]="!notification.read"
                (click)="markAsRead(notification)"
              >
                <span class="notification-icon" [class]="'type-' + notification.type">
                  {{ getNotificationIcon(notification.type) }}
                </span>
                <div class="notification-content">
                  <p class="notification-message">{{ notification.message }}</p>
                  <span class="notification-time">{{ formatTime(notification.timestamp) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="current-time">
          <span class="time-icon">🕐</span>
          <span class="time-text">{{ currentTime }}</span>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      height: 70px;
      background: white;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 32px;
      position: sticky;
      top: 0;
      z-index: 50;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .search-container {
      flex: 1;
      max-width: 500px;
      position: relative;
    }

    .search-icon {
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 18px;
      color: #9ca3af;
    }

    .search-input {
      width: 100%;
      padding: 12px 16px 12px 48px;
      border: 2px solid #e5e7eb;
      border-radius: 10px;
      font-size: 14px;
      transition: all 0.2s;
      background: #f9fafb;
    }

    .search-input:focus {
      outline: none;
      border-color: #ff6a00;
      background: white;
      box-shadow: 0 0 0 3px rgba(255, 106, 0, 0.1);
    }

    .navbar-actions {
      display: flex;
      align-items: center;
      gap: 24px;
    }

    .notification-container {
      position: relative;
    }

    .icon-btn {
      position: relative;
      width: 44px;
      height: 44px;
      background: #f9fafb;
      border: 2px solid #e5e7eb;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
    }

    .icon-btn:hover {
      background: #ff6a00;
      border-color: #ff6a00;
      transform: scale(1.05);
    }

    .icon-btn .icon {
      font-size: 20px;
    }

    .icon-btn:hover .icon {
      filter: brightness(0) invert(1);
    }

    .badge {
      position: absolute;
      top: -6px;
      right: -6px;
      background: #ef4444;
      color: white;
      border-radius: 12px;
      padding: 2px 6px;
      font-size: 11px;
      font-weight: 700;
      min-width: 20px;
      text-align: center;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }

    .notifications-panel {
      position: absolute;
      top: calc(100% + 12px);
      right: 0;
      width: 380px;
      max-height: 500px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
      overflow: hidden;
      animation: slideDown 0.2s ease-out;
    }

    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .panel-header {
      padding: 16px 20px;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .panel-header h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 700;
      color: #1e2a38;
    }

    .mark-read-btn {
      background: none;
      border: none;
      color: #ff6a00;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      padding: 4px 8px;
    }

    .mark-read-btn:hover {
      text-decoration: underline;
    }

    .notifications-list {
      max-height: 400px;
      overflow-y: auto;
    }

    .empty-state {
      padding: 40px 20px;
      text-align: center;
      color: #9ca3af;
      font-size: 14px;
    }

    .notification-item {
      display: flex;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid #f3f4f6;
      cursor: pointer;
      transition: background 0.2s;
    }

    .notification-item:hover {
      background: #f9fafb;
    }

    .notification-item.unread {
      background: #fff7ed;
    }

    .notification-icon {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      flex-shrink: 0;
    }

    .notification-icon.type-info {
      background: #dbeafe;
    }

    .notification-icon.type-success {
      background: #d1fae5;
    }

    .notification-icon.type-warning {
      background: #fed7aa;
    }

    .notification-icon.type-error {
      background: #fecaca;
    }

    .notification-content {
      flex: 1;
    }

    .notification-message {
      margin: 0 0 4px 0;
      font-size: 14px;
      color: #1e2a38;
      line-height: 1.4;
    }

    .notification-time {
      font-size: 12px;
      color: #9ca3af;
    }

    .current-time {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 16px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 8px;
      color: white;
      font-weight: 600;
      font-size: 14px;
    }

    .time-icon {
      font-size: 16px;
    }
  `]
})
export class NavbarComponent implements OnInit, OnDestroy {
  searchQuery = '';
  showNotifications = false;
  notifications: Notification[] = [];
  unreadCount = 0;
  currentTime = '';
  private subscriptions = new Subscription();

  constructor(
    private fakeApi: FakeApiService,
    private realtimeService: RealtimeSimulationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
    this.updateTime();
    setInterval(() => this.updateTime(), 1000);

    // Subscribe to real-time notification updates
    this.subscriptions.add(
      this.realtimeService.notificationUpdate$.subscribe(notification => {
        this.notifications.unshift(notification);
        this.updateUnreadCount();
      })
    );

    // Close notifications panel when clicking outside
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.notification-container')) {
        this.showNotifications = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadNotifications(): void {
    this.fakeApi.getNotifications().subscribe(notifications => {
      this.notifications = notifications;
      this.updateUnreadCount();
    });
  }

  updateUnreadCount(): void {
    this.unreadCount = this.notifications.filter(n => !n.read).length;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
  }

  markAsRead(notification: Notification): void {
    if (!notification.read) {
      this.fakeApi.markNotificationRead(notification.id).subscribe(() => {
        notification.read = true;
        this.updateUnreadCount();
      });
    }
  }

  markAllRead(): void {
    this.fakeApi.markAllNotificationsRead().subscribe(() => {
      this.notifications.forEach(n => n.read = true);
      this.updateUnreadCount();
    });
  }

  getNotificationIcon(type: string): string {
    const icons: any = {
      info: 'ℹ️',
      success: '✓',
      warning: '⚠️',
      error: '✖️'
    };
    return icons[type] || 'ℹ️';
  }

  formatTime(timestamp: Date): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  }

  updateTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  onSearch(): void {
    // Search implementation would filter data
    console.log('Searching for:', this.searchQuery);
  }
}
