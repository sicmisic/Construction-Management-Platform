import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { FakeApiService } from '../../core/services/fake-api.service';
import { Project } from '../../core/models/project.model';
import { Task } from '../../core/models/task.model';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, DragDropModule],
  template: `
    <div class="project-detail" *ngIf="project">
      <!-- Header -->
      <div class="detail-header">
        <a routerLink="/projects" class="back-link">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
          Projects
        </a>
        <div class="header-main">
          <div class="header-title-wrap">
            <h1>{{ project.name }}</h1>
            <span class="badge" [ngClass]="'status-' + project.status">{{ getStatusLabel(project.status) }}</span>
          </div>
          <div class="header-loc">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            {{ project.location }}
          </div>
        </div>
      </div>

      <!-- Overview cards -->
      <div class="overview-grid">
        <div class="ov-card">
          <div class="ov-label">Progress</div>
          <div class="ov-value">{{ project.progress }}%</div>
          <div class="progress-bar ov-bar">
            <div class="progress-fill" [style.width.%]="project.progress"></div>
          </div>
        </div>

        <div class="ov-card">
          <div class="ov-label">Total Budget</div>
          <div class="ov-value">{{ formatCurrency(project.budget) }}</div>
          <div class="ov-sub">{{ formatCurrency(project.budgetUsed) }} used</div>
        </div>

        <div class="ov-card">
          <div class="ov-label">Start Date</div>
          <div class="ov-value ov-date">{{ formatDate(project.startDate) }}</div>
          <div class="ov-sub">→ {{ formatDate(project.endDate) }}</div>
        </div>

        <div class="ov-card">
          <div class="ov-label">Total Tasks</div>
          <div class="ov-value">{{ tasks.length }}</div>
          <div class="ov-sub ov-green">{{ getCompletedTasksCount() }} completed</div>
        </div>
      </div>

      <!-- Kanban -->
      <div class="kanban-section">
        <h2>Task Board</h2>
        <div class="kanban-board">
          <div class="kanban-col" *ngFor="let status of columns" [ngClass]="'col-' + status.key">
            <div class="col-header">
              <div class="col-title-wrap">
                <div class="col-dot" [ngClass]="'dot-' + status.key"></div>
                <h3>{{ status.label }}</h3>
              </div>
              <span class="col-count">{{ status.tasks.length }}</span>
            </div>

            <div
              class="task-drop-zone"
              cdkDropList
              [id]="status.key"
              [cdkDropListData]="status.tasks"
              [cdkDropListConnectedTo]="getColumnIds()"
              (cdkDropListDropped)="onTaskDrop($event)"
            >
              <div *ngIf="status.tasks.length === 0" class="col-empty">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
                Drop tasks here
              </div>

              <div class="task-card" *ngFor="let task of status.tasks" cdkDrag>
                <div class="tc-prio-strip" [ngClass]="'strip-' + task.priority"></div>
                <div class="tc-body">
                  <div class="tc-top">
                    <h4>{{ task.title }}</h4>
                    <span class="prio-tag" [ngClass]="'prio-' + task.priority">{{ task.priority }}</span>
                  </div>
                  <p class="tc-desc">{{ task.description }}</p>
                  <div class="tc-meta">
                    <div class="tc-assignee">
                      <div class="a-dot">{{ task.assignedToName ? task.assignedToName.charAt(0) : '?' }}</div>
                      <span>{{ task.assignedToName }}</span>
                    </div>
                    <div class="tc-date">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                        <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>
                      </svg>
                      {{ formatDate(task.dueDate) }}
                    </div>
                  </div>
                  <div class="tc-progress">
                    <div class="tcp-bar"><div class="tcp-fill" [style.width.%]="task.progress"></div></div>
                    <span>{{ task.progress }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="!project && !loading" class="not-found">
      <div class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <h3>Project not found</h3>
        <p>The project you're looking for doesn't exist.</p>
      </div>
      <div style="text-align:center; margin-top: 24px;">
        <a routerLink="/projects" class="btn-primary">Back to Projects</a>
      </div>
    </div>
  `,
  styles: [`
    .project-detail { padding: 0; }

    /* Header */
    .detail-header { margin-bottom: var(--spacing-2xl); }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: var(--spacing-sm);
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: var(--spacing-lg);
      transition: color var(--transition-fast);

      svg { width: 16px; height: 16px; }
      &:hover { color: var(--primary); }
    }

    .header-main { display: flex; flex-direction: column; gap: 6px; }

    .header-title-wrap {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      flex-wrap: wrap;

      h1 { margin: 0; }
    }

    .header-loc {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 13px;
      color: var(--text-tertiary);

      svg { width: 14px; height: 14px; }
    }

    /* Overview */
    .overview-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--spacing-lg);
      margin-bottom: var(--spacing-2xl);

      @media (max-width: 1000px) { grid-template-columns: repeat(2, 1fr); }
      @media (max-width: 500px)  { grid-template-columns: 1fr; }
    }

    .ov-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      padding: var(--spacing-xl);
      box-shadow: var(--shadow-xs);
    }

    .ov-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-tertiary);
      margin-bottom: 6px;
    }

    .ov-value {
      font-size: 26px;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.5px;
      margin-bottom: var(--spacing-sm);

      &.ov-date { font-size: 16px; letter-spacing: 0; }
    }

    .ov-bar { margin-top: 4px; }

    .ov-sub {
      font-size: 12px;
      color: var(--text-tertiary);

      &.ov-green { color: var(--success); font-weight: 600; }
    }

    /* Kanban */
    .kanban-section h2 {
      font-size: 18px;
      font-weight: 700;
      margin: 0 0 var(--spacing-xl) 0;
    }

    .kanban-board {
      display: grid;
      grid-template-columns: repeat(4, minmax(260px, 1fr));
      gap: var(--spacing-lg);
      overflow-x: auto;
      padding-bottom: var(--spacing-lg);

      @media (max-width: 1200px) { grid-template-columns: repeat(2, minmax(260px, 1fr)); }
      @media (max-width: 700px)  { grid-template-columns: minmax(260px, 1fr); }
    }

    .kanban-col {
      background: var(--bg-surface-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      padding: var(--spacing-md);
      min-width: 260px;
    }

    .col-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--spacing-sm) var(--spacing-md);
      margin-bottom: var(--spacing-md);
    }

    .col-title-wrap {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);

      h3 { margin: 0; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; }
    }

    .col-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;

      &.dot-todo       { background: var(--text-tertiary); }
      &.dot-in_progress{ background: var(--warning); }
      &.dot-review     { background: #7C3AED; }
      &.dot-done       { background: var(--success); }
    }

    .col-count {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      padding: 2px 8px;
      border-radius: var(--radius-full);
      font-size: 11px;
      font-weight: 700;
      color: var(--text-secondary);
    }

    .task-drop-zone {
      min-height: 480px;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-sm);
    }

    .col-empty {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-sm);
      color: var(--text-tertiary);
      font-size: 12px;
      border: 1.5px dashed var(--border);
      border-radius: var(--radius-lg);
      padding: var(--spacing-2xl);
      min-height: 120px;

      svg { width: 20px; height: 20px; opacity: 0.5; }
    }

    .task-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      cursor: grab;
      transition: all var(--transition-fast);
      box-shadow: var(--shadow-xs);

      &:hover {
        box-shadow: var(--shadow-md);
        border-color: var(--text-tertiary);
      }

      &:active { cursor: grabbing; }
    }

    .tc-prio-strip {
      height: 3px;
      &.strip-high   { background: var(--danger); }
      &.strip-medium { background: var(--warning); }
      &.strip-low    { background: var(--success); }
    }

    .tc-body { padding: var(--spacing-md); }

    .tc-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: var(--spacing-sm);
      margin-bottom: var(--spacing-sm);

      h4 { margin: 0; font-size: 13px; font-weight: 700; flex: 1; line-height: 1.4; }
    }

    .prio-tag {
      padding: 2px 6px;
      border-radius: var(--radius-full);
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      flex-shrink: 0;

      &.prio-high   { background: var(--danger-light);  color: var(--danger); }
      &.prio-medium { background: var(--warning-light); color: var(--warning); }
      &.prio-low    { background: var(--success-light); color: var(--success); }
    }

    .tc-desc {
      font-size: 12px;
      color: var(--text-secondary);
      line-height: 1.5;
      margin: 0 0 var(--spacing-md) 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .tc-meta {
      display: flex;
      justify-content: space-between;
      margin-bottom: var(--spacing-sm);
      flex-wrap: wrap;
      gap: 4px;
    }

    .tc-assignee {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      color: var(--text-secondary);
    }

    .a-dot {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--primary);
      color: #fff;
      font-size: 9px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .tc-date {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      color: var(--text-tertiary);

      svg { width: 11px; height: 11px; }
    }

    .tc-progress {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
    }

    .tcp-bar {
      flex: 1;
      height: 4px;
      background: var(--border);
      border-radius: var(--radius-full);
      overflow: hidden;
    }

    .tcp-fill {
      height: 100%;
      background: var(--success);
      border-radius: var(--radius-full);
    }

    .tc-progress span {
      font-size: 10px;
      font-weight: 700;
      color: var(--text-tertiary);
      min-width: 28px;
      text-align: right;
    }

    /* CDK drag-drop */
    .cdk-drag-preview {
      opacity: 0.92;
      box-shadow: var(--shadow-xl);
      border-radius: var(--radius-lg);
    }

    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .task-drop-zone.cdk-drop-list-dragging .task-card:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .cdk-drag-placeholder { opacity: 0.3; }
  `]
})
export class ProjectDetailComponent implements OnInit {
  project?: Project;
  tasks: Task[] = [];
  loading = true;

  columns = [
    { key: 'todo', label: 'To Do', tasks: [] as Task[] },
    { key: 'in_progress', label: 'In Progress', tasks: [] as Task[] },
    { key: 'review', label: 'Review', tasks: [] as Task[] },
    { key: 'done', label: 'Done', tasks: [] as Task[] }
  ];

  constructor(
    private route: ActivatedRoute,
    private fakeApi: FakeApiService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadProject(id);
  }

  loadProject(id: number): void {
    this.fakeApi.getProject(id).subscribe(project => {
      this.project = project;

      if (project) {
        this.fakeApi.getTasksByProject(id).subscribe(tasks => {
          this.tasks = tasks;
          this.organizeTasks();
          this.loading = false;
        });
      } else {
        this.loading = false;
      }
    });
  }

  organizeTasks(): void {
    this.columns.forEach(column => {
      column.tasks = this.tasks.filter(task => task.status === column.key);
    });
  }

  getColumnIds(): string[] {
    return this.columns.map(c => c.key);
  }

  onTaskDrop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      // Update task status
      const task = event.container.data[event.currentIndex];
      task.status = event.container.id as any;
      this.fakeApi.updateTask(task).subscribe();
    }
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

  getCompletedTasksCount(): number {
    return this.tasks.filter(t => t.status === 'done').length;
  }
}
