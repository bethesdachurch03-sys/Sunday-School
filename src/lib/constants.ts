export const SUNDAY_SCHOOL_CLASSES = ['Beginner', 'Primary', 'Juniors', 'Senior'] as const;
export type SundaySchoolClass = typeof SUNDAY_SCHOOL_CLASSES[number];

export const SCHOOL_CLASSES = [
  'LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', 'Intermediate 1st year'
] as const;

export const CLASS_TO_SUNDAY_SCHOOL: Record<string, SundaySchoolClass> = {
  'LKG': 'Beginner',
  'UKG': 'Beginner',
  '1st': 'Beginner',
  '2nd': 'Primary',
  '3rd': 'Primary',
  '4th': 'Primary',
  '5th': 'Juniors',
  '6th': 'Juniors',
  '7th': 'Juniors',
  '8th': 'Senior',
  '9th': 'Senior',
  '10th': 'Senior',
  'Intermediate 1st year': 'Senior',
};

// Dynamic term dates based on year
export const getTermDates = (year: number) => ({
  1: { start: new Date(`${year}-01-01`), end: new Date(`${year}-04-26`) },
  2: { start: new Date(`${year}-04-27`), end: new Date(`${year}-08-02`) },
  3: { start: new Date(`${year}-08-03`), end: new Date(`${year}-11-29`) },
});

export const getTermExamDates = (year: number) => ({
  1: new Date(`${year}-04-26`),
  2: new Date(`${year}-08-02`),
  3: new Date(`${year}-11-29`),
});

// Current year term dates (for convenience)
export const CURRENT_YEAR = new Date().getFullYear();
export const TERM_DATES = getTermDates(CURRENT_YEAR);
export const TERM_EXAM_DATES = getTermExamDates(CURRENT_YEAR);

// Scoring weights
export const SCORE_WEIGHTS = {
  attendance: 20, // out of 20
  activities: 20, // out of 20
  exams: 60, // out of 60
};

export const MAX_TERM_SCORE = SCORE_WEIGHTS.attendance + SCORE_WEIGHTS.activities + SCORE_WEIGHTS.exams; // 100
export const MAX_TOTAL_SCORE = MAX_TERM_SCORE * 3; // 300

// Grading system
export const getGrade = (percentage: number): { grade: string; label: string } => {
  if (percentage >= 90) return { grade: 'A', label: 'Excellent' };
  if (percentage >= 75) return { grade: 'B', label: 'Good' };
  if (percentage >= 50) return { grade: 'C', label: 'Average' };
  if (percentage >= 35) return { grade: 'D', label: 'Needs Improvement' };
  return { grade: 'E', label: 'Poor' };
};

export const getTermFromDate = (date: Date): number => {
  const year = date.getFullYear();
  const termDates = getTermDates(year);
  
  // Check which term the date falls into
  if (date <= termDates[1].end) return 1;
  if (date <= termDates[2].end) return 2;
  return 3;
};

// Get all Sundays between two dates
export const getSundaysBetween = (startDate: Date, endDate: Date): Date[] => {
  const sundays: Date[] = [];
  const current = new Date(startDate);
  
  // Find the first Sunday
  while (current.getDay() !== 0) {
    current.setDate(current.getDate() + 1);
  }
  
  while (current <= endDate) {
    sundays.push(new Date(current));
    current.setDate(current.getDate() + 7);
  }
  
  return sundays;
};
