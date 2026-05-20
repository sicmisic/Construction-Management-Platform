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
        <div *ngFor="let project of filteredProjects" class="project-card">
          <div class="project-image" [routerLink]="['/projects', project.id]">
            <img [src]="project.imageUrl" [alt]="project.name" />
            <span class="status-badge" [ngClass]="'status-' + project.status">
              {{ getStatusLabel(project.status) }}
            </span>
          </div>
          <div class="project-content" [routerLink]="['/projects', project.id]">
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
          <div class="project-actions">
            <button class="btn-icon btn-edit" (click)="editProject(project)" title="Edit">✏️</button>
            <button class="btn-icon btn-delete" (click)="deleteProject(project)" title="Delete">🗑️</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div *ngIf="showCreateModal || editingProject" class="modal-overlay" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <h2>{{ editingProject ? 'Edit Project' : 'Create New Project' }}</h2>
        <form (ngSubmit)="saveProject()" class="project-form">
          <div class="form-group">
            <label>Project Name *</label>
            <input type="text" [(ngModel)]="projectForm.name" name="name" required class="form-input" />
          </div>

          <div class="form-group">
            <label>Location *</label>
            <input type="text" [(ngModel)]="projectForm.location" name="location" required class="form-input" />
          </div>

          <div class="form-group">
            <label>Description</label>
            <textarea [(ngModel)]="projectForm.description" name="description" rows="3" class="form-input"></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Status *</label>
              <select [(ngModel)]="projectForm.status" name="status" required class="form-input">
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="delayed">Delayed</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div class="form-group">
              <label>Progress (%)</label>
              <input type="number" [(ngModel)]="projectForm.progress" name="progress" min="0" max="100" class="form-input" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Budget ($)</label>
              <input type="number" [(ngModel)]="projectForm.budget" name="budget" min="0" class="form-input" />
            </div>

            <div class="form-group">
              <label>Budget Used ($)</label>
              <input type="number" [(ngModel)]="projectForm.budgetUsed" name="budgetUsed" min="0" class="form-input" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Start Date</label>
              <input type="date" [(ngModel)]="projectForm.startDate" name="startDate" class="form-input" />
            </div>

            <div class="form-group">
              <label>End Date</label>
              <input type="date" [(ngModel)]="projectForm.endDate" name="endDate" class="form-input" />
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn-primary" [disabled]="saving">
              {{ saving ? 'Saving...' : (editingProject ? 'Update' : 'Create') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div *ngIf="deletingProject" class="modal-overlay" (click)="deletingProject = null">
      <div class="modal modal-small" (click)="$event.stopPropagation()">
        <h2>Delete Project</h2>
        <p>Are you sure you want to delete <strong>{{ deletingProject.name }}</strong>? This action cannot be undone.</p>
        <div class="modal-actions">
          <button class="btn-secondary" (click)="deletingProject = null">Cancel</button>
          <button class="btn-danger" (click)="confirmDelete()" [disabled]="saving">
            {{ saving ? 'Deleting...' : 'Delete' }}
          </button>
        </div>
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
      position: relative;
      background: white;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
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

      .project-actions {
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

          &.btn-edit {
            background: rgba(59, 130, 246, 0.9);
            &:hover {
              background: rgb(37, 99, 235);
              transform: scale(1.1);
            }
          }

          &.btn-delete {
            background: rgba(239, 68, 68, 0.9);
            &:hover {
              background: rgb(220, 38, 38);
              transform: scale(1.1);
            }
          }
        }
      }

      &:hover .project-actions {
        opacity: 1;
      }

      .project-content {
        padding: 24px;
        cursor: pointer;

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

      .project-form {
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
  editingProject: Project | null = null;
  deletingProject: Project | null = null;
  saving = false;

  projectForm: any = {
    name: '',
    location: '',
    description: '',
    status: 'planning',
    progress: 0,
    budget: 0,
    budgetUsed: 0,
    startDate: '',
    endDate: ''
  };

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

  editProject(project: Project): void {
    this.editingProject = project;
    this.projectForm = {
      name: project.name,
      location: project.location,
      description: project.description,
      status: project.status,
      progress: project.progress,
      budget: project.budget,
      budgetUsed: project.budgetUsed,
      startDate: this.formatDateForInput(project.startDate),
      endDate: this.formatDateForInput(project.endDate)
    };
  }

  deleteProject(project: Project): void {
    this.deletingProject = project;
  }

  confirmDelete(): void {
    if (!this.deletingProject) return;

    this.saving = true;
    this.fakeApi.deleteProject(this.deletingProject.id).subscribe(() => {
      this.loadProjects();
      this.deletingProject = null;
      this.saving = false;
    });
  }

  saveProject(): void {
    this.saving = true;

    const projectData: Project = {
      id: this.editingProject?.id || Date.now(),
      name: this.projectForm.name,
      location: this.projectForm.location,
      description: this.projectForm.description,
      status: this.projectForm.status,
      progress: this.projectForm.progress || 0,
      budget: this.projectForm.budget || 0,
      budgetUsed: this.projectForm.budgetUsed || 0,
      startDate: new Date(this.projectForm.startDate || Date.now()),
      endDate: new Date(this.projectForm.endDate || Date.now()),
      imageUrl: this.editingProject?.imageUrl || 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400',
      managerId: this.editingProject?.managerId || 2,
      tasks: this.editingProject?.tasks || []
    };

    if (this.editingProject) {
      this.fakeApi.updateProject(projectData).subscribe(() => {
        this.loadProjects();
        this.closeModal();
        this.saving = false;
      });
    } else {
      this.fakeApi.createProject(projectData).subscribe(() => {
        this.loadProjects();
        this.closeModal();
        this.saving = false;
      });
    }
  }

  closeModal(): void {
    this.showCreateModal = false;
    this.editingProject = null;
    this.projectForm = {
      name: '',
      location: '',
      description: '',
      status: 'planning',
      progress: 0,
      budget: 0,
      budgetUsed: 0,
      startDate: '',
      endDate: ''
    };
  }

  formatDateForInput(date: Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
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
