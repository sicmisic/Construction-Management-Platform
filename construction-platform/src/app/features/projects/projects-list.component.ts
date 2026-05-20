import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { FakeApiService } from '../../core/services/fake-api.service';
import { Project } from '../../core/models/project.model';

@Component({
  selector: 'app-projects-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="projects-page">
      <div class="page-header">
        <div>
          <h1>Projects</h1>
          <p class="subtitle">Manage all your construction projects</p>
        </div>
        <button class="btn-primary" (click)="showCreateModal = true">
          + New Project
        </button>
      </div>

      <div class="filters">
        <div class="filter-group">
          <input
            type="text"
            [(ngModel)]="searchQuery"
            (input)="applyFilters()"
            placeholder="Search projects..."
            class="search-input"
          />
        </div>
        <div class="filter-group">
          <select [(ngModel)]="statusFilter" (change)="applyFilters()" class="filter-select">
            <option value="">All Statuses</option>
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="delayed">Delayed</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div class="view-toggle">
          <button [class.active]="viewMode === 'grid'" (click)="viewMode = 'grid'">📊</button>
          <button [class.active]="viewMode === 'list'" (click)="viewMode = 'list'">📋</button>
        </div>
      </div>

      <div *ngIf="loading" class="loading">Loading projects...</div>

      <div *ngIf="!loading && filteredProjects.length === 0" class="empty-state">
        <div class="empty-icon">🏗️</div>
        <h3>No projects found</h3>
        <p>Start by creating your first project</p>
      </div>

      <div *ngIf="!loading && filteredProjects.length > 0" class="projects-container" [class.list-view]="viewMode === 'list'">
        <div *ngFor="let project of filteredProjects" class="project-card" [routerLink]="['/projects', project.id]">
          <div class="project-image">
            <img [src]="project.imageUrl" [alt]="project.name" />
            <span class="status-badge" [ngClass]="'status-' + project.status">
              {{ getStatusLabel(project.status) }}
            </span>
          </div>
          <div class="project-content">
            <h3>{{ project.name }}</h3>
            <p class="project-location">📍 {{ project.location }}</p>
            <p class="project-description">{{ project.description }}</p>

            <div class="project-stats">
              <div class="stat">
                <span class="stat-label">Progress</span>
                <div class="progress-bar">
                  <div class="progress-fill" [style.width.%]="project.progress"></div>
                </div>
                <span class="stat-value">{{ project.progress }}%</span>
              </div>
            </div>

            <div class="project-footer">
              <div class="budget-info">
                <span class="budget-label">Budget</span>
                <span class="budget-value">{{ formatCurrency(project.budget) }}</span>
              </div>
              <div class="timeline">
                <span class="timeline-icon">📅</span>
                <span class="timeline-text">{{ formatDate(project.endDate) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Modal (Simple version) -->
    <div *ngIf="showCreateModal" class="modal-overlay" (click)="showCreateModal = false">
      <div class="modal" (click)="$event.stopPropagation()">
        <h2>Create New Project</h2>
        <p class="modal-note">Note: This is a demo. Real project creation would go here.</p>
        <button class="btn-secondary" (click)="showCreateModal = false">Close</button>
      </div>
    </div>
  `,
  styles: [`
    .projects-page {
      animation: fadeIn 0.5s ease-out;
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
    }

    .filters {
      display: flex;
      gap: 16px;
      margin-bottom: 32px;
      flex-wrap: wrap;
      align-items: center;

      .filter-group {
        flex: 1;
        min-width: 200px;
      }

      .search-input, .filter-select {
        width: 100%;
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

      .view-toggle {
        display: flex;
        gap: 8px;

        button {
          width: 44px;
          height: 44px;
          background: white;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          font-size: 18px;
          cursor: pointer;
          transition: all 0.2s;

          &:hover {
            border-color: #667eea;
            background: #f9fafb;
          }

          &.active {
            background: linear-gradient(135deg, #667eea, #764ba2);
            border-color: transparent;
            filter: grayscale(1) brightness(2);
          }
        }
      }
    }

    .projects-container {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;

      &.list-view {
        grid-template-columns: 1fr;
      }
    }

    .project-card {
      background: white;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-8px);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
      }

      .project-image {
        position: relative;
        height: 200px;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s;
        }

        .status-badge {
          position: absolute;
          top: 16px;
          right: 16px;
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          backdrop-filter: blur(10px);

          &.status-planning {
            background: rgba(219, 234, 254, 0.9);
            color: #1e40af;
          }

          &.status-active {
            background: rgba(209, 250, 229, 0.9);
            color: #065f46;
          }

          &.status-delayed {
            background: rgba(254, 215, 170, 0.9);
            color: #92400e;
          }

          &.status-completed {
            background: rgba(224, 231, 255, 0.9);
            color: #3730a3;
          }
        }
      }

      &:hover .project-image img {
        transform: scale(1.1);
      }

      .project-content {
        padding: 24px;

        h3 {
          margin: 0 0 8px 0;
          font-size: 20px;
          font-weight: 700;
          color: #1e2a38;
        }

        .project-location {
          margin: 0 0 8px 0;
          font-size: 14px;
          color: #6b7280;
        }

        .project-description {
          margin: 0 0 16px 0;
          font-size: 14px;
          color: #9ca3af;
          line-height: 1.5;
        }

        .project-stats {
          margin-bottom: 16px;

          .stat {
            .stat-label {
              display: block;
              font-size: 12px;
              color: #6b7280;
              margin-bottom: 8px;
              font-weight: 600;
            }

            .progress-bar {
              height: 8px;
              background: #e5e7eb;
              border-radius: 4px;
              overflow: hidden;
              margin-bottom: 6px;

              .progress-fill {
                height: 100%;
                background: linear-gradient(90deg, #667eea, #764ba2);
                transition: width 0.3s;
              }
            }

            .stat-value {
              font-size: 14px;
              font-weight: 700;
              color: #1e2a38;
            }
          }
        }

        .project-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 16px;
          border-top: 1px solid #e5e7eb;

          .budget-info {
            display: flex;
            flex-direction: column;

            .budget-label {
              font-size: 11px;
              color: #9ca3af;
              text-transform: uppercase;
              font-weight: 600;
              margin-bottom: 4px;
            }

            .budget-value {
              font-size: 16px;
              font-weight: 700;
              color: #10b981;
            }
          }

          .timeline {
            display: flex;
            align-items: center;
            gap: 6px;
            color: #6b7280;
            font-size: 13px;

            .timeline-icon {
              font-size: 16px;
            }
          }
        }
      }
    }

    .loading, .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #9ca3af;
    }

    .empty-state {
      .empty-icon {
        font-size: 80px;
        margin-bottom: 16px;
      }

      h3 {
        margin: 0 0 8px 0;
        color: #374151;
      }

      p {
        margin: 0;
        color: #9ca3af;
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
      max-width: 500px;
      width: 90%;
      animation: slideUp 0.3s;

      h2 {
        margin: 0 0 16px 0;
        color: #1e2a38;
      }

      .modal-note {
        color: #6b7280;
        margin-bottom: 24px;
      }

      .btn-secondary {
        padding: 12px 24px;
        background: #f3f4f6;
        color: #1e2a38;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;

        &:hover {
          background: #e5e7eb;
        }
      }
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 768px) {
      .projects-container {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProjectsListComponent implements OnInit {
  projects: Project[] = [];
  filteredProjects: Project[] = [];
  loading = true;
  searchQuery = '';
  statusFilter = '';
  viewMode: 'grid' | 'list' = 'grid';
  showCreateModal = false;

  constructor(private fakeApi: FakeApiService) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.fakeApi.getProjects().subscribe(projects => {
      this.projects = projects;
      this.filteredProjects = projects;
      this.loading = false;
    });
  }

  applyFilters(): void {
    this.filteredProjects = this.projects.filter(project => {
      const matchesSearch = !this.searchQuery ||
        project.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        project.location.toLowerCase().includes(this.searchQuery.toLowerCase());

      const matchesStatus = !this.statusFilter || project.status === this.statusFilter;

      return matchesSearch && matchesStatus;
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
}
