export type TaskStatus = 'Active' | 'Completed' | 'RolledOver' | 'Dropped';
export type UserRole = 'DeptLeader' | 'TeamLeader' | 'PartLeader' | 'Member';
export type ProjectStatus = 'Active' | 'Inactive';
export type ReportFormat = 'pdf' | 'docx' | 'html' | 'markdown';

export interface Task {
  id: string;
  userEmail: string;
  projectId: string;
  mainProject: string;
  subItem: string;
  taskName: string;
  details: string;
  targetDate: string;
  revisedTargetDate: string;
  progress: number;
  lastWeekProgress: number;
  currentWeekActual: string;
  nextWeekPlan: string;
  status: TaskStatus;
  weekKey: string;
  userName: string;
  userTeam: string;
  userPart: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  mainProject: string;
  subItem: string;
  team: string;
  part: string;
  type: string;
  status: ProjectStatus;
}

export interface User {
  email: string;
  name: string;
  role: UserRole;
  team: string;
  part: string;
}

export interface SheetData {
  tasks: Task[];
  projects: Project[];
  users: User[];
  fetchedAt?: string;
}

export interface DateRange {
  from: string; // YYYY-MM-DD
  to: string;   // YYYY-MM-DD
}

export interface KpiData {
  total: number;
  completed: number;
  rolledOver: number;
  notUpdated: number;
  completedRate: number;
}

export interface PartSummary {
  partName: string;
  teamName: string;
  tasks: Task[];
  actualSummary?: string;
  planSummary?: string;
}

export interface ReportData {
  weekLabel: string;
  dateRange: DateRange;
  partSummaries: PartSummary[];
  projectStats: ProjectStat[];
  rolledOverTasks: Task[];
  notUpdatedTasks: Task[];
}

export interface ProjectStat {
  mainProject: string;
  total: number;
  active: number;
  completed: number;
  rolledOver: number;
  dropped: number;
  avgProgress: number;
}

export interface FilterState {
  team: string;
  part: string;
  status: TaskStatus | '';
  weekKey: string;
  dateRange: DateRange | null;
}

// Apps Script API 응답 타입
export interface AppsScriptResponse {
  success: boolean;
  data?: SheetData;
  error?: string;
  availableWeeks?: string[];
}
