import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subscription, Observable } from 'rxjs';
import { FakeApiService } from '../../core/services/fake-api.service';
import { RealtimeSimulationService } from '../../core/services/realtime-simulation.service';
import { ThemeService } from '../../core/services/theme.service';
import { Project } from '../../core/models/project.model';
import { Task } from '../../core/models/task.model';
import { ActivityFeedItem } from '../../core/models/notification.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  loading = true;
  projects: Project[] = [];
  tasks: Task[] = [];
  activityFeed: ActivityFeedItem[] = [];
  isDarkTheme$: Observable<boolean>;

  stats = {
    totalProjects: 0,
    activeProjects: 0,
    delayedProjects: 0,
    completedProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    activeTasks: 0,
    overallProgress: 0
  };

  private subscriptions = new Subscription();

  constructor(
    private fakeApi: FakeApiService,
    private realtimeService: RealtimeSimulationService,
    private themeService: ThemeService
  ) {
    this.isDarkTheme$ = this.themeService.isDarkTheme$;
  }

  ngOnInit(): void {
    this.loadDashboardData();

    // Subscribe to real-time updates
    this.subscriptions.add(
      this.realtimeService.activityFeedUpdate$.subscribe(activity => {
        this.activityFeed.unshift(activity);
        if (this.activityFeed.length > 10) {
          this.activityFeed = this.activityFeed.slice(0, 10);
        }
      })
    );

    // Refresh data every 30 seconds
    setInterval(() => {
      this.refreshData();
    }, 30000);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadDashboardData(): void {
    this.loading = true;

    this.fakeApi.getProjects().subscribe(projects => {
      this.projects = projects;
      this.calculateStats();

      this.fakeApi.getTasks().subscribe(tasks => {
        this.tasks = tasks;
        this.calculateStats();

        this.fakeApi.getActivityFeed().subscribe(feed => {
          this.activityFeed = feed.slice(0, 10);
          this.loading = false;
        });
      });
    });
  }

  refreshData(): void {
    this.fakeApi.getProjects().subscribe(projects => {
      this.projects = projects;
      this.calculateStats();
    });
  }

  calculateStats(): void {
    this.stats.totalProjects = this.projects.length;
    this.stats.activeProjects = this.projects.filter(p => p.status === 'active').length;
    this.stats.delayedProjects = this.projects.filter(p => p.status === 'delayed').length;
    this.stats.completedProjects = this.projects.filter(p => p.status === 'completed').length;

    this.stats.totalTasks = this.tasks.length;
    this.stats.completedTasks = this.tasks.filter(t => t.status === 'done').length;
    this.stats.activeTasks = this.tasks.filter(t => t.status === 'in_progress').length;

    if (this.projects.length > 0) {
      const totalProgress = this.projects.reduce((sum, p) => sum + p.progress, 0);
      this.stats.overallProgress = Math.round(totalProgress / this.projects.length);
    }
  }

  getStatusClass(status: string): string {
    const classes: any = {
      planning: 'status-planning',
      active: 'status-active',
      delayed: 'status-delayed',
      completed: 'status-completed'
    };
    return classes[status] || '';
  }

  getStatusLabel(status: string): string {
    const labels: any = {
      planning: 'Planning',
      active: 'Active',
      delayed: 'Delayed',
      completed: 'Completed'
    };
    return labels[status] || status;
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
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

    return `${Math.floor(diffHours / 24)}d ago`;
  }

  getTotalBudget(): number {
    return this.projects.reduce((sum, p) => sum + p.budget, 0);
  }

  getTotalBudgetUsed(): number {
    return this.projects.reduce((sum, p) => sum + p.budgetUsed, 0);
  }

  getBudgetEfficiency(): string {
    const total = this.getTotalBudget();
    const used = this.getTotalBudgetUsed();
    if (total === 0) return '0.0';
    return ((used / total) * 100).toFixed(1);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
