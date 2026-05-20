import { Injectable, OnDestroy } from '@angular/core';
import { Subject, interval, Subscription } from 'rxjs';
import { MockDatabaseService } from './mock-database.service';
import { ActivityFeedItem, Notification } from '../models/notification.model';

@Injectable({
  providedIn: 'root'
})
export class RealtimeSimulationService implements OnDestroy {
  private updateInterval$?: Subscription;
  private activityFeedUpdate = new Subject<ActivityFeedItem>();
  private notificationUpdate = new Subject<Notification>();

  public activityFeedUpdate$ = this.activityFeedUpdate.asObservable();
  public notificationUpdate$ = this.notificationUpdate.asObservable();

  private activityMessages = [
    { msg: 'Task status updated', icon: 'task_alt' },
    { msg: 'Resource assigned', icon: 'engineering' },
    { msg: 'Budget updated', icon: 'attach_money' },
    { msg: 'Milestone reached', icon: 'flag' },
    { msg: 'New task created', icon: 'add_task' },
    { msg: 'Team member joined', icon: 'person_add' },
    { msg: 'Document uploaded', icon: 'upload_file' },
    { msg: 'Progress updated', icon: 'trending_up' },
  ];

  private nextId = 1000;

  constructor(private mockDb: MockDatabaseService) {}

  startSimulation(): void {
    // Update every 10 seconds
    this.updateInterval$ = interval(10000).subscribe(() => {
      this.simulateUpdate();
    });
  }

  stopSimulation(): void {
    this.updateInterval$?.unsubscribe();
  }

  private simulateUpdate(): void {
    // Randomly update task progress
    const tasks = this.mockDb.getTasks();
    const activeTasks = tasks.filter(t => t.status === 'in_progress' || t.status === 'review');

    if (activeTasks.length > 0 && Math.random() > 0.5) {
      const task = activeTasks[Math.floor(Math.random() * activeTasks.length)];
      if (task.progress < 100) {
        task.progress = Math.min(100, task.progress + Math.floor(Math.random() * 5));
        this.mockDb.updateTask(task);

        // Add activity feed item
        const project = this.mockDb.getProject(task.projectId);
        if (project) {
          const activity: ActivityFeedItem = {
            id: this.nextId++,
            message: `"${task.title}" progress updated to ${task.progress}% in ${project.name}`,
            timestamp: new Date(),
            icon: 'trending_up',
            projectId: project.id
          };
          this.mockDb.addActivityFeedItem(activity);
          this.activityFeedUpdate.next(activity);
        }
      }
    }

    // Randomly update project progress
    const projects = this.mockDb.getProjects();
    const activeProjects = projects.filter(p => p.status === 'active');

    if (activeProjects.length > 0 && Math.random() > 0.7) {
      const project = activeProjects[Math.floor(Math.random() * activeProjects.length)];
      if (project.progress < 100) {
        project.progress = Math.min(100, project.progress + 1);
        this.mockDb.updateProject(project);
      }
    }

    // Randomly add activity feed item
    if (Math.random() > 0.6) {
      const projects = this.mockDb.getProjects();
      if (projects.length > 0) {
        const project = projects[Math.floor(Math.random() * projects.length)];
        const activityTemplate = this.activityMessages[Math.floor(Math.random() * this.activityMessages.length)];

        const activity: ActivityFeedItem = {
          id: this.nextId++,
          message: `${activityTemplate.msg} in ${project.name}`,
          timestamp: new Date(),
          icon: activityTemplate.icon,
          projectId: project.id
        };
        this.mockDb.addActivityFeedItem(activity);
        this.activityFeedUpdate.next(activity);
      }
    }

    // Randomly add notification (less frequently)
    if (Math.random() > 0.85) {
      const notificationTypes: Array<'info' | 'success' | 'warning'> = ['info', 'success', 'warning'];
      const type = notificationTypes[Math.floor(Math.random() * notificationTypes.length)];

      const messages: Record<'info' | 'success' | 'warning', string> = {
        info: 'New update available for review',
        success: 'Milestone completed successfully',
        warning: 'Task approaching deadline'
      };

      const notification: Notification = {
        id: this.nextId++,
        message: messages[type],
        type: type,
        timestamp: new Date(),
        read: false
      };

      this.mockDb.addNotification(notification);
      this.notificationUpdate.next(notification);
    }
  }

  ngOnDestroy(): void {
    this.stopSimulation();
  }
}
