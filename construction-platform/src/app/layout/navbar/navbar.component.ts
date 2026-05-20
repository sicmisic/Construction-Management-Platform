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
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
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
      info: 'i',
      success: '✓',
      warning: '!',
      error: 'x'
    };
    return icons[type] || 'i';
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
