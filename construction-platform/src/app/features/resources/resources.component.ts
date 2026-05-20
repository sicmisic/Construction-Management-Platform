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
          + Create Resource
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
          <div class="resource-icon">{{ getIcon(resource.type) }}</div>
          <div class="resource-info">
            <h3>{{ resource.name }}</h3>
            <p class="resource-type">{{ formatType(resource.type) }}</p>
            <p class="resource-specs" *ngIf="resource.specifications">{{ resource.specifications }}</p>

            <div class="resource-status">
              <span class="status-badge" [ngClass]="'status-' + resource.availability">
                {{ formatAvailability(resource.availability) }}
              </span>
              <span *ngIf="resource.assignedProjectName" class="project-assign">
                🏗️ {{ resource.assignedProjectName }}
              </span>
            </div>
          </div>
          <div class="resource-actions">
            <button class="btn-icon btn-edit" (click)="editResource(resource)" title="Edit">✏️</button>
            <button class="btn-icon btn-delete" (click)="deleteResource(resource)" title="Delete">🗑️</button>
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

      .filter-select {
        padding: 12px 16px;
        border: 2px solid #e5e7eb;
        border-radius: 10px;
        font-size: 14px;
        background: white;
        transition: all 0.2s;

        &:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
      }
    }

    .resources-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
    }

    .resource-card {
      position: relative;
      background: white;
      padding: 24px;
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      display: flex;
      gap: 16px;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
      }

      .resource-icon {
        width: 60px;
        height: 60px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32px;
        flex-shrink: 0;
      }

      .resource-info {
        flex: 1;

        h3 {
          margin: 0 0 4px 0;
          font-size: 18px;
          color: #1e2a38;
        }

        .resource-type {
          margin: 0 0 8px 0;
          font-size: 13px;
          color: #9ca3af;
          text-transform: uppercase;
          font-weight: 600;
        }

        .resource-specs {
          margin: 0 0 12px 0;
          font-size: 14px;
          color: #6b7280;
        }

        .resource-status {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          align-items: center;

          .status-badge {
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 600;

            &.status-available {
              background: #d1fae5;
              color: #065f46;
            }

            &.status-busy {
              background: #fed7aa;
              color: #92400e;
            }

            &.status-maintenance {
              background: #fecaca;
              color: #991b1b;
            }
          }

          .project-assign {
            font-size: 12px;
            color: #6b7280;
          }
        }
      }

      .resource-actions {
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

      &:hover .resource-actions {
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

      .resource-form {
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

  getIcon(type: string): string {
    const icons: any = {
      worker: '👷',
      machine: '🏗️',
      vehicle: '🚛'
    };
    return icons[type] || '📦';
  }

  formatType(type: string): string {
    return type.charAt(0).toUpperCase() + type.slice(1);
  }

  formatAvailability(availability: string): string {
    return availability.charAt(0).toUpperCase() + availability.slice(1);
  }
}
