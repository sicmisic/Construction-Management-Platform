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

      .timeline {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .timeline-item {
        background: white;
        padding: 24px;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        display: grid;
        grid-template-columns: 250px 1fr auto;
        gap: 24px;
        align-items: center;

        .timeline-info {
          h3 {
            margin: 0 0 4px 0;
            font-size: 18px;
            color: #1e2a38;
          }

          p {
            margin: 0;
            font-size: 14px;
            color: #6b7280;
          }
        }

        .timeline-bar {
          height: 40px;
          background: #e5e7eb;
          border-radius: 8px;
          overflow: hidden;
          position: relative;

          .bar-fill {
            height: 100%;
            background: linear-gradient(90deg, #667eea, #764ba2);
            display: flex;
            align-items: center;
            justify-content: flex-end;
            padding-right: 12px;
            color: white;
            font-weight: 600;
            font-size: 14px;
          }
        }

        .status-badge {
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;

          &.status-planning {
            background: #dbeafe;
            color: #1e40af;
          }

          &.status-active {
            background: #d1fae5;
            color: #065f46;
          }

          &.status-delayed {
            background: #fed7aa;
            color: #92400e;
          }

          &.status-completed {
            background: #e0e7ff;
            color: #3730a3;
          }
        }
      }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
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
