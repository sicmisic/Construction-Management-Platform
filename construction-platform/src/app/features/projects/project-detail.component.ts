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
        <button routerLink="/projects" class="back-btn">
          <span class="material-icons">arrow_back</span>
          Back
        </button>
        <div class="header-content">
          <h1>{{ project.name }}</h1>
          <p class="location">
            <span class="material-icons">location_on</span>
            {{ project.location }}
          </p>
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
                  <span class="assignee">
                    <span class="material-icons">person</span>
                    {{ task.assignedToName }}
                  </span>
                  <span class="due-date">
                    <span class="material-icons">event</span>
                    {{ formatDate(task.dueDate) }}
                  </span>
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
      padding: 0;
    }

    .project-header {
      display: flex;
      align-items: flex-start;
      gap: var(--spacing-xl);
      margin-bottom: var(--spacing-2xl);

      .back-btn {
        padding: var(--spacing-md) var(--spacing-lg);
        background: var(--bg-surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        color: var(--text-primary);
        font-weight: 600;
        cursor: pointer;
        transition: all var(--transition-fast);
        display: flex;
        align-items: center;
        gap: var(--spacing-xs);

        .material-icons {
          font-size: 18px;
        }

        &:hover {
          border-color: var(--primary);
          color: var(--primary);
        }
      }

      .header-content {
        flex: 1;

        h1 {
          margin: 0 0 var(--spacing-sm) 0;
          font-size: 28px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .location {
          margin: 0;
          color: var(--text-secondary);
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: var(--spacing-xs);

          .material-icons {
            font-size: 18px;
          }
        }
      }
    }

    .project-overview {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: var(--spacing-xl);
      margin-bottom: var(--spacing-3xl);

      .overview-card {
        background: var(--bg-surface);
        border: 1px solid var(--border);
        padding: var(--spacing-xl);
        border-radius: var(--radius-lg);

        h3 {
          margin: 0 0 var(--spacing-md) 0;
          font-size: 12px;
          color: var(--text-secondary);
          font-weight: 600;
          text-transform: uppercase;
        }

        .big-number {
          font-size: 32px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: var(--spacing-md);
        }

        .budget-used {
          font-size: 14px;
          color: var(--text-secondary);
        }

        .timeline-dates {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-md);

          .date-item {
            display: flex;
            justify-content: space-between;

            .label {
              color: var(--text-secondary);
              font-size: 14px;
            }

            .value {
              font-weight: 600;
              color: var(--text-primary);
            }
          }
        }

        .task-breakdown {
          font-size: 14px;
          color: var(--success);
          font-weight: 600;
        }
      }
    }

    .kanban-section {
      h2 {
        margin: 0 0 var(--spacing-xl) 0;
        font-size: 20px;
        font-weight: 600;
        color: var(--text-primary);
      }
    }

    .kanban-board {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--spacing-xl);
      overflow-x: auto;
      padding-bottom: var(--spacing-lg);

      @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .kanban-column {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: var(--spacing-lg);
      min-width: 280px;

      .column-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: var(--spacing-lg);
        padding-bottom: var(--spacing-md);
        border-bottom: 1px solid var(--border);

        h3 {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
          text-transform: uppercase;
        }

        .task-count {
          background: var(--bg-surface-2);
          padding: var(--spacing-xs) var(--spacing-md);
          border-radius: var(--radius-sm);
          font-size: 12px;
          font-weight: 600;
          color: var(--text-secondary);
        }
      }
    }

    .task-list {
      min-height: 500px;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
    }

    .task-card {
      background: var(--bg-surface-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: var(--spacing-lg);
      cursor: move;
      transition: all var(--transition-base);

      &:hover {
        border-color: var(--primary);
        box-shadow: var(--shadow-sm);
      }

      .task-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: var(--spacing-sm);

        h4 {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
          flex: 1;
        }

        .priority-badge {
          padding: var(--spacing-xs) var(--spacing-sm);
          border-radius: var(--radius-sm);
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;

          &.priority-low {
            background: var(--primary-light);
            color: var(--primary-dark);
          }

          &.priority-medium {
            background: var(--warning-light);
            color: #856404;
          }

          &.priority-high {
            background: var(--danger-light);
            color: var(--danger);
          }
        }
      }

      .task-description {
        margin: 0 0 var(--spacing-md) 0;
        font-size: 13px;
        color: var(--text-secondary);
        line-height: 1.5;
      }

      .task-meta {
        display: flex;
        justify-content: space-between;
        margin-bottom: var(--spacing-md);
        font-size: 12px;
        color: var(--text-secondary);

        .assignee, .due-date {
          display: flex;
          align-items: center;
          gap: var(--spacing-xs);

          .material-icons {
            font-size: 14px;
          }
        }
      }

      .task-progress {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);

        .progress-bar-small {
          flex: 1;
          height: 6px;
          background: var(--border);
          border-radius: var(--radius-sm);
          overflow: hidden;

          .progress-fill {
            height: 100%;
            background: var(--success);
          }
        }

        .progress-text {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-secondary);
          min-width: 35px;
        }
      }
    }

    .cdk-drag-preview {
      opacity: 0.8;
      box-shadow: var(--shadow-lg);
    }

    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .task-list.cdk-drop-list-dragging .task-card:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .empty-column {
      padding: var(--spacing-3xl) var(--spacing-xl);
      text-align: center;
      color: var(--text-tertiary);
      font-size: 14px;
      border: 1px dashed var(--border);
      border-radius: var(--radius-md);
    }

    .not-found {
      text-align: center;
      padding: var(--spacing-3xl) var(--spacing-xl);

      h2 {
        color: var(--text-primary);
        margin-bottom: var(--spacing-xl);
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
