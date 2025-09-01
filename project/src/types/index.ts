export interface User {
  id: string;
  email: string;
  role: 'admin' | 'teacher';
  full_name: string;
  assigned_class?: string;
  created_at: string;
}

export interface Pupil {
  id: string;
  full_name: string;
  date_of_birth: string;
  gender: 'Male' | 'Female';
  class_name: string;
  section: 'Nursery' | 'Lower Primary' | 'Upper Primary';
  parent_name: string;
  parent_contact: string;
  address: string;
  created_at: string;
  updated_at: string;
}

export interface Mark {
  id: string;
  pupil_id: string;
  subject: string;
  mark: number;
  max_mark: number;
  term: 'Term 1' | 'Term 2' | 'Term 3';
  year: number;
  assessment_type: 'mid-term' | 'end-term';
  created_at: string;
}

export interface Requirement {
  id: string;
  class_name: string;
  item_name: string;
  quantity_needed: number;
  quantity_available: number;
  unit: string;
  last_updated: string;
  updated_by: string;
}

export interface Conduct {
  id: string;
  pupil_id: string;
  term: 'Term 1' | 'Term 2' | 'Term 3';
  year: number;
  behavior_rating: number; // 1-5 scale
  attendance_percentage: number;
  discipline_incidents: number;
  comments: string;
  created_at: string;
}

export const SCHOOL_CLASSES = {
  'Nursery': ['Baby class', 'Middle class', 'Top class'],
  'Lower Primary': ['P.1', 'P.2', 'P.3'],
  'Upper Primary': ['P.4', 'P.5', 'P.6', 'P.7']
};

export const SUBJECTS = {
  'Nursery': ['English', 'Mathematics', 'Literacy A', 'Literacy B'],
  'Lower Primary': ['English', 'Mathematics', 'Literacy A', 'Literacy B'],
  'Upper Primary': ['English', 'Mathematics', 'Science', 'Social Studies']
};

export const REQUIREMENT_ITEMS = [
  'Ream',
  'Jik',
  'Toilet Papers',
  'Hard Brooms',
  'Hand Brush'
];