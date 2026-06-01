import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FakeApiService } from '../../core/services/fake-api.service';
import { Project } from '../../core/models/project.model';

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="schedule-page">
      <div class="page-header">
        <div>
          <h1>Schedule</h1>
          <p class="subtitle">Timeline view of all {{ projects.length }} projects</p>
        </div>
      </div>

      <div *ngIf="projects.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>
          </svg>
        </div>
        <h3>No projects scheduled</h3>
        <p>Create projects to see them in the schedule view</p>
      </div>

      <div class="timeline">
        <div *ngFor="let project of projects" class="timeline-card">
          <div class="tc-left">
            <div class="tc-status-line" [ngClass]="'line-' + project.status"></div>
            <div class="tc-info">
              <div class="tc-top">
                <h3>{{ project.name }}</h3>
                <span class="badge" [ngClass]="'status-' + project.status">{{ getStatusLabel(project.status) }}</span>
              </div>
              <div class="tc-location">{{ project.location }}</div>
              <div class="tc-dates">
                <div class="date-range">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                    <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>
                  </svg>
                  <span>{{ formatDate(project.startDate) }}</span>
                  <span class="arrow">→</span>
                  <span>{{ formatDate(project.endDate) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="tc-right">
            <div class="tc-progress-wrap">
              <div class="tc-progress-track">
                <div class="tc-progress-fill" [style.width.%]="project.progress" [ngClass]="'fill-' + project.status"></div>
              </div>
              <div class="tc-pct">{{ project.progress }}%</div>
            </div>
            <div class="tc-budget">
              <div class="tb-lbl">Budget</div>
              <div class="tb-val">{{ formatCurrency(project.budget) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .schedule-page { padding: 0; }

    .timeline {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
    }

    .timeline-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-xs);
      display: grid;
      grid-template-columns: 1fr auto;
      gap: var(--spacing-2xl);
      align-items: center;
      overflow: hidden;
      transition: box-shadow var(--transition-fast), transform var(--transition-fast);

      &:hover {
        box-shadow: var(--shadow-md);
        transform: translateY(-1px);
      }
    }

    .tc-left {
      display: flex;
      gap: 0;
      min-width: 0;
    }

    .tc-status-line {
      width: 4px;
      flex-shrink: 0;
      align-self: stretch;

      &.line-planning  { background: #3B82F6; }
      &.line-active    { background: var(--success); }
      &.line-delayed   { background: var(--danger); }
      &.line-completed { background: var(--primary); }
    }

    .tc-info {
      padding: var(--spacing-xl);
      flex: 1;
      min-width: 0;
    }

    .tc-top {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      flex-wrap: wrap;
      margin-bottom: 4px;

      h3 { margin: 0; font-size: 16px; font-weight: 700; }
    }

    .tc-location {
      font-size: 12px;
      color: var(--text-tertiary);
      margin-bottom: var(--spacing-md);
    }

    .date-range {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      font-size: 13px;
      color: var(--text-secondary);
      font-weight: 500;

      svg { width: 14px; height: 14px; color: var(--text-tertiary); }
    }

    .arrow { color: var(--text-tertiary); font-size: 12px; }

    .tc-right {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
      padding: var(--spacing-xl);
      min-width: 220px;
    }

    .tc-progress-wrap {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
    }

    .tc-progress-track {
      flex: 1;
      height: 8px;
      background: var(--bg-surface-2);
      border-radius: var(--radius-full);
      overflow: hidden;
      border: 1px solid var(--border);
    }

    .tc-progress-fill {
      height: 100%;
      border-radius: var(--radius-full);
      transition: width 0.6s ease;

      &.fill-planning  { background: #3B82F6; }
      &.fill-active    { background: var(--success); }
      &.fill-delayed   { background: var(--danger); }
      &.fill-completed { background: var(--primary); }
    }

    .tc-pct {
      font-size: 13px;
      font-weight: 700;
      color: var(--text-primary);
      min-width: 36px;
      text-align: right;
    }

    .tc-budget {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--spacing-sm) var(--spacing-md);
      background: var(--bg-surface-2);
      border-radius: var(--radius-md);
    }

    .tb-lbl {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: var(--text-tertiary);
    }

    .tb-val {
      font-size: 13px;
      font-weight: 700;
      color: var(--text-primary);
    }

    @media (max-width: 768px) {
      .timeline-card {
        grid-template-columns: 1fr;
      }
      .tc-right { min-width: unset; border-top: 1px solid var(--border); }
    }
  `]
})
export class ScheduleComponent implements OnInit {
  projects: Project[] = [];

  constructor(private fakeApi: FakeApiService) {}

  ngOnInit(): void {
    this.fakeApi.getProjects().subscribe(projects => {
      this.projects = projects;
    });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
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
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
  }
}
