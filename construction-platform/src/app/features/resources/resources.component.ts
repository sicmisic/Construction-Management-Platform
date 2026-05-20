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
      <h1>Resources</h1>
      <p class="subtitle">Manage workers, machines, and vehicles</p>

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
        </div>
      </div>
    </div>
  `,
  styles: [`
    .resources-page {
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

        .filter-select {
          padding: 12px 16px;
          border: 2px solid #e5e7eb;
          border-radius: 10px;
          font-size: 14px;
          background: white;

          &:focus {
            outline: none;
            border-color: #667eea;
          }
        }
      }

      .resources-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 24px;
      }

      .resource-card {
        background: white;
        padding: 24px;
        border-radius: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        display: flex;
        gap: 16px;
        transition: transform 0.2s;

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
      }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `]
})
export class ResourcesComponent implements OnInit {
  resources: Resource[] = [];
  filteredResources: Resource[] = [];
  typeFilter = '';
  availabilityFilter = '';

  constructor(private fakeApi: FakeApiService) {}

  ngOnInit(): void {
    this.fakeApi.getResources().subscribe(resources => {
      this.resources = resources;
      this.filteredResources = resources;
    });
  }

  applyFilters(): void {
    this.filteredResources = this.resources.filter(resource => {
      const matchesType = !this.typeFilter || resource.type === this.typeFilter;
      const matchesAvailability = !this.availabilityFilter || resource.availability === this.availabilityFilter;
      return matchesType && matchesAvailability;
    });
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
