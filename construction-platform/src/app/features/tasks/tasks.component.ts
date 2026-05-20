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
          + Create Task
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
            <button class="btn-icon btn-delete" (click)="deleteTask(task)" title="Delete">Delete</button>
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
      animation: fadeIn 0.5s;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;

      h1 {
        margin: 0 0 8px 0;
        font-size: 32px;
        font-weight: 700;
        color: #1e2a38;
      }

      .subtitle {
        margin: 0;
        color: #6b7280;
        font-size: 16px;
      }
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
      transition: transform 0.2s, box-shadow 0.2s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    .filters {
      display: flex;
      gap: 16px;
      margin-bottom: 24px;

      .search-input, .filter-select {
        padding: 12px 16px;
        border: 2px solid #e5e7eb;
        border-radius: 10px;
        font-size: 14px;
        transition: all 0.2s;

        &:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
      }

      .search-input {
        flex: 1;
      }
    }

    .tasks-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .task-item {
      position: relative;
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      transition: all 0.3s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
      }

      .task-main {
        margin-bottom: 16px;

        h3 {
          margin: 0 0 8px 0;
          font-size: 18px;
          color: #1e2a38;
        }

        p {
          margin: 0;
          color: #6b7280;
        }
      }

      .task-meta {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;

        .badge {
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;

          &.status-todo {
            background: #dbeafe;
            color: #1e40af;
          }

          &.status-in_progress {
            background: #fef3c7;
            color: #92400e;
          }

          &.status-review {
            background: #e0e7ff;
            color: #3730a3;
          }

          &.status-done {
            background: #d1fae5;
            color: #065f46;
          }

          &.priority-low {
            background: #f3f4f6;
            color: #6b7280;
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

        .assignee {
          color: #6b7280;
          font-size: 14px;
        }
      }

      .task-actions {
        position: absolute;
        top: 12px;
        right: 12px;
        display: flex;
        gap: 8px;
        opacity: 0;
        transition: opacity 0.2s;

        .btn-icon {
          width: 36px;
          height: 36px;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.2s;
          backdrop-filter: blur(10px);

          &.btn-delete {
            background: rgba(239, 68, 68, 0.9);
            &:hover {
              background: rgb(220, 38, 38);
              transform: scale(1.1);
            }
          }
        }
      }

      &:hover .task-actions {
        opacity: 1;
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
      animation: fadeIn 0.2s;
    }

    .modal {
      background: white;
      border-radius: 16px;
      padding: 32px;
      max-width: 600px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
      animation: slideUp 0.3s;

      &.modal-small {
        max-width: 400px;
      }

      h2 {
        margin: 0 0 24px 0;
        color: #1e2a38;
      }

      p {
        color: #6b7280;
        line-height: 1.6;
        margin-bottom: 24px;
      }

      .task-form {
        .form-group {
          margin-bottom: 20px;

          label {
            display: block;
            margin-bottom: 8px;
            font-weight: 600;
            color: #374151;
            font-size: 14px;
          }

          .form-input {
            width: 100%;
            padding: 12px;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            font-size: 14px;
            transition: all 0.2s;
            box-sizing: border-box;

            &:focus {
              outline: none;
              border-color: #667eea;
              box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
            }
          }

          textarea.form-input {
            resize: vertical;
            font-family: inherit;
          }
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
      }

      .modal-actions {
        display: flex;
        gap: 12px;
        justify-content: flex-end;
        margin-top: 24px;
      }

      .btn-secondary {
        padding: 12px 24px;
        background: #f3f4f6;
        color: #1e2a38;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.2s;

        &:hover {
          background: #e5e7eb;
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
        transition: all 0.2s;

        &:hover:not(:disabled) {
          background: #dc2626;
          transform: translateY(-1px);
        }

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      }
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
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
