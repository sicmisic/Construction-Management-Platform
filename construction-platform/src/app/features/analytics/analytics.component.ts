import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FakeApiService } from '../../core/services/fake-api.service';
import { Project } from '../../core/models/project.model';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="analytics-page">
      <h1>Analytics & Reports</h1>
      <p class="subtitle">Insights and performance metrics</p>

      <div class="stats-grid">
        <div class="stat-card">
          <h3>Total Budget</h3>
          <div class="big-number">{{ formatCurrency(totalBudget) }}</div>
          <p class="stat-description">Across all projects</p>
        </div>

        <div class="stat-card">
          <h3>Budget Spent</h3>
          <div class="big-number">{{ formatCurrency(budgetSpent) }}</div>
          <p class="stat-description">{{ budgetPercentage }}% utilized</p>
        </div>

        <div class="stat-card">
          <h3>Avg. Progress</h3>
          <div class="big-number">{{ avgProgress }}%</div>
          <p class="stat-description">Overall completion</p>
        </div>

        <div class="stat-card">
          <h3>Active Projects</h3>
          <div class="big-number">{{ activeProjects }}</div>
          <p class="stat-description">Currently in progress</p>
        </div>
      </div>

      <div class="charts-grid">
        <div class="chart-card">
          <h3>Project Status Distribution</h3>
          <div class="chart-placeholder">
            <div class="bar-chart">
              <div class="bar" *ngFor="let status of statusCounts">
                <div class="bar-fill" [style.height.%]="status.percentage">
                  <span class="bar-value">{{ status.count }}</span>
                </div>
                <span class="bar-label">{{ status.label }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="chart-card">
          <h3>Budget Overview</h3>
          <div class="chart-placeholder">
            <div class="pie-chart">
              <div class="pie-segment allocated"></div>
              <div class="pie-info">
                <div class="pie-stat">
                  <span class="pie-label">Allocated</span>
                  <span class="pie-value">{{ formatCurrency(totalBudget) }}</span>
                </div>
                <div class="pie-stat">
                  <span class="pie-label">Spent</span>
                  <span class="pie-value">{{ formatCurrency(budgetSpent) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .analytics-page {
      padding: 0;

      h1 {
        margin: 0 0 var(--spacing-sm) 0;
        font-size: 28px;
        font-weight: 600;
        color: var(--text-primary);
      }

      .subtitle {
        margin: 0 0 var(--spacing-2xl) 0;
        color: var(--text-secondary);
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: var(--spacing-xl);
        margin-bottom: var(--spacing-2xl);
      }

      .stat-card {
        background: var(--bg-surface);
        border: 1px solid var(--border);
        padding: var(--spacing-xl);
        border-radius: var(--radius-lg);
        transition: box-shadow var(--transition-base);

        &:hover {
          box-shadow: var(--shadow-sm);
        }

        h3 {
          margin: 0 0 var(--spacing-md) 0;
          font-size: 12px;
          color: var(--text-secondary);
          font-weight: 600;
          text-transform: uppercase;
        }

        .big-number {
          font-size: 32px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: var(--spacing-sm);
        }

        .stat-description {
          margin: 0;
          font-size: 14px;
          color: var(--text-tertiary);
        }
      }

      .charts-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
        gap: var(--spacing-xl);
      }

      .chart-card {
        background: var(--bg-surface);
        border: 1px solid var(--border);
        padding: var(--spacing-xl);
        border-radius: var(--radius-lg);

        h3 {
          margin: 0 0 var(--spacing-xl) 0;
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .chart-placeholder {
          min-height: 300px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .bar-chart {
          display: flex;
          gap: var(--spacing-xl);
          align-items: flex-end;
          height: 250px;
          width: 100%;
          padding: var(--spacing-lg);

          .bar {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: var(--spacing-md);

            .bar-fill {
              width: 100%;
              background: var(--primary);
              border-radius: var(--radius-sm) var(--radius-sm) 0 0;
              display: flex;
              align-items: flex-start;
              justify-content: center;
              padding-top: var(--spacing-sm);
              min-height: 40px;
              position: relative;

              .bar-value {
                color: white;
                font-weight: 600;
                font-size: 16px;
              }
            }

            .bar-label {
              font-size: 13px;
              color: var(--text-secondary);
              font-weight: 600;
            }
          }
        }

        .pie-chart {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--spacing-xl);

          .pie-segment {
            width: 180px;
            height: 180px;
            border-radius: 50%;
            background: conic-gradient(
              var(--primary) 0% 65%,
              var(--border) 65% 100%
            );
          }

          .pie-info {
            display: flex;
            flex-direction: column;
            gap: var(--spacing-lg);
            width: 100%;

            .pie-stat {
              display: flex;
              justify-content: space-between;
              padding: var(--spacing-md);
              background: var(--bg-surface-2);
              border-radius: var(--radius-md);

              .pie-label {
                color: var(--text-secondary);
                font-weight: 600;
              }

              .pie-value {
                color: var(--text-primary);
                font-weight: 600;
              }
            }
          }
        }
      }
    }
  `]
})
export class AnalyticsComponent implements OnInit {
  projects: Project[] = [];
  totalBudget = 0;
  budgetSpent = 0;
  budgetPercentage = 0;
  avgProgress = 0;
  activeProjects = 0;
  statusCounts: any[] = [];

  constructor(private fakeApi: FakeApiService) {}

  ngOnInit(): void {
    this.fakeApi.getProjects().subscribe(projects => {
      this.projects = projects;
      this.calculateAnalytics();
    });
  }

  calculateAnalytics(): void {
    this.totalBudget = this.projects.reduce((sum, p) => sum + p.budget, 0);
    this.budgetSpent = this.projects.reduce((sum, p) => sum + p.budgetUsed, 0);
    this.budgetPercentage = Math.round((this.budgetSpent / this.totalBudget) * 100);
    this.avgProgress = Math.round(this.projects.reduce((sum, p) => sum + p.progress, 0) / this.projects.length);
    this.activeProjects = this.projects.filter(p => p.status === 'active').length;

    const statuses = ['planning', 'active', 'delayed', 'completed'];
    const maxCount = Math.max(...statuses.map(s => this.projects.filter(p => p.status === s).length), 1);

    this.statusCounts = statuses.map(status => {
      const count = this.projects.filter(p => p.status === status).length;
      return {
        label: status.charAt(0).toUpperCase() + status.slice(1),
        count,
        percentage: (count / maxCount) * 100
      };
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  }
}
