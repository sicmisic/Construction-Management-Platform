import { Component, OnInit } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FakeApiService } from '../../core/services/fake-api.service';
import { Project } from '../../core/models/project.model';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, TitleCasePipe],
  template: `
    <div class="analytics-page">
      <div class="page-header">
        <div>
          <h1>Analytics</h1>
          <p class="subtitle">Project performance & financial insights</p>
        </div>
      </div>

      <!-- KPI Row -->
      <div class="kpi-row">
        <div class="kpi-card">
          <div class="kpi-icon icon-blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
          </div>
          <div class="kpi-body">
            <div class="kpi-label">Total Budget</div>
            <div class="kpi-value">{{ formatCurrency(totalBudget) }}</div>
            <div class="kpi-sub">Across all projects</div>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon icon-orange">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M18 20V10M12 20V4M6 20v-6"/>
            </svg>
          </div>
          <div class="kpi-body">
            <div class="kpi-label">Budget Spent</div>
            <div class="kpi-value">{{ formatCurrency(budgetSpent) }}</div>
            <div class="kpi-sub">{{ budgetPercentage }}% utilized</div>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon icon-green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <div class="kpi-body">
            <div class="kpi-label">Avg. Progress</div>
            <div class="kpi-value">{{ avgProgress }}%</div>
            <div class="kpi-sub">Overall completion</div>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon icon-violet">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M2 7h20M5 7V5a2 2 0 012-2h10a2 2 0 012 2v2"/>
              <rect x="2" y="7" width="20" height="14" rx="2"/>
            </svg>
          </div>
          <div class="kpi-body">
            <div class="kpi-label">Active Projects</div>
            <div class="kpi-value">{{ activeProjects }}</div>
            <div class="kpi-sub">Currently in progress</div>
          </div>
        </div>
      </div>

      <!-- Charts -->
      <div class="charts-row">

        <!-- Bar chart -->
        <div class="chart-card">
          <div class="chart-card-header">
            <h2>Project Status Distribution</h2>
          </div>
          <div class="chart-body">
            <div class="bar-chart">
              <div *ngFor="let status of statusCounts" class="bar-col">
                <div class="bar-value-label">{{ status.count }}</div>
                <div class="bar-track">
                  <div class="bar-fill-v" [style.height.%]="status.percentage || 5" [ngClass]="'bar-' + status.key"></div>
                </div>
                <div class="bar-label">{{ status.label }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Budget donut -->
        <div class="chart-card">
          <div class="chart-card-header">
            <h2>Budget Utilization</h2>
          </div>
          <div class="chart-body budget-chart">
            <div class="donut-wrap">
              <svg viewBox="0 0 120 120" class="donut-svg">
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border)" stroke-width="18"/>
                <circle
                  cx="60" cy="60" r="50"
                  fill="none"
                  stroke="var(--primary)"
                  stroke-width="18"
                  stroke-linecap="round"
                  [attr.stroke-dasharray]="314.15"
                  [attr.stroke-dashoffset]="314.15 - (314.15 * budgetPercentage) / 100"
                  transform="rotate(-90 60 60)"
                  style="transition: stroke-dashoffset 0.8s ease"
                />
              </svg>
              <div class="donut-center">
                <div class="donut-pct">{{ budgetPercentage }}%</div>
                <div class="donut-lbl">Used</div>
              </div>
            </div>

            <div class="budget-details">
              <div class="bd-row">
                <div class="bd-dot dot-budget"></div>
                <div class="bd-info">
                  <div class="bd-label">Total Budget</div>
                  <div class="bd-value">{{ formatCurrency(totalBudget) }}</div>
                </div>
              </div>
              <div class="bd-row">
                <div class="bd-dot dot-spent"></div>
                <div class="bd-info">
                  <div class="bd-label">Spent</div>
                  <div class="bd-value spent">{{ formatCurrency(budgetSpent) }}</div>
                </div>
              </div>
              <div class="bd-row">
                <div class="bd-dot dot-rem"></div>
                <div class="bd-info">
                  <div class="bd-label">Remaining</div>
                  <div class="bd-value rem">{{ formatCurrency(totalBudget - budgetSpent) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- Project table -->
      <div class="chart-card table-card">
        <div class="chart-card-header">
          <h2>Project Performance</h2>
        </div>
        <div class="table-wrap">
          <table class="perf-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Budget</th>
                <th>Utilized</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of projects">
                <td class="proj-cell">
                  <div class="proj-name">{{ p.name }}</div>
                  <div class="proj-loc">{{ p.location }}</div>
                </td>
                <td><span class="badge" [ngClass]="'status-' + p.status">{{ p.status | titlecase }}</span></td>
                <td>
                  <div class="table-progress">
                    <div class="tp-bar"><div class="tp-fill" [style.width.%]="p.progress"></div></div>
                    <span>{{ p.progress }}%</span>
                  </div>
                </td>
                <td class="money">{{ formatCurrency(p.budget) }}</td>
                <td class="money">{{ formatCurrency(p.budgetUsed) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .analytics-page { padding: 0; }

    /* KPI Row */
    .kpi-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--spacing-lg);
      margin-bottom: var(--spacing-xl);

      @media (max-width: 1100px) { grid-template-columns: repeat(2, 1fr); }
      @media (max-width: 600px)  { grid-template-columns: 1fr; }
    }

    .kpi-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      padding: var(--spacing-xl);
      display: flex;
      align-items: flex-start;
      gap: var(--spacing-lg);
      box-shadow: var(--shadow-xs);
      transition: box-shadow var(--transition-fast);

      &:hover { box-shadow: var(--shadow-md); }
    }

    .kpi-icon {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-lg);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      svg { width: 22px; height: 22px; }

      &.icon-blue   { background: #DBEAFE; color: #1D4ED8; }
      &.icon-orange { background: var(--primary-light); color: var(--primary); }
      &.icon-green  { background: var(--success-light); color: var(--success); }
      &.icon-violet { background: #EDE9FE; color: #7C3AED; }
    }

    .kpi-body { flex: 1; min-width: 0; }

    .kpi-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-tertiary);
      margin-bottom: 6px;
    }

    .kpi-value {
      font-size: 26px;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.5px;
      line-height: 1;
      margin-bottom: 4px;
    }

    .kpi-sub { font-size: 12px; color: var(--text-tertiary); }

    /* Charts Row */
    .charts-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--spacing-xl);
      margin-bottom: var(--spacing-xl);

      @media (max-width: 900px) { grid-template-columns: 1fr; }
    }

    .chart-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-xs);
      overflow: hidden;
    }

    .chart-card-header {
      padding: var(--spacing-xl) var(--spacing-xl) var(--spacing-lg);
      border-bottom: 1px solid var(--border);

      h2 { margin: 0; font-size: 15px; font-weight: 700; }
    }

    .chart-body {
      padding: var(--spacing-xl);
    }

    /* Bar chart */
    .bar-chart {
      display: flex;
      gap: var(--spacing-xl);
      align-items: flex-end;
      height: 240px;
    }

    .bar-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--spacing-sm);
      height: 100%;
      justify-content: flex-end;
    }

    .bar-value-label {
      font-size: 16px;
      font-weight: 800;
      color: var(--text-primary);
    }

    .bar-track {
      width: 100%;
      height: 180px;
      background: var(--bg-surface-2);
      border-radius: var(--radius-md) var(--radius-md) 0 0;
      position: relative;
      overflow: hidden;
      border: 1px solid var(--border);
      display: flex;
      align-items: flex-end;
    }

    .bar-fill-v {
      width: 100%;
      border-radius: var(--radius-md) var(--radius-md) 0 0;
      min-height: 8px;
      transition: height 0.8s cubic-bezier(0.4,0,0.2,1);

      &.bar-Planning  { background: #3B82F6; }
      &.bar-Active    { background: var(--success); }
      &.bar-Delayed   { background: var(--danger); }
      &.bar-Completed { background: var(--primary); }
    }

    .bar-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-secondary);
      text-align: center;
    }

    /* Budget donut */
    .budget-chart {
      display: flex;
      align-items: center;
      gap: var(--spacing-2xl);

      @media (max-width: 600px) { flex-direction: column; }
    }

    .donut-wrap {
      position: relative;
      width: 160px;
      height: 160px;
      flex-shrink: 0;
    }

    .donut-svg { width: 100%; height: 100%; }

    .donut-center {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
    }

    .donut-pct {
      font-size: 26px;
      font-weight: 800;
      color: var(--text-primary);
      line-height: 1;
      letter-spacing: -0.5px;
    }

    .donut-lbl { font-size: 12px; color: var(--text-tertiary); font-weight: 600; margin-top: 2px; }

    .budget-details {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
    }

    .bd-row {
      display: flex;
      align-items: flex-start;
      gap: var(--spacing-md);
      padding: var(--spacing-md);
      background: var(--bg-surface-2);
      border-radius: var(--radius-md);
    }

    .bd-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
      margin-top: 4px;

      &.dot-budget { background: var(--border); border: 2px solid var(--text-tertiary); }
      &.dot-spent  { background: var(--primary); }
      &.dot-rem    { background: var(--success); }
    }

    .bd-label { font-size: 12px; color: var(--text-secondary); font-weight: 500; }
    .bd-value {
      font-size: 14px;
      font-weight: 700;
      color: var(--text-primary);

      &.spent { color: var(--primary); }
      &.rem   { color: var(--success); }
    }

    /* Table */
    .table-card { margin-top: 0; }

    .table-wrap { overflow-x: auto; }

    .perf-table {
      width: 100%;
      border-collapse: collapse;

      th, td {
        padding: var(--spacing-md) var(--spacing-xl);
        text-align: left;
        border-bottom: 1px solid var(--border-light);
      }

      th {
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: var(--text-tertiary);
        background: var(--bg-surface-2);
        white-space: nowrap;
      }

      tbody tr {
        transition: background var(--transition-fast);
        &:hover { background: var(--bg-surface-2); }
        &:last-child td { border-bottom: none; }
      }
    }

    .proj-name { font-size: 14px; font-weight: 600; color: var(--text-primary); }
    .proj-loc  { font-size: 12px; color: var(--text-tertiary); margin-top: 2px; }

    .table-progress {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      min-width: 120px;
    }

    .tp-bar {
      flex: 1;
      height: 6px;
      background: var(--bg-surface-2);
      border-radius: var(--radius-full);
      overflow: hidden;
      border: 1px solid var(--border);
    }

    .tp-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--primary), var(--primary-hover));
      border-radius: var(--radius-full);
    }

    .table-progress span {
      font-size: 12px;
      font-weight: 700;
      color: var(--text-secondary);
      min-width: 34px;
    }

    .money { font-size: 14px; font-weight: 700; color: var(--text-primary); white-space: nowrap; }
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
      const label = status.charAt(0).toUpperCase() + status.slice(1);
      return {
        key: status,
        label,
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
