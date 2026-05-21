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
          <p class="subtitle">Manage workers, machines, and vehicles</p>
        </div>
        <button class="btn-primary" (click)="showCreateModal = true">
          <span class="material-icons">add</span>
          Create Resource
        </button>
      </div>

      <div class="filters">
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

      <div class="resources-grid">
        <div *ngFor="let resource of filteredResources" class="resource-card">
          <div class="resource-icon">
            <span class="material-icons">{{ getIconName(resource.type) }}</span>
          </div>
          <div class="resource-info">
            <h3>{{ resource.name }}</h3>
            <p class="resource-type">{{ formatType(resource.type) }}</p>
            <p class="resource-specs" *ngIf="resource.specifications">{{ resource.specifications }}</p>

            <div class="resource-status">
              <span class="status-badge" [ngClass]="'status-' + resource.availability">
                {{ formatAvailability(resource.availability) }}
              </span>
              <span *ngIf="resource.assignedProjectName" class="project-assign">
                <span class="material-icons">construction</span>
                {{ resource.assignedProjectName }}
              </span>
            </div>
          </div>
          <div class="resource-actions">
            <button class="btn-icon btn-edit" (click)="editResource(resource)" title="Edit">
              <span class="material-icons">edit</span>
            </button>
            <button class="btn-icon btn-delete" (click)="deleteResource(resource)" title="Delete">
              <span class="material-icons">delete</span>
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
    .resources-page {
      padding: 0;
    }

    .resources-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: var(--spacing-xl);
    }

    .resource-card {
      position: relative;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      padding: var(--spacing-xl);
      border-radius: var(--radius-lg);
      display: flex;
      gap: var(--spacing-lg);
      transition: box-shadow var(--transition-base);

      &:hover {
        box-shadow: var(--shadow-md);
      }

      .resource-icon {
        width: 56px;
        height: 56px;
        background: var(--primary);
        border-radius: var(--radius-md);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;

        .material-icons {
          font-size: 28px;
          color: white;
        }
      }

      .resource-info {
        flex: 1;

        h3 {
          margin: 0 0 var(--spacing-xs) 0;
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .resource-type {
          margin: 0 0 var(--spacing-sm) 0;
          font-size: 12px;
          color: var(--text-tertiary);
          text-transform: uppercase;
          font-weight: 600;
        }

        .resource-specs {
          margin: 0 0 var(--spacing-md) 0;
          font-size: 14px;
          color: var(--text-secondary);
        }

        .resource-status {
          display: flex;
          flex-wrap: wrap;
          gap: var(--spacing-sm);
          align-items: center;

          .status-badge {
            &.status-available {
              background: var(--success-light);
              color: var(--success);
            }

            &.status-busy {
              background: var(--warning-light);
              color: #856404;
            }

            &.status-maintenance {
              background: var(--danger-light);
              color: var(--danger);
            }
          }

          .project-assign {
            font-size: 12px;
            color: var(--text-secondary);
            display: flex;
            align-items: center;
            gap: var(--spacing-xs);

            .material-icons {
              font-size: 14px;
            }
          }
        }
      }

      .resource-actions {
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

      &:hover .resource-actions {
        opacity: 1;
      }
    }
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
