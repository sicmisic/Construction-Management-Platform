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

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 24px;
        margin-bottom: 32px;
      }

      .stat-card {
        background: white;
        padding: 24px;
        border-radius: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

        h3 {
          margin: 0 0 12px 0;
          font-size: 14px;
          color: #6b7280;
          font-weight: 600;
          text-transform: uppercase;
        }

        .big-number {
          font-size: 36px;
          font-weight: 700;
          color: #1e2a38;
          margin-bottom: 8px;
        }

        .stat-description {
          margin: 0;
          font-size: 14px;
          color: #9ca3af;
        }
      }

      .charts-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
        gap: 24px;
      }

      .chart-card {
        background: white;
        padding: 24px;
        border-radius: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

        h3 {
          margin: 0 0 24px 0;
          font-size: 18px;
          font-weight: 700;
          color: #1e2a38;
        }

        .chart-placeholder {
          min-height: 300px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .bar-chart {
          display: flex;
          gap: 24px;
          align-items: flex-end;
          height: 250px;
          width: 100%;
          padding: 20px;

          .bar {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;

            .bar-fill {
              width: 100%;
              background: linear-gradient(180deg, #667eea, #764ba2);
              border-radius: 8px 8px 0 0;
              display: flex;
              align-items: flex-start;
              justify-content: center;
              padding-top: 8px;
              min-height: 40px;
              position: relative;

              .bar-value {
                color: white;
                font-weight: 700;
                font-size: 18px;
              }
            }

            .bar-label {
              font-size: 13px;
              color: #6b7280;
              font-weight: 600;
            }
          }
        }

        .pie-chart {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;

          .pie-segment {
            width: 180px;
            height: 180px;
            border-radius: 50%;
            background: conic-gradient(
              #667eea 0% 65%,
              #e5e7eb 65% 100%
            );
          }

          .pie-info {
            display: flex;
            flex-direction: column;
            gap: 16px;
            width: 100%;

            .pie-stat {
              display: flex;
              justify-content: space-between;
              padding: 12px;
              background: #f9fafb;
              border-radius: 8px;

              .pie-label {
                color: #6b7280;
                font-weight: 600;
              }

              .pie-value {
                color: #1e2a38;
                font-weight: 700;
              }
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
