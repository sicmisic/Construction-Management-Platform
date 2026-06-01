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
          <h1>Tasks</h1>
          <p class="subtitle">{{ filteredTasks.length }} task{{ filteredTasks.length !== 1 ? 's' : '' }}</p>
        </div>
        <button class="btn-primary" (click)="showCreateModal = true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Create Task
        </button>
      </div>

      <div class="toolbar">
        <div class="search-wrap">
          <svg class="search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>
          </svg>
          <input type="search" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Search tasks..." class="search-input" aria-label="Search tasks"/>
        </div>
        <select [(ngModel)]="statusFilter" (change)="applyFilters()" class="filter-select">
          <option value="">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="review">In Review</option>
          <option value="done">Done</option>
        </select>
      </div>

      <div *ngIf="filteredTasks.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
          </svg>
        </div>
        <h3>No tasks found</h3>
        <p>Create your first task to get started</p>
      </div>

      <div class="tasks-list">
        <div *ngFor="let task of filteredTasks" class="task-item">
          <div class="task-priority-bar" [ngClass]="'prio-' + task.priority"></div>
          <div class="task-main">
            <div class="task-header-row">
              <h3>{{ task.title }}</h3>
              <div class="task-badges">
                <span class="badge" [ngClass]="'status-' + task.status">{{ formatStatus(task.status) }}</span>
                <span class="priority-chip" [ngClass]="'prio-chip-' + task.priority">
                  {{ task.priority }}
                </span>
              </div>
            </div>
            <p class="task-desc">{{ task.description }}</p>
          </div>
          <div class="task-footer">
            <div class="task-assignee">
              <div class="assignee-avatar">{{ task.assignedToName ? task.assignedToName.charAt(0) : '?' }}</div>
              <span>{{ task.assignedToName || 'Unassigned' }}</span>
            </div>
            <div class="task-due" *ngIf="task.dueDate">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>
              </svg>
              {{ formatDate(task.dueDate) }}
            </div>
          </div>
          <div class="task-actions">
            <button class="btn-icon btn-delete" (click)="deleteTask(task)" title="Delete task">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
              </svg>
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
    .tasks-page { padding: 0; }

    .toolbar {
      display: flex;
      gap: var(--spacing-md);
      margin-bottom: var(--spacing-2xl);
      flex-wrap: wrap;
      align-items: center;
    }

    .search-wrap {
      position: relative;
      flex: 1;
      min-width: 200px;
    }

    .search-ico {
      position: absolute;
      left: 11px;
      top: 50%;
      transform: translateY(-50%);
      width: 15px;
      height: 15px;
      color: var(--text-tertiary);
      pointer-events: none;
    }

    .search-input { width: 100%; padding: 9px 12px 9px 36px; }

    .tasks-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
    }

    .task-item {
      position: relative;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      overflow: hidden;
      box-shadow: var(--shadow-xs);
      transition: box-shadow var(--transition-fast), transform var(--transition-fast);
      display: flex;
      flex-direction: column;

      &:hover {
        box-shadow: var(--shadow-md);
        transform: translateY(-1px);
      }
    }

    .task-priority-bar {
      height: 3px;
      width: 100%;
      flex-shrink: 0;

      &.prio-high   { background: var(--danger); }
      &.prio-medium { background: var(--warning); }
      &.prio-low    { background: var(--success); }
    }

    .task-main {
      padding: var(--spacing-xl) var(--spacing-xl) var(--spacing-md);
      flex: 1;
    }

    .task-header-row {
      display: flex;
      align-items: flex-start;
      gap: var(--spacing-md);
      margin-bottom: var(--spacing-sm);
      flex-wrap: wrap;
    }

    .task-header-row h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 700;
      flex: 1;
      min-width: 0;
    }

    .task-badges {
      display: flex;
      gap: var(--spacing-sm);
      flex-shrink: 0;
      flex-wrap: wrap;
    }

    .task-desc {
      margin: 0;
      font-size: 13px;
      color: var(--text-secondary);
      line-height: 1.55;
    }

    .task-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--spacing-md) var(--spacing-xl);
      border-top: 1px solid var(--border-light);
      background: var(--bg-surface-2);
      flex-wrap: wrap;
      gap: var(--spacing-md);
    }

    .task-assignee {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      font-size: 13px;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .assignee-avatar {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--primary);
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .task-due {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      color: var(--text-tertiary);
      font-weight: 500;

      svg { width: 13px; height: 13px; }
    }

    .task-actions {
      position: absolute;
      top: var(--spacing-md);
      right: var(--spacing-md);
      display: flex;
      gap: var(--spacing-sm);
      opacity: 0;
      transition: opacity var(--transition-base);

      .btn-icon svg { width: 14px; height: 14px; }
    }

    .task-item:hover .task-actions { opacity: 1; }

    .priority-chip {
      padding: 2px 8px;
      border-radius: var(--radius-full);
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.4px;

      &.prio-chip-high   { background: var(--danger-light);  color: var(--danger); }
      &.prio-chip-medium { background: var(--warning-light); color: var(--warning); }
      &.prio-chip-low    { background: var(--success-light); color: var(--success); }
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

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}
