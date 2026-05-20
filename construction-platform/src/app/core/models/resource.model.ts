export interface Resource {
  id: number;
  name: string;
  type: 'worker' | 'machine' | 'vehicle';
  availability: 'available' | 'busy' | 'maintenance';
  assignedProjectId: number | null;
  assignedProjectName?: string;
  specifications?: string;
  lastMaintenance?: Date;
}
