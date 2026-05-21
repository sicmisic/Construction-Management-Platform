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
      <h1>Project Schedule</h1>
      <p class="subtitle">Timeline view of all projects</p>

      <div class="timeline">
        <div *ngFor="let project of projects" class="timeline-item">
          <div class="timeline-info">
            <h3>{{ project.name }}</h3>
            <p>{{ formatDate(project.startDate) }} - {{ formatDate(project.endDate) }}</p>
          </div>
          <div class="timeline-bar">
            <div class="bar-fill" [style.width.%]="project.progress">
              {{ project.progress }}%
            </div>
          </div>
          <span class="status-badge" [ngClass]="'status-' + project.status">
            {{ getStatusLabel(project.status) }}
          </span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .schedule-page {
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

      .timeline {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-lg);
      }

      .timeline-item {
        background: var(--bg-surface);
        border: 1px solid var(--border);
        padding: var(--spacing-xl);
        border-radius: var(--radius-lg);
        display: grid;
        grid-template-columns: 250px 1fr auto;
        gap: var(--spacing-xl);
        align-items: center;
        transition: box-shadow var(--transition-base);

        &:hover {
          box-shadow: var(--shadow-sm);
        }

        .timeline-info {
          h3 {
            margin: 0 0 var(--spacing-xs) 0;
            font-size: 16px;
            font-weight: 600;
            color: var(--text-primary);
          }

          p {
            margin: 0;
            font-size: 14px;
            color: var(--text-secondary);
          }
        }

        .timeline-bar {
          height: 36px;
          background: var(--border);
          border-radius: var(--radius-md);
          overflow: hidden;
          position: relative;

          .bar-fill {
            height: 100%;
            background: var(--primary);
            display: flex;
            align-items: center;
            justify-content: flex-end;
            padding-right: var(--spacing-md);
            color: white;
            font-weight: 600;
            font-size: 13px;
          }
        }
      }
    }

    @media (max-width: 768px) {
      .timeline-item {
        grid-template-columns: 1fr;
      }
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
}
