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
          <span class="material-icons">add</span>
          New Project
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
          <button [class.active]="viewMode === 'grid'" (click)="viewMode = 'grid'">Grid</button>
          <button [class.active]="viewMode === 'list'" (click)="viewMode = 'list'">List</button>
        </div>
      </div>

      <div *ngIf="loading" class="loading">Loading projects...</div>

      <div *ngIf="!loading && filteredProjects.length === 0" class="empty-state">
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
            <p class="project-location">{{ project.location }}</p>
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
                <span class="timeline-text">Due: {{ formatDate(project.endDate) }}</span>
              </div>
            </div>
          </div>
          <div class="project-actions">
            <button class="btn-icon btn-edit" (click)="editProject(project)" title="Edit">
              <span class="material-icons">edit</span>
            </button>
            <button class="btn-icon btn-delete" (click)="deleteProject(project)" title="Delete">
              <span class="material-icons">delete</span>
            </button>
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
      padding: 0;
    }

    .filters {
      .search-input {
        flex: 1;
        min-width: 200px;
      }

      .view-toggle {
        display: flex;
        gap: var(--spacing-sm);

        button {
          width: 40px;
          height: 40px;
          background: var(--bg-surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-fast);
          color: var(--text-secondary);
          font-size: 14px;
          font-weight: 600;

          &:hover {
            border-color: var(--primary);
            color: var(--primary);
          }

          &.active {
            background: var(--primary);
            border-color: var(--primary);
            color: white;
          }
        }
      }
    }

    .projects-container {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: var(--spacing-xl);

      &.list-view {
        grid-template-columns: 1fr;
      }
    }

    .project-card {
      position: relative;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      transition: box-shadow var(--transition-base);

      &:hover {
        box-shadow: var(--shadow-md);
      }

      .project-image {
        position: relative;
        height: 200px;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .status-badge {
          position: absolute;
          top: 12px;
          right: 12px;
        }
      }

      .project-actions {
        position: absolute;
        top: 12px;
        left: 12px;
        display: flex;
        gap: var(--spacing-sm);
        opacity: 0;
        transition: opacity var(--transition-base);

        .btn-icon {
          background: var(--bg-surface);
          color: var(--text-primary);

          &.btn-edit:hover {
            background: var(--primary);
            color: white;
          }

          &.btn-delete:hover {
            background: var(--danger);
            color: white;
          }

          .material-icons {
            font-size: 18px;
          }
        }
      }

      &:hover .project-actions {
        opacity: 1;
      }

      .project-content {
        padding: var(--spacing-xl);
        cursor: pointer;

        h3 {
          margin: 0 0 var(--spacing-sm) 0;
          font-size: 18px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .project-location {
          margin: 0 0 var(--spacing-sm) 0;
          font-size: 14px;
          color: var(--text-secondary);
        }

        .project-description {
          margin: 0 0 var(--spacing-lg) 0;
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .project-stats {
          margin-bottom: var(--spacing-lg);

          .stat {
            .stat-label {
              display: block;
              font-size: 12px;
              color: var(--text-secondary);
              margin-bottom: var(--spacing-sm);
              font-weight: 600;
              text-transform: uppercase;
            }

            .progress-bar {
              margin-bottom: var(--spacing-sm);
            }

            .stat-value {
              font-size: 14px;
              font-weight: 600;
              color: var(--text-primary);
            }
          }
        }

        .project-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: var(--spacing-lg);
          border-top: 1px solid var(--border);

          .budget-info {
            display: flex;
            flex-direction: column;

            .budget-label {
              font-size: 11px;
              color: var(--text-tertiary);
              text-transform: uppercase;
              font-weight: 600;
              margin-bottom: var(--spacing-xs);
            }

            .budget-value {
              font-size: 16px;
              font-weight: 600;
              color: var(--success);
            }
          }

          .timeline {
            display: flex;
            align-items: center;
            gap: var(--spacing-xs);
            color: var(--text-secondary);
            font-size: 13px;
          }
        }
      }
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
