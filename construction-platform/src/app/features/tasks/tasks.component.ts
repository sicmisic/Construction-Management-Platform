import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FakeApiService } from '../../core/services/fake-api.service';
import { Task } from '../../core/models/task.model';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tasks-page">
      <div class="page-header">
        <div>
          <h1>All Tasks</h1>
          <p class="subtitle">Manage tasks across all projects</p>
        </div>
        <button class="btn-primary" (click)="showCreateModal = true">
          <span class="material-icons">add</span>
          Create Task
        </button>
      </div>

      <div class="filters">
        <input
          type="text"
          [(ngModel)]="searchQuery"
          (input)="applyFilters()"
          placeholder="Search tasks..."
          class="search-input"
        />
        <select [(ngModel)]="statusFilter" (change)="applyFilters()" class="filter-select">
          <option value="">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </select>
      </div>

      <div class="tasks-list">
        <div *ngFor="let task of filteredTasks" class="task-item">
          <div class="task-main">
            <h3>{{ task.title }}</h3>
            <p>{{ task.description }}</p>
          </div>
          <div class="task-meta">
            <span class="badge" [ngClass]="'status-' + task.status">{{ formatStatus(task.status) }}</span>
            <span class="badge priority-{{ task.priority }}">{{ task.priority }}</span>
            <span class="assignee">{{ task.assignedToName }}</span>
          </div>
          <div class="task-actions">
            <button class="btn-icon btn-delete" (click)="deleteTask(task)" title="Delete">
              <span class="material-icons">delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Modal -->
    <div *ngIf="showCreateModal" class="modal-overlay" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <h2>Create New Task</h2>
        <form (ngSubmit)="saveTask()" class="task-form">
          <div class="form-group">
            <label>Task Title *</label>
            <input type="text" [(ngModel)]="taskForm.title" name="title" required class="form-input" />
          </div>

          <div class="form-group">
            <label>Description *</label>
            <textarea [(ngModel)]="taskForm.description" name="description" rows="3" required class="form-input"></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Project ID *</label>
              <input type="number" [(ngModel)]="taskForm.projectId" name="projectId" required class="form-input" />
            </div>

            <div class="form-group">
              <label>Assignee ID *</label>
              <input type="number" [(ngModel)]="taskForm.assignedTo" name="assignedTo" required class="form-input" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Status *</label>
              <select [(ngModel)]="taskForm.status" name="status" required class="form-input">
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div class="form-group">
              <label>Priority *</label>
              <select [(ngModel)]="taskForm.priority" name="priority" required class="form-input">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Start Date</label>
              <input type="date" [(ngModel)]="taskForm.startDate" name="startDate" class="form-input" />
            </div>

            <div class="form-group">
              <label>Due Date *</label>
              <input type="date" [(ngModel)]="taskForm.dueDate" name="dueDate" required class="form-input" />
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn-primary" [disabled]="saving">
              {{ saving ? 'Creating...' : 'Create' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div *ngIf="deletingTask" class="modal-overlay" (click)="deletingTask = null">
      <div class="modal modal-small" (click)="$event.stopPropagation()">
        <h2>Delete Task</h2>
        <p>Are you sure you want to delete <strong>{{ deletingTask.title }}</strong>? This action cannot be undone.</p>
        <div class="modal-actions">
          <button class="btn-secondary" (click)="deletingTask = null">Cancel</button>
          <button class="btn-danger" (click)="confirmDelete()" [disabled]="saving">
            {{ saving ? 'Deleting...' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tasks-page {
      padding: 0;
    }

    .filters {
      .search-input {
        flex: 1;
      }
    }

    .tasks-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
    }

    .task-item {
      position: relative;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      padding: var(--spacing-xl);
      border-radius: var(--radius-lg);
      transition: box-shadow var(--transition-base);

      &:hover {
        box-shadow: var(--shadow-md);
      }

      .task-main {
        margin-bottom: var(--spacing-lg);

        h3 {
          margin: 0 0 var(--spacing-sm) 0;
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
        }

        p {
          margin: 0;
          color: var(--text-secondary);
          font-size: 14px;
        }
      }

      .task-meta {
        display: flex;
        gap: var(--spacing-md);
        flex-wrap: wrap;

        .badge {
          &.status-todo {
            background: var(--primary-light);
            color: var(--primary-dark);
          }

          &.status-in_progress {
            background: var(--warning-light);
            color: #856404;
          }

          &.status-review {
            background: var(--info-light);
            color: var(--info);
          }

          &.status-done {
            background: var(--success-light);
            color: var(--success);
          }

          &.priority-low {
            background: var(--bg-surface-2);
            color: var(--text-secondary);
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

        .assignee {
          color: var(--text-secondary);
          font-size: 14px;
        }
      }

      .task-actions {
        position: absolute;
        top: var(--spacing-md);
        right: var(--spacing-md);
        display: flex;
        gap: var(--spacing-sm);
        opacity: 0;
        transition: opacity var(--transition-base);

        .btn-icon {
          background: var(--bg-surface);
          color: var(--text-primary);

          &.btn-delete:hover {
            background: var(--danger);
            color: white;
          }

          .material-icons {
            font-size: 18px;
          }
        }
      }

      &:hover .task-actions {
        opacity: 1;
      }
    }
  `]
})
export class TasksComponent implements OnInit {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  searchQuery = '';
  statusFilter = '';
  showCreateModal = false;
  deletingTask: Task | null = null;
  saving = false;

  taskForm: any = {
    title: '',
    description: '',
    projectId: null,
    status: 'todo',
    priority: 'medium',
    assignedTo: null,
    startDate: '',
    dueDate: ''
  };

  constructor(private fakeApi: FakeApiService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.fakeApi.getTasks().subscribe(tasks => {
      this.tasks = tasks;
      this.filteredTasks = tasks;
      this.applyFilters();
    });
  }

  applyFilters(): void {
    this.filteredTasks = this.tasks.filter(task => {
      const matchesSearch = !this.searchQuery ||
        task.title.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesStatus = !this.statusFilter || task.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  deleteTask(task: Task): void {
    this.deletingTask = task;
  }

  confirmDelete(): void {
    if (!this.deletingTask) return;

    this.saving = true;
    this.fakeApi.deleteTask(this.deletingTask.id).subscribe(() => {
      this.loadTasks();
      this.deletingTask = null;
      this.saving = false;
    });
  }

  saveTask(): void {
    this.saving = true;

    const taskData: Task = {
      id: Date.now(),
      title: this.taskForm.title,
      description: this.taskForm.description,
      projectId: this.taskForm.projectId,
      status: this.taskForm.status,
      priority: this.taskForm.priority,
      assignedTo: this.taskForm.assignedTo,
      dueDate: new Date(this.taskForm.dueDate),
      progress: 0,
      createdAt: new Date()
    };

    this.fakeApi.createTask(taskData).subscribe(() => {
      this.loadTasks();
      this.closeModal();
      this.saving = false;
    });
  }

  closeModal(): void {
    this.showCreateModal = false;
    this.taskForm = {
      title: '',
      description: '',
      projectId: null,
      status: 'todo',
      priority: 'medium',
      assignedTo: null,
      startDate: '',
      dueDate: ''
    };
  }

  formatStatus(status: string): string {
    return status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
}
