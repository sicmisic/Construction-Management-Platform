export interface Task {
  id: number;
  projectId: number;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high';
  assignedTo: number;
  assignedToName?: string;
  dueDate: Date;
  progress: number;
  createdAt: Date;
}
