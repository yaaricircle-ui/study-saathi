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

export const TARGET_TRACKS = [
  {
    id: 'boards',
    label: 'School & Boards (Class 6–12)',
    shortLabel: 'Boards (6–12)',
    desc: 'Class 6–12 CBSE, ICSE, State Boards & Foundation',
    keywords: ['board', 'class 6', 'class 7', 'class 8', 'class 9', 'class 10', 'class 11', 'class 12', 'cbse', 'icse', 'foundation', 'school']
  },
  {
    id: 'jee_neet',
    label: 'JEE / NEET & UG Entrance',
    shortLabel: 'JEE & NEET',
    desc: 'JEE Main & Adv, NEET UG, CUET UG, CLAT & Engineering/Medical',
    keywords: ['jee', 'neet', 'cuet ug', 'clat', 'ug entrance', 'medical', 'iit-jee']
  },
  {
    id: 'govt',
    label: 'Govt & Civil Services',
    shortLabel: 'Govt Exams',
    desc: 'UPSC CSE, State PCS, SSC CGL, Banking, Defense & Railways',
    keywords: ['upsc', 'pcs', 'ssc', 'bank', 'ibps', 'sbi', 'defense', 'nda', 'cds', 'railway', 'teaching', 'govt']
  },
  {
    id: 'pg',
    label: 'PG, Masters & Research',
    shortLabel: 'PG & Masters',
    desc: 'GATE, IIT JAM, CAT / MBA, UGC NET, CSIR NET, M.Tech / M.Sc / PhD',
    keywords: ['gate', 'jam', 'cat', 'mba', 'ugc', 'csir', 'cuet pg', 'm.tech', 'm.sc', 'ma', 'mca', 'mcom', 'phd', 'pg', 'master']
  },
  {
    id: 'all',
    label: 'All Exams & Tracks',
    shortLabel: 'All Exams',
    desc: 'Show notes, mentors, test series, and PYQs across every exam',
    keywords: []
  }
];

export function matchesTrack(text, trackId) {
  if (!trackId || trackId === 'all') return true;
  const track = TARGET_TRACKS.find((t) => t.id === trackId);
  if (!track || !track.keywords.length) return true;
  const hay = String(text || '').toLowerCase();
  if (!hay) return true;
  return track.keywords.some((kw) => hay.includes(kw));
}
