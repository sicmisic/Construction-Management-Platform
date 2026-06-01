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
          <p class="subtitle">{{ filteredProjects.length }} of {{ projects.length }} projects</p>
        </div>
        <button class="btn-primary" (click)="showCreateModal = true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Project
        </button>
      </div>

      <div class="toolbar">
        <div class="search-wrap">
          <svg class="search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>
          </svg>
          <input
            type="search"
            [(ngModel)]="searchQuery"
            (input)="applyFilters()"
            placeholder="Search projects..."
            class="search-input"
            aria-label="Search projects"
          />
        </div>
        <select [(ngModel)]="statusFilter" (change)="applyFilters()" class="filter-select">
          <option value="">All Statuses</option>
          <option value="planning">Planning</option>
          <option value="active">Active</option>
          <option value="delayed">Delayed</option>
          <option value="completed">Completed</option>
        </select>
        <div class="view-toggle" role="group" aria-label="View mode">
          <button [class.active]="viewMode === 'grid'" (click)="viewMode = 'grid'" aria-label="Grid view">
            <svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
          </button>
          <button [class.active]="viewMode === 'list'" (click)="viewMode = 'list'" aria-label="List view">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          </button>
        </div>
      </div>

      <div *ngIf="loading" class="proj-skeleton-grid">
        <div class="skeleton proj-skeleton" *ngFor="let i of [1,2,3,4,5,6]"></div>
      </div>

      <div *ngIf="!loading && filteredProjects.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <path d="M2 7h20M5 7V5a2 2 0 012-2h10a2 2 0 012 2v2M8 11h8M8 15h5"/>
            <rect x="2" y="7" width="20" height="14" rx="2"/>
          </svg>
        </div>
        <h3>No projects found</h3>
        <p>Try adjusting your search or create a new project</p>
      </div>

      <div *ngIf="!loading && filteredProjects.length > 0"
           class="projects-container"
           [class.list-view]="viewMode === 'list'">
        <div *ngFor="let project of filteredProjects" class="project-card" [class.list-card]="viewMode === 'list'">
          <div class="project-image" [routerLink]="['/projects', project.id]" style="cursor:pointer">
            <img [src]="project.imageUrl" [alt]="project.name" loading="lazy"/>
            <div class="img-overlay">
              <span class="status-badge" [ngClass]="'status-' + project.status">
                {{ getStatusLabel(project.status) }}
              </span>
            </div>
          </div>

          <div class="project-content" [routerLink]="['/projects', project.id]" style="cursor:pointer">
            <h3>{{ project.name }}</h3>
            <div class="proj-meta">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              <span>{{ project.location }}</span>
            </div>
            <p class="proj-desc">{{ project.description }}</p>

            <div class="proj-progress-row">
              <div class="progress-bar">
                <div class="progress-fill" [style.width.%]="project.progress"></div>
              </div>
              <span class="prog-label">{{ project.progress }}%</span>
            </div>

            <div class="proj-footer">
              <div class="pf-budget">
                <div class="pf-lbl">Budget</div>
                <div class="pf-val">{{ formatCurrency(project.budget) }}</div>
              </div>
              <div class="pf-due">
                <div class="pf-lbl">Due</div>
                <div class="pf-val">{{ formatDate(project.endDate) }}</div>
              </div>
            </div>
          </div>

          <div class="project-actions">
            <button class="btn-icon btn-edit" (click)="editProject(project)" title="Edit project">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button class="btn-icon btn-delete" (click)="deleteProject(project)" title="Delete project">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
              </svg>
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
    .projects-page { padding: 0; }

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
      width: 16px;
      height: 16px;
      color: var(--text-tertiary);
      pointer-events: none;
    }

    .search-input {
      width: 100%;
      padding: 9px 12px 9px 36px;
    }

    .view-toggle {
      display: flex;
      gap: 2px;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 3px;

      button {
        width: 34px;
        height: 34px;
        background: transparent;
        border: none;
        border-radius: calc(var(--radius-md) - 2px);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--text-tertiary);
        transition: all var(--transition-fast);

        svg { width: 15px; height: 15px; }

        &:hover { color: var(--text-primary); }

        &.active {
          background: var(--primary);
          color: white;
        }
      }
    }

    .proj-skeleton-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: var(--spacing-xl);
    }

    .proj-skeleton { height: 360px; border-radius: var(--radius-xl); }

    .projects-container {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: var(--spacing-xl);

      &.list-view {
        grid-template-columns: 1fr;
      }
    }

    .project-card {
      position: relative;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      overflow: hidden;
      box-shadow: var(--shadow-xs);
      transition: box-shadow var(--transition-base), transform var(--transition-fast);

      &:hover {
        box-shadow: var(--shadow-lg);
        transform: translateY(-2px);
      }

      &.list-card {
        display: grid;
        grid-template-columns: 200px 1fr auto;

        .project-image { height: 100%; min-height: 160px; }
      }
    }

    .project-image {
      position: relative;
      height: 200px;
      overflow: hidden;
      background: var(--bg-surface-2);

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.4s ease;
      }

      .img-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(0,0,0,0.0) 40%, rgba(0,0,0,0.4) 100%);
        display: flex;
        align-items: flex-start;
        justify-content: flex-end;
        padding: var(--spacing-md);
      }
    }

    .project-card:hover .project-image img {
      transform: scale(1.04);
    }

    .project-actions {
      position: absolute;
      top: var(--spacing-md);
      left: var(--spacing-md);
      display: flex;
      gap: var(--spacing-sm);
      opacity: 0;
      transition: opacity var(--transition-base);

      .btn-icon {
        width: 32px;
        height: 32px;
        background: var(--bg-surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-sm);

        svg { width: 14px; height: 14px; }
      }
    }

    .project-card:hover .project-actions { opacity: 1; }

    .project-content {
      padding: var(--spacing-xl);

      h3 {
        margin: 0 0 6px 0;
        font-size: 16px;
        font-weight: 700;
      }
    }

    .proj-meta {
      display: flex;
      align-items: center;
      gap: 5px;
      color: var(--text-tertiary);
      font-size: 12px;
      margin-bottom: var(--spacing-sm);

      svg { width: 12px; height: 12px; flex-shrink: 0; }
    }

    .proj-desc {
      font-size: 13px;
      color: var(--text-secondary);
      line-height: 1.55;
      margin: 0 0 var(--spacing-lg) 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .proj-progress-row {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      margin-bottom: var(--spacing-lg);

      .progress-bar { flex: 1; }
    }

    .prog-label {
      font-size: 12px;
      font-weight: 700;
      color: var(--text-secondary);
      min-width: 32px;
      text-align: right;
    }

    .proj-footer {
      display: flex;
      gap: var(--spacing-xl);
      padding-top: var(--spacing-lg);
      border-top: 1px solid var(--border);
    }

    .pf-lbl {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: var(--text-tertiary);
      margin-bottom: 3px;
    }

    .pf-val {
      font-size: 14px;
      font-weight: 700;
      color: var(--text-primary);
    }

    @media (max-width: 768px) {
      .projects-container { grid-template-columns: 1fr; }
      .project-card.list-card { grid-template-columns: 1fr; }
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
