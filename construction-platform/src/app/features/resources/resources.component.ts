import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FakeApiService } from '../../core/services/fake-api.service';
import { Resource } from '../../core/models/resource.model';

@Component({
  selector: 'app-resources',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="resources-page">
      <div class="page-header">
        <div>
          <h1>Resources</h1>
          <p class="subtitle">{{ filteredResources.length }} resource{{ filteredResources.length !== 1 ? 's' : '' }}</p>
        </div>
        <button class="btn-primary" (click)="showCreateModal = true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Resource
        </button>
      </div>

      <div class="toolbar">
        <select [(ngModel)]="typeFilter" (change)="applyFilters()" class="filter-select">
          <option value="">All Types</option>
          <option value="worker">Workers</option>
          <option value="machine">Machines</option>
          <option value="vehicle">Vehicles</option>
        </select>
        <select [(ngModel)]="availabilityFilter" (change)="applyFilters()" class="filter-select">
          <option value="">All Availability</option>
          <option value="available">Available</option>
          <option value="busy">Busy</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </div>

      <div *ngIf="filteredResources.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
          </svg>
        </div>
        <h3>No resources found</h3>
        <p>Add workers, machines, or vehicles to manage your resources</p>
      </div>

      <div class="resources-grid">
        <div *ngFor="let resource of filteredResources" class="resource-card">
          <div class="rc-header">
            <div class="rc-icon" [ngClass]="'icon-' + resource.type">
              <svg *ngIf="resource.type === 'worker'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
              </svg>
              <svg *ngIf="resource.type === 'machine'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <path d="M12 6V2H8"/><path d="M4 6a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V8a2 2 0 00-2-2z"/>
                <circle cx="12" cy="13" r="3"/>
              </svg>
              <svg *ngIf="resource.type === 'vehicle'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v4h-7z"/>
                <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
              </svg>
            </div>
            <div class="rc-avail" [ngClass]="'avail-' + resource.availability">
              {{ formatAvailability(resource.availability) }}
            </div>
          </div>

          <div class="rc-body">
            <h3>{{ resource.name }}</h3>
            <div class="rc-type">{{ formatType(resource.type) }}</div>
            <p *ngIf="resource.specifications" class="rc-specs">{{ resource.specifications }}</p>

            <div *ngIf="resource.assignedProjectName" class="rc-project">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <path d="M2 7h20M5 7V5a2 2 0 012-2h10a2 2 0 012 2v2"/>
                <rect x="2" y="7" width="20" height="14" rx="2"/>
              </svg>
              {{ resource.assignedProjectName }}
            </div>
          </div>

          <div class="rc-actions">
            <button class="btn-icon btn-edit" (click)="editResource(resource)" title="Edit resource">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button class="btn-icon btn-delete" (click)="deleteResource(resource)" title="Delete resource">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div *ngIf="showCreateModal || editingResource" class="modal-overlay" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <h2>{{ editingResource ? 'Edit Resource' : 'Create New Resource' }}</h2>
        <form (ngSubmit)="saveResource()" class="resource-form">
          <div class="form-group">
            <label>Resource Name *</label>
            <input type="text" [(ngModel)]="resourceForm.name" name="name" required class="form-input" />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Type *</label>
              <select [(ngModel)]="resourceForm.type" name="type" required class="form-input">
                <option value="worker">Worker</option>
                <option value="machine">Machine</option>
                <option value="vehicle">Vehicle</option>
              </select>
            </div>

            <div class="form-group">
              <label>Availability *</label>
              <select [(ngModel)]="resourceForm.availability" name="availability" required class="form-input">
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Specifications</label>
            <textarea [(ngModel)]="resourceForm.specifications" name="specifications" rows="3" class="form-input"></textarea>
          </div>

          <div class="form-group">
            <label>Assigned Project ID (optional)</label>
            <input type="number" [(ngModel)]="resourceForm.assignedProjectId" name="assignedProjectId" class="form-input" />
          </div>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn-primary" [disabled]="saving">
              {{ saving ? 'Saving...' : (editingResource ? 'Update' : 'Create') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div *ngIf="deletingResource" class="modal-overlay" (click)="deletingResource = null">
      <div class="modal modal-small" (click)="$event.stopPropagation()">
        <h2>Delete Resource</h2>
        <p>Are you sure you want to delete <strong>{{ deletingResource.name }}</strong>? This action cannot be undone.</p>
        <div class="modal-actions">
          <button class="btn-secondary" (click)="deletingResource = null">Cancel</button>
          <button class="btn-danger" (click)="confirmDelete()" [disabled]="saving">
            {{ saving ? 'Deleting...' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .resources-page { padding: 0; }

    .toolbar {
      display: flex;
      gap: var(--spacing-md);
      margin-bottom: var(--spacing-2xl);
      flex-wrap: wrap;
    }

    .resources-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: var(--spacing-xl);
    }

    .resource-card {
      position: relative;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      overflow: hidden;
      box-shadow: var(--shadow-xs);
      transition: box-shadow var(--transition-fast), transform var(--transition-fast);

      &:hover {
        box-shadow: var(--shadow-md);
        transform: translateY(-2px);
      }
    }

    .rc-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: var(--spacing-xl) var(--spacing-xl) var(--spacing-md);
    }

    .rc-icon {
      width: 52px;
      height: 52px;
      border-radius: var(--radius-lg);
      display: flex;
      align-items: center;
      justify-content: center;

      svg { width: 26px; height: 26px; }

      &.icon-worker  { background: #DBEAFE; color: #1D4ED8; }
      &.icon-machine { background: var(--warning-light); color: var(--warning); }
      &.icon-vehicle { background: var(--success-light); color: var(--success); }
    }

    .rc-avail {
      padding: 3px 10px;
      border-radius: var(--radius-full);
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.4px;

      &.avail-available  { background: var(--success-light); color: var(--success); }
      &.avail-busy       { background: var(--warning-light); color: var(--warning); }
      &.avail-maintenance{ background: var(--danger-light);  color: var(--danger);  }
    }

    .rc-body {
      padding: 0 var(--spacing-xl) var(--spacing-xl);

      h3 { margin: 0 0 4px 0; font-size: 16px; font-weight: 700; }
    }

    .rc-type {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-tertiary);
      margin-bottom: var(--spacing-sm);
    }

    .rc-specs {
      font-size: 13px;
      color: var(--text-secondary);
      line-height: 1.55;
      margin: 0 0 var(--spacing-md) 0;
    }

    .rc-project {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--text-secondary);
      background: var(--bg-surface-2);
      padding: 6px 10px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);

      svg { width: 13px; height: 13px; flex-shrink: 0; color: var(--text-tertiary); }
    }

    .rc-actions {
      position: absolute;
      top: var(--spacing-md);
      right: var(--spacing-md);
      display: flex;
      gap: var(--spacing-sm);
      opacity: 0;
      transition: opacity var(--transition-base);

      .btn-icon {
        width: 30px;
        height: 30px;
        svg { width: 13px; height: 13px; }
      }
    }

    .resource-card:hover .rc-actions { opacity: 1; }
  `]
})
export class ResourcesComponent implements OnInit {
  resources: Resource[] = [];
  filteredResources: Resource[] = [];
  typeFilter = '';
  availabilityFilter = '';
  showCreateModal = false;
  editingResource: Resource | null = null;
  deletingResource: Resource | null = null;
  saving = false;

  resourceForm: any = {
    name: '',
    type: 'worker',
    availability: 'available',
    specifications: '',
    assignedProjectId: null
  };

  constructor(private fakeApi: FakeApiService) {}

  ngOnInit(): void {
    this.loadResources();
  }

  loadResources(): void {
    this.fakeApi.getResources().subscribe(resources => {
      this.resources = resources;
      this.filteredResources = resources;
      this.applyFilters();
    });
  }

  applyFilters(): void {
    this.filteredResources = this.resources.filter(resource => {
      const matchesType = !this.typeFilter || resource.type === this.typeFilter;
      const matchesAvailability = !this.availabilityFilter || resource.availability === this.availabilityFilter;
      return matchesType && matchesAvailability;
    });
  }

  editResource(resource: Resource): void {
    this.editingResource = resource;
    this.resourceForm = {
      name: resource.name,
      type: resource.type,
      availability: resource.availability,
      specifications: resource.specifications || '',
      assignedProjectId: resource.assignedProjectId
    };
  }

  deleteResource(resource: Resource): void {
    this.deletingResource = resource;
  }

  confirmDelete(): void {
    if (!this.deletingResource) return;

    this.saving = true;
    this.fakeApi.deleteResource(this.deletingResource.id).subscribe(() => {
      this.loadResources();
      this.deletingResource = null;
      this.saving = false;
    });
  }

  saveResource(): void {
    this.saving = true;

    const resourceData: Resource = {
      id: this.editingResource?.id || Date.now(),
      name: this.resourceForm.name,
      type: this.resourceForm.type,
      availability: this.resourceForm.availability,
      specifications: this.resourceForm.specifications || undefined,
      assignedProjectId: this.resourceForm.assignedProjectId || null
    };

    if (this.editingResource) {
      this.fakeApi.updateResource(resourceData).subscribe(() => {
        this.loadResources();
        this.closeModal();
        this.saving = false;
      });
    } else {
      this.fakeApi.createResource(resourceData).subscribe(() => {
        this.loadResources();
        this.closeModal();
        this.saving = false;
      });
    }
  }

  closeModal(): void {
    this.showCreateModal = false;
    this.editingResource = null;
    this.resourceForm = {
      name: '',
      type: 'worker',
      availability: 'available',
      specifications: '',
      assignedProjectId: null
    };
  }

  getIconName(type: string): string {
    const icons: any = {
      worker: 'engineering',
      machine: 'precision_manufacturing',
      vehicle: 'local_shipping'
    };
    return icons[type] || 'inventory_2';
  }

  formatType(type: string): string {
    return type.charAt(0).toUpperCase() + type.slice(1);
  }

  formatAvailability(availability: string): string {
    return availability.charAt(0).toUpperCase() + availability.slice(1);
  }
}
