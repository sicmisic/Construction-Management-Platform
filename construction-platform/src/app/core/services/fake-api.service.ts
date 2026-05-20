import {Injectable} from '@angular/core';
import {delay, Observable, of} from 'rxjs';
import {MockDatabaseService} from './mock-database.service';
import {Project} from '../models/project.model';
import {Task} from '../models/task.model';
import {Resource} from '../models/resource.model';
import {ActivityFeedItem, Notification} from '../models/notification.model';

@Injectable({
  providedIn: 'root'
})
export class FakeApiService {
  private readonly API_DELAY = 800; // Simulate network delay

  constructor(private mockDb: MockDatabaseService) {}

  // Projects API
  getProjects(): Observable<Project[]> {
    return of(this.mockDb.getProjects()).pipe(delay(this.API_DELAY));
  }

  getProject(id: number): Observable<Project | undefined> {
    return of(this.mockDb.getProject(id)).pipe(delay(this.API_DELAY));
  }

  createProject(project: Project): Observable<Project> {
    this.mockDb.addProject(project);
    return of(project).pipe(delay(this.API_DELAY));
  }

  updateProject(project: Project): Observable<Project> {
    this.mockDb.updateProject(project);
    return of(project).pipe(delay(this.API_DELAY));
  }

  deleteProject(id: number): Observable<boolean> {
    this.mockDb.deleteProject(id);
    return of(true).pipe(delay(this.API_DELAY));
  }

  // Tasks API
  getTasks(): Observable<Task[]> {
    return of(this.mockDb.getTasks()).pipe(delay(this.API_DELAY));
  }

  getTasksByProject(projectId: number): Observable<Task[]> {
    return of(this.mockDb.getTasksByProject(projectId)).pipe(delay(this.API_DELAY));
  }

  getTask(id: number): Observable<Task | undefined> {
    return of(this.mockDb.getTask(id)).pipe(delay(this.API_DELAY));
  }

  createTask(task: Task): Observable<Task> {
    this.mockDb.addTask(task);
    return of(task).pipe(delay(this.API_DELAY));
  }

  updateTask(task: Task): Observable<Task> {
    this.mockDb.updateTask(task);
    return of(task).pipe(delay(this.API_DELAY));
  }

  deleteTask(id: number): Observable<boolean> {
    this.mockDb.deleteTask(id);
    return of(true).pipe(delay(this.API_DELAY));
  }

  // Resources API
  getResources(): Observable<Resource[]> {
    return of(this.mockDb.getResources()).pipe(delay(this.API_DELAY));
  }

  getResource(id: number): Observable<Resource | undefined> {
    return of(this.mockDb.getResource(id)).pipe(delay(this.API_DELAY));
  }

  createResource(resource: Resource): Observable<Resource> {
    this.mockDb.addResource(resource);
    return of(resource).pipe(delay(this.API_DELAY));
  }

  updateResource(resource: Resource): Observable<Resource> {
    this.mockDb.updateResource(resource);
    return of(resource).pipe(delay(this.API_DELAY));
  }

  deleteResource(id: number): Observable<boolean> {
    this.mockDb.deleteResource(id);
    return of(true).pipe(delay(this.API_DELAY));
  }

  // Notifications API
  getNotifications(): Observable<Notification[]> {
    return of(this.mockDb.getNotifications()).pipe(delay(300));
  }

  markNotificationRead(id: number): Observable<boolean> {
    this.mockDb.markNotificationRead(id);
    return of(true).pipe(delay(200));
  }

  markAllNotificationsRead(): Observable<boolean> {
    this.mockDb.markAllNotificationsRead();
    return of(true).pipe(delay(200));
  }

  // Activity Feed API
  getActivityFeed(): Observable<ActivityFeedItem[]> {
    return of(this.mockDb.getActivityFeed()).pipe(delay(300));
  }
}
