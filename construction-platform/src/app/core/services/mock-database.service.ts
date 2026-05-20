import { Injectable } from '@angular/core';
import { User } from '../models/user.model';
import { Project } from '../models/project.model';
import { Task } from '../models/task.model';
import { Resource } from '../models/resource.model';
import { Notification, ActivityFeedItem } from '../models/notification.model';

@Injectable({
  providedIn: 'root'
})
export class MockDatabaseService {
  private readonly STORAGE_KEYS = {
    PROJECTS: 'construction_projects',
    TASKS: 'construction_tasks',
    RESOURCES: 'construction_resources',
    NOTIFICATIONS: 'construction_notifications',
    ACTIVITY_FEED: 'construction_activity_feed'
  };

  users: User[] = [
    { id: 1, email: 'admin@site.com', password: '1234', role: 'admin', name: 'Admin User', avatar: 'https://i.pravatar.cc/150?img=1' },
    { id: 2, email: 'pm@site.com', password: '1234', role: 'project_manager', name: 'Project Manager', avatar: 'https://i.pravatar.cc/150?img=2' },
    { id: 3, email: 'engineer@site.com', password: '1234', role: 'engineer', name: 'Engineer Smith', avatar: 'https://i.pravatar.cc/150?img=3' }
  ];

  private projects: Project[] = [];
  private tasks: Task[] = [];
  private resources: Resource[] = [];
  private notifications: Notification[] = [];
  private activityFeed: ActivityFeedItem[] = [];

  constructor() {
    this.initializeData();
  }

  private initializeData(): void {
    this.loadFromLocalStorage();
    if (this.projects.length === 0) {
      this.seedData();
      this.saveToLocalStorage();
    }
  }

  private seedData(): void {
    // Seed Projects
    this.projects = [
      {
        id: 1,
        name: 'Downtown Office Complex',
        location: 'New York, NY',
        status: 'active',
        progress: 65,
        budget: 5000000,
        budgetUsed: 3250000,
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-12-30'),
        managerId: 2,
        managerName: 'Project Manager',
        tasks: [],
        description: '15-story office building with modern amenities',
        imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400'
      },
      {
        id: 2,
        name: 'Highway Bridge Construction',
        location: 'Los Angeles, CA',
        status: 'active',
        progress: 42,
        budget: 8000000,
        budgetUsed: 3360000,
        startDate: new Date('2024-03-01'),
        endDate: new Date('2025-06-30'),
        managerId: 2,
        managerName: 'Project Manager',
        tasks: [],
        description: 'Major bridge connecting two highways',
        imageUrl: 'https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?w=400'
      },
      {
        id: 3,
        name: 'Residential Complex',
        location: 'Miami, FL',
        status: 'planning',
        progress: 15,
        budget: 3500000,
        budgetUsed: 525000,
        startDate: new Date('2024-05-01'),
        endDate: new Date('2025-03-30'),
        managerId: 2,
        managerName: 'Project Manager',
        tasks: [],
        description: '50-unit residential building',
        imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400'
      },
      {
        id: 4,
        name: 'Shopping Mall Renovation',
        location: 'Chicago, IL',
        status: 'delayed',
        progress: 55,
        budget: 2500000,
        budgetUsed: 1875000,
        startDate: new Date('2023-11-01'),
        endDate: new Date('2024-08-30'),
        managerId: 2,
        managerName: 'Project Manager',
        tasks: [],
        description: 'Complete renovation of existing mall',
        imageUrl: 'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?w=400'
      },
      {
        id: 5,
        name: 'Metro Station Extension',
        location: 'Boston, MA',
        status: 'completed',
        progress: 100,
        budget: 6000000,
        budgetUsed: 5850000,
        startDate: new Date('2023-06-01'),
        endDate: new Date('2024-04-30'),
        managerId: 2,
        managerName: 'Project Manager',
        tasks: [],
        description: 'Extension of existing metro line',
        imageUrl: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=400'
      }
    ];

    // Seed Tasks
    this.tasks = [
      { id: 1, projectId: 1, title: 'Foundation Work', description: 'Complete foundation excavation and pouring', status: 'done', priority: 'high', assignedTo: 3, assignedToName: 'Engineer Smith', dueDate: new Date('2024-02-28'), progress: 100, createdAt: new Date('2024-01-15') },
      { id: 2, projectId: 1, title: 'Steel Framework', description: 'Install steel beams and columns', status: 'in_progress', priority: 'high', assignedTo: 3, assignedToName: 'Engineer Smith', dueDate: new Date('2024-06-30'), progress: 75, createdAt: new Date('2024-02-01') },
      { id: 3, projectId: 1, title: 'Electrical Wiring', description: 'Install electrical infrastructure', status: 'in_progress', priority: 'medium', assignedTo: 3, assignedToName: 'Engineer Smith', dueDate: new Date('2024-08-15'), progress: 45, createdAt: new Date('2024-03-01') },
      { id: 4, projectId: 1, title: 'HVAC Installation', description: 'Install heating and cooling systems', status: 'todo', priority: 'medium', assignedTo: 3, assignedToName: 'Engineer Smith', dueDate: new Date('2024-09-30'), progress: 0, createdAt: new Date('2024-03-15') },
      { id: 5, projectId: 1, title: 'Interior Finishing', description: 'Paint and flooring work', status: 'todo', priority: 'low', assignedTo: 3, assignedToName: 'Engineer Smith', dueDate: new Date('2024-11-30'), progress: 0, createdAt: new Date('2024-04-01') },

      { id: 6, projectId: 2, title: 'Site Preparation', description: 'Clear site and prepare ground', status: 'done', priority: 'high', assignedTo: 3, assignedToName: 'Engineer Smith', dueDate: new Date('2024-04-15'), progress: 100, createdAt: new Date('2024-03-01') },
      { id: 7, projectId: 2, title: 'Piling Work', description: 'Install foundation piles', status: 'in_progress', priority: 'high', assignedTo: 3, assignedToName: 'Engineer Smith', dueDate: new Date('2024-07-31'), progress: 60, createdAt: new Date('2024-04-01') },
      { id: 8, projectId: 2, title: 'Bridge Deck Construction', description: 'Pour and cure bridge deck', status: 'review', priority: 'high', assignedTo: 3, assignedToName: 'Engineer Smith', dueDate: new Date('2024-10-31'), progress: 85, createdAt: new Date('2024-05-01') },

      { id: 9, projectId: 3, title: 'Permits and Approvals', description: 'Obtain all necessary permits', status: 'in_progress', priority: 'high', assignedTo: 2, assignedToName: 'Project Manager', dueDate: new Date('2024-06-15'), progress: 70, createdAt: new Date('2024-05-01') },
      { id: 10, projectId: 3, title: 'Architectural Design', description: 'Finalize building designs', status: 'todo', priority: 'high', assignedTo: 2, assignedToName: 'Project Manager', dueDate: new Date('2024-07-30'), progress: 0, createdAt: new Date('2024-05-15') },

      { id: 11, projectId: 4, title: 'Demolition Phase', description: 'Remove old fixtures and structures', status: 'done', priority: 'high', assignedTo: 3, assignedToName: 'Engineer Smith', dueDate: new Date('2024-01-31'), progress: 100, createdAt: new Date('2023-11-01') },
      { id: 12, projectId: 4, title: 'Structural Repairs', description: 'Fix structural issues found', status: 'in_progress', priority: 'high', assignedTo: 3, assignedToName: 'Engineer Smith', dueDate: new Date('2024-06-30'), progress: 65, createdAt: new Date('2024-01-15') },
    ];

    // Seed Resources
    this.resources = [
      { id: 1, name: 'John Doe', type: 'worker', availability: 'busy', assignedProjectId: 1, assignedProjectName: 'Downtown Office Complex', specifications: 'Senior Construction Worker' },
      { id: 2, name: 'Jane Smith', type: 'worker', availability: 'busy', assignedProjectId: 2, assignedProjectName: 'Highway Bridge Construction', specifications: 'Foreman' },
      { id: 3, name: 'Mike Johnson', type: 'worker', availability: 'available', assignedProjectId: null, specifications: 'Electrician' },
      { id: 4, name: 'Sarah Williams', type: 'worker', availability: 'busy', assignedProjectId: 1, assignedProjectName: 'Downtown Office Complex', specifications: 'Plumber' },
      { id: 5, name: 'Excavator CAT-320', type: 'machine', availability: 'busy', assignedProjectId: 3, assignedProjectName: 'Residential Complex', specifications: '20-ton excavator', lastMaintenance: new Date('2024-04-01') },
      { id: 6, name: 'Crane Liebherr LTM', type: 'machine', availability: 'busy', assignedProjectId: 1, assignedProjectName: 'Downtown Office Complex', specifications: '500-ton mobile crane', lastMaintenance: new Date('2024-03-15') },
      { id: 7, name: 'Concrete Mixer Volvo', type: 'machine', availability: 'maintenance', assignedProjectId: null, specifications: '10 cubic meter capacity', lastMaintenance: new Date('2024-05-10') },
      { id: 8, name: 'Dump Truck #1', type: 'vehicle', availability: 'busy', assignedProjectId: 2, assignedProjectName: 'Highway Bridge Construction', specifications: '20-ton capacity' },
      { id: 9, name: 'Dump Truck #2', type: 'vehicle', availability: 'available', assignedProjectId: null, specifications: '20-ton capacity' },
      { id: 10, name: 'Flatbed Truck', type: 'vehicle', availability: 'busy', assignedProjectId: 1, assignedProjectName: 'Downtown Office Complex', specifications: 'Material transport' },
    ];

    // Seed Notifications
    this.notifications = [
      { id: 1, message: 'Steel Framework task is behind schedule', type: 'warning', timestamp: new Date(), read: false, projectId: 1, taskId: 2 },
      { id: 2, message: 'Downtown Office Complex reached 65% completion', type: 'success', timestamp: new Date(), read: false, projectId: 1 },
      { id: 3, message: 'Concrete Mixer requires maintenance', type: 'error', timestamp: new Date(), read: false },
      { id: 4, message: 'New resource assigned to Highway Bridge project', type: 'info', timestamp: new Date(), read: true, projectId: 2 },
    ];

    // Seed Activity Feed
    this.activityFeed = [
      { id: 1, message: 'Steel Framework updated in Downtown Office Complex', timestamp: new Date(Date.now() - 5 * 60000), icon: 'construction', projectId: 1 },
      { id: 2, message: 'Resource assigned: Crane Liebherr LTM', timestamp: new Date(Date.now() - 15 * 60000), icon: 'engineering', projectId: 1 },
      { id: 3, message: 'Milestone reached: Foundation Complete', timestamp: new Date(Date.now() - 30 * 60000), icon: 'flag', projectId: 1 },
      { id: 4, message: 'Bridge Deck Construction moved to review', timestamp: new Date(Date.now() - 45 * 60000), icon: 'task_alt', projectId: 2 },
      { id: 5, message: 'Budget updated for Residential Complex', timestamp: new Date(Date.now() - 60 * 60000), icon: 'attach_money', projectId: 3 },
    ];
  }

  private loadFromLocalStorage(): void {
    const projectsData = localStorage.getItem(this.STORAGE_KEYS.PROJECTS);
    const tasksData = localStorage.getItem(this.STORAGE_KEYS.TASKS);
    const resourcesData = localStorage.getItem(this.STORAGE_KEYS.RESOURCES);
    const notificationsData = localStorage.getItem(this.STORAGE_KEYS.NOTIFICATIONS);
    const activityFeedData = localStorage.getItem(this.STORAGE_KEYS.ACTIVITY_FEED);

    if (projectsData) this.projects = JSON.parse(projectsData);
    if (tasksData) this.tasks = JSON.parse(tasksData);
    if (resourcesData) this.resources = JSON.parse(resourcesData);
    if (notificationsData) this.notifications = JSON.parse(notificationsData);
    if (activityFeedData) this.activityFeed = JSON.parse(activityFeedData);
  }

  saveToLocalStorage(): void {
    localStorage.setItem(this.STORAGE_KEYS.PROJECTS, JSON.stringify(this.projects));
    localStorage.setItem(this.STORAGE_KEYS.TASKS, JSON.stringify(this.tasks));
    localStorage.setItem(this.STORAGE_KEYS.RESOURCES, JSON.stringify(this.resources));
    localStorage.setItem(this.STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(this.notifications));
    localStorage.setItem(this.STORAGE_KEYS.ACTIVITY_FEED, JSON.stringify(this.activityFeed));
  }

  // Projects
  getProjects(): Project[] {
    return this.projects;
  }

  getProject(id: number): Project | undefined {
    return this.projects.find(p => p.id === id);
  }

  addProject(project: Project): void {
    this.projects.push(project);
    this.saveToLocalStorage();
  }

  updateProject(project: Project): void {
    const index = this.projects.findIndex(p => p.id === project.id);
    if (index !== -1) {
      this.projects[index] = project;
      this.saveToLocalStorage();
    }
  }

  deleteProject(id: number): void {
    this.projects = this.projects.filter(p => p.id !== id);
    this.tasks = this.tasks.filter(t => t.projectId !== id);
    this.saveToLocalStorage();
  }

  // Tasks
  getTasks(): Task[] {
    return this.tasks;
  }

  getTasksByProject(projectId: number): Task[] {
    return this.tasks.filter(t => t.projectId === projectId);
  }

  getTask(id: number): Task | undefined {
    return this.tasks.find(t => t.id === id);
  }

  addTask(task: Task): void {
    this.tasks.push(task);
    this.saveToLocalStorage();
  }

  updateTask(task: Task): void {
    const index = this.tasks.findIndex(t => t.id === task.id);
    if (index !== -1) {
      this.tasks[index] = task;
      this.saveToLocalStorage();
    }
  }

  deleteTask(id: number): void {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.saveToLocalStorage();
  }

  // Resources
  getResources(): Resource[] {
    return this.resources;
  }

  getResource(id: number): Resource | undefined {
    return this.resources.find(r => r.id === id);
  }

  addResource(resource: Resource): void {
    this.resources.push(resource);
    this.saveToLocalStorage();
  }

  updateResource(resource: Resource): void {
    const index = this.resources.findIndex(r => r.id === resource.id);
    if (index !== -1) {
      this.resources[index] = resource;
      this.saveToLocalStorage();
    }
  }

  deleteResource(id: number): void {
    this.resources = this.resources.filter(r => r.id !== id);
    this.saveToLocalStorage();
  }

  // Notifications
  getNotifications(): Notification[] {
    return this.notifications;
  }

  addNotification(notification: Notification): void {
    this.notifications.unshift(notification);
    this.saveToLocalStorage();
  }

  markNotificationRead(id: number): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      this.saveToLocalStorage();
    }
  }

  markAllNotificationsRead(): void {
    this.notifications.forEach(n => n.read = true);
    this.saveToLocalStorage();
  }

  // Activity Feed
  getActivityFeed(): ActivityFeedItem[] {
    return this.activityFeed;
  }

  addActivityFeedItem(item: ActivityFeedItem): void {
    this.activityFeed.unshift(item);
    if (this.activityFeed.length > 50) {
      this.activityFeed = this.activityFeed.slice(0, 50);
    }
    this.saveToLocalStorage();
  }
}
