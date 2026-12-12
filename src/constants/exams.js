// Unified Academic & Multi-Exam Taxonomy (Boards to PG / Masters / Research)
export const ACADEMIC_EXAM_GROUPS = [
  {
    group: 'School & Boards (Class 6–12)',
    exams: ['Boards & Foundation', 'Class 10 Boards', 'Class 12 Boards', 'CBSE / ICSE / State Boards']
  },
  {
    group: 'UG Entrance & Admissions',
    exams: ['JEE Main & Adv', 'NEET UG', 'CUET UG', 'CLAT / Law', 'NDA / Defense']
  },
  {
    group: 'Govt & Civil Services',
    exams: ['UPSC CSE', 'State PCS', 'SSC CGL', 'Banking', 'Railways / Teaching']
  },
  {
    group: 'PG, Masters & Research',
    exams: ['GATE', 'IIT JAM', 'CAT / MBA', 'UGC NET', 'CSIR NET', 'CUET PG', 'M.Tech / M.Sc / MA', 'PhD & Research']
  }
];

export const ALL_EXAMS_FLAT = ACADEMIC_EXAM_GROUPS.flatMap((g) => g.exams);

export const SUBJECT_FILTERS = [
  'All Subjects',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Polity & Governance',
  'History & Culture',
  'Geography',
  'Economy & Finance',
  'Computer Science & AI',
  'English & Aptitude',
  'Management & Commerce',
  'Research Methodology'
];
