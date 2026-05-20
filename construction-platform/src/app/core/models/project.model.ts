import { Task } from './task.model';

export interface Project {
  id: number;
  name: string;
  location: string;
  status: 'planning' | 'active' | 'delayed' | 'completed';
  progress: number;
  budget: number;
  budgetUsed: number;
  startDate: Date;
  endDate: Date;
  managerId: number;
  managerName?: string;
  tasks: Task[];
  description?: string;
  imageUrl?: string;
}
