export interface SyllabusItem {
  id: string;
  paper: string;
  block: string;
  topic: string;
  subTopic: string;
}

export interface PomodoroState {
  timeLeft: number; // in seconds
  isActive: boolean;
  mode: 'focus' | 'shortBreak' | 'longBreak' | 'infinite' | 'exam';
  cyclesCompleted: number;
  lastUpdated?: number; // timestamp
}

export interface TimerSettings {
  focusDuration: number; // minutes
  shortBreakDuration: number; // minutes
  longBreakDuration: number; // minutes
}

export type ChatMessage = {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
};

export type StudyMode = 
  | 'prelims_toolkit'
  | 'mains_framework'
  | '25_point_sheet'
  | '1_page_note'
  | 'master_note'
  | 'quiz'
  | 'mind_map';

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low'; // Added priority
  createdAt: number;
}

export type Theme = 'light' | 'cyberpunk';

export interface MindMapNode {
  id: string;
  label: string;
  details: string;
  children?: MindMapNode[];
}