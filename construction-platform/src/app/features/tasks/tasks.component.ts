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
      <h1>All Tasks</h1>
      <p class="subtitle">Manage tasks across all projects</p>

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
            <span class="assignee">👤 {{ task.assignedToName }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tasks-page {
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

      .filters {
        display: flex;
        gap: 16px;
        margin-bottom: 24px;

        .search-input, .filter-select {
          padding: 12px 16px;
          border: 2px solid #e5e7eb;
          border-radius: 10px;
          font-size: 14px;

          &:focus {
            outline: none;
            border-color: #667eea;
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
        background: white;
        padding: 24px;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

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
      }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `]
})
export class TasksComponent implements OnInit {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  searchQuery = '';
  statusFilter = '';

  constructor(private fakeApi: FakeApiService) {}

  ngOnInit(): void {
    this.fakeApi.getTasks().subscribe(tasks => {
      this.tasks = tasks;
      this.filteredTasks = tasks;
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

  formatStatus(status: string): string {
    return status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
}
