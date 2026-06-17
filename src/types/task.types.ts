export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  assignedTo: string; // uid of employee/intern
  assignedToName: string;
  createdBy: string;
  createdByName: string;
  dueDate: string;
  createdAt: string;
  updatedAt?: string;
}
