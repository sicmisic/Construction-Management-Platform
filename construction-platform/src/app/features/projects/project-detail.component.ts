import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { FakeApiService } from '../../core/services/fake-api.service';
import { Project } from '../../core/models/project.model';
import { Task } from '../../core/models/task.model';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, DragDropModule],
  template: `
    <div class="project-detail" *ngIf="project">
      <div class="project-header">
        <button routerLink="/projects" class="back-btn">← Back</button>
        <div class="header-content">
          <h1>{{ project.name }}</h1>
          <p class="location">📍 {{ project.location }}</p>
        </div>
        <span class="status-badge" [ngClass]="'status-' + project.status">
          {{ getStatusLabel(project.status) }}
        </span>
      </div>

      <div class="project-overview">
        <div class="overview-card">
          <h3>Progress</h3>
          <div class="big-number">{{ project.progress }}%</div>
          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="project.progress"></div>
          </div>
        </div>

        <div class="overview-card">
          <h3>Budget</h3>
          <div class="big-number">{{ formatCurrency(project.budget) }}</div>
          <div class="budget-used">{{ formatCurrency(project.budgetUsed) }} used</div>
        </div>

        <div class="overview-card">
          <h3>Timeline</h3>
          <div class="timeline-dates">
            <div class="date-item">
              <span class="label">Start</span>
              <span class="value">{{ formatDate(project.startDate) }}</span>
            </div>
            <div class="date-item">
              <span class="label">End</span>
              <span class="value">{{ formatDate(project.endDate) }}</span>
            </div>
          </div>
        </div>

        <div class="overview-card">
          <h3>Tasks</h3>
          <div class="big-number">{{ tasks.length }}</div>
          <div class="task-breakdown">
            {{ getCompletedTasksCount() }} completed
          </div>
        </div>
      </div>

      <div class="kanban-section">
        <h2>Task Board</h2>
        <div class="kanban-board">
          <div class="kanban-column" *ngFor="let status of columns">
            <div class="column-header">
              <h3>{{ status.label }}</h3>
              <span class="task-count">{{ status.tasks.length }}</span>
            </div>

            <div
              class="task-list"
              cdkDropList
              [id]="status.key"
              [cdkDropListData]="status.tasks"
              [cdkDropListConnectedTo]="getColumnIds()"
              (cdkDropListDropped)="onTaskDrop($event)"
            >
              <div
                class="task-card"
                *ngFor="let task of status.tasks"
                cdkDrag
              >
                <div class="task-header">
                  <h4>{{ task.title }}</h4>
                  <span class="priority-badge" [ngClass]="'priority-' + task.priority">
                    {{ task.priority }}
                  </span>
                </div>
                <p class="task-description">{{ task.description }}</p>
                <div class="task-meta">
                  <span class="assignee">👤 {{ task.assignedToName }}</span>
                  <span class="due-date">📅 {{ formatDate(task.dueDate) }}</span>
                </div>
                <div class="task-progress">
                  <div class="progress-bar-small">
                    <div class="progress-fill" [style.width.%]="task.progress"></div>
                  </div>
                  <span class="progress-text">{{ task.progress }}%</span>
                </div>
              </div>

              <div class="empty-column" *ngIf="status.tasks.length === 0">
                No tasks
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="!project && !loading" class="not-found">
      <h2>Project not found</h2>
      <button routerLink="/projects" class="btn-primary">Back to Projects</button>
    </div>
  `,
  styles: [`
    .project-detail {
      animation: fadeIn 0.5s ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .project-header {
      display: flex;
      align-items: flex-start;
      gap: 24px;
      margin-bottom: 32px;

      .back-btn {
        padding: 10px 20px;
        background: white;
        border: 2px solid #e5e7eb;
        border-radius: 8px;
        color: #374151;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          border-color: #667eea;
          color: #667eea;
        }
      }

      .header-content {
        flex: 1;

        h1 {
          margin: 0 0 8px 0;
          font-size: 32px;
          font-weight: 700;
          color: #1e2a38;
        }

        .location {
          margin: 0;
          color: #6b7280;
          font-size: 16px;
        }
      }

      .status-badge {
        padding: 8px 20px;
        border-radius: 20px;
        font-size: 14px;
        font-weight: 700;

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

    .project-overview {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 24px;
      margin-bottom: 40px;

      .overview-card {
        background: white;
        padding: 24px;
        border-radius: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

        h3 {
          margin: 0 0 12px 0;
          font-size: 14px;
          color: #6b7280;
          font-weight: 600;
          text-transform: uppercase;
        }

        .big-number {
          font-size: 36px;
          font-weight: 700;
          color: #1e2a38;
          margin-bottom: 12px;
        }

        .progress-bar {
          height: 8px;
          background: #e5e7eb;
          border-radius: 4px;
          overflow: hidden;

          .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #667eea, #764ba2);
          }
        }

        .budget-used {
          font-size: 14px;
          color: #6b7280;
        }

        .timeline-dates {
          display: flex;
          flex-direction: column;
          gap: 12px;

          .date-item {
            display: flex;
            justify-content: space-between;

            .label {
              color: #6b7280;
              font-size: 14px;
            }

            .value {
              font-weight: 600;
              color: #1e2a38;
            }
          }
        }

        .task-breakdown {
          font-size: 14px;
          color: #10b981;
          font-weight: 600;
        }
      }
    }

    .kanban-section {
      h2 {
        margin: 0 0 24px 0;
        font-size: 24px;
        font-weight: 700;
        color: #1e2a38;
      }
    }

    .kanban-board {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
      overflow-x: auto;
      padding-bottom: 20px;

      @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .kanban-column {
      background: white;
      border-radius: 12px;
      padding: 16px;
      min-width: 280px;

      .column-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 2px solid #e5e7eb;

        h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
          color: #1e2a38;
        }

        .task-count {
          background: #f3f4f6;
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          color: #6b7280;
        }
      }
    }

    .task-list {
      min-height: 500px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .task-card {
      background: #f9fafb;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      padding: 16px;
      cursor: move;
      transition: all 0.2s;

      &:hover {
        border-color: #667eea;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
      }

      .task-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 8px;

        h4 {
          margin: 0;
          font-size: 15px;
          font-weight: 600;
          color: #1e2a38;
          flex: 1;
        }

        .priority-badge {
          padding: 4px 8px;
          border-radius: 8px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;

          &.priority-low {
            background: #dbeafe;
            color: #1e40af;
          }

          &.priority-medium {
            background: #fed7aa;
            color: #92400e;
          }

          &.priority-high {
            background: #fecaca;
            color: #991b1b;
          }
        }
      }

      .task-description {
        margin: 0 0 12px 0;
        font-size: 13px;
        color: #6b7280;
        line-height: 1.5;
      }

      .task-meta {
        display: flex;
        justify-content: space-between;
        margin-bottom: 12px;
        font-size: 12px;
        color: #9ca3af;
      }

      .task-progress {
        display: flex;
        align-items: center;
        gap: 8px;

        .progress-bar-small {
          flex: 1;
          height: 6px;
          background: #e5e7eb;
          border-radius: 3px;
          overflow: hidden;

          .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #10b981, #059669);
          }
        }

        .progress-text {
          font-size: 12px;
          font-weight: 600;
          color: #6b7280;
          min-width: 35px;
        }
      }
    }

    .cdk-drag-preview {
      opacity: 0.8;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    }

    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .task-list.cdk-drop-list-dragging .task-card:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .empty-column {
      padding: 40px 20px;
      text-align: center;
      color: #9ca3af;
      font-size: 14px;
      border: 2px dashed #e5e7eb;
      border-radius: 8px;
    }

    .not-found {
      text-align: center;
      padding: 80px 20px;

      h2 {
        color: #1e2a38;
        margin-bottom: 24px;
      }

      .btn-primary {
        padding: 12px 24px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        border: none;
        border-radius: 10px;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
      }
    }
  `]
})
export class ProjectDetailComponent implements OnInit {
  project?: Project;
  tasks: Task[] = [];
  loading = true;

  columns = [
    { key: 'todo', label: 'To Do', tasks: [] as Task[] },
    { key: 'in_progress', label: 'In Progress', tasks: [] as Task[] },
    { key: 'review', label: 'Review', tasks: [] as Task[] },
    { key: 'done', label: 'Done', tasks: [] as Task[] }
  ];

  constructor(
    private route: ActivatedRoute,
    private fakeApi: FakeApiService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadProject(id);
  }

  loadProject(id: number): void {
    this.fakeApi.getProject(id).subscribe(project => {
      this.project = project;

      if (project) {
        this.fakeApi.getTasksByProject(id).subscribe(tasks => {
          this.tasks = tasks;
          this.organizeTasks();
          this.loading = false;
        });
      } else {
        this.loading = false;
      }
    });
  }

  organizeTasks(): void {
    this.columns.forEach(column => {
      column.tasks = this.tasks.filter(task => task.status === column.key);
    });
  }

  getColumnIds(): string[] {
    return this.columns.map(c => c.key);
  }

  onTaskDrop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      // Update task status
      const task = event.container.data[event.currentIndex];
      task.status = event.container.id as any;
      this.fakeApi.updateTask(task).subscribe();
    }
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

  getCompletedTasksCount(): number {
    return this.tasks.filter(t => t.status === 'done').length;
  }
}
