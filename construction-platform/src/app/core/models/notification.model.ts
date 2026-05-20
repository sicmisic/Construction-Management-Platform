export interface Notification {
  id: number;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  read: boolean;
  projectId?: number;
  taskId?: number;
}

export interface ActivityFeedItem {
  id: number;
  message: string;
  timestamp: Date;
  icon: string;
  projectId?: number;
}
