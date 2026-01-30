import { StudentWithScores, StudentReport, TermScore } from './types';
import { SCORE_WEIGHTS, getGrade, getSundaysBetween, getTermDates } from './constants';

export function calculateAttendanceScore(
  attendance: { attendance_date: string; is_present: boolean }[],
  term: number
): number {
  const year = new Date().getFullYear();
  const termDates = getTermDates(year)[term as keyof ReturnType<typeof getTermDates>];
  if (!termDates) return 0;

  const sundays = getSundaysBetween(termDates.start, termDates.end);
  if (sundays.length === 0) return 0;

  const termAttendance = attendance.filter(a => {
    const date = new Date(a.attendance_date);
    return date >= termDates.start && date <= termDates.end;
  });

  const presentCount = termAttendance.filter(a => a.is_present).length;
  const percentage = presentCount / sundays.length;
  
  return Math.round(percentage * SCORE_WEIGHTS.attendance * 100) / 100;
}

export function calculateTermScore(
  student: StudentWithScores,
  term: number
): TermScore {
  const attendanceScore = calculateAttendanceScore(student.attendance, term);
  
  const activity = student.activities.find(a => a.term === term);
  const activityScore = activity?.score ?? 0;
  
  const exam = student.exams.find(e => e.term === term);
  const examScore = exam?.score ?? 0;

  return {
    attendance: attendanceScore,
    activities: activityScore,
    exam: examScore,
    total: attendanceScore + activityScore + examScore,
  };
}

export function generateStudentReport(student: StudentWithScores): StudentReport {
  const term1 = calculateTermScore(student, 1);
  const term2 = calculateTermScore(student, 2);
  const term3 = calculateTermScore(student, 3);

  const grandTotal = term1.total + term2.total + term3.total;
  const percentage = (grandTotal / 300) * 100;
  const { grade, label: gradeLabel } = getGrade(percentage);

  return {
    student,
    term1,
    term2,
    term3,
    grandTotal,
    percentage: Math.round(percentage * 100) / 100,
    grade,
    gradeLabel,
  };
}

export function generateClassReports(students: StudentWithScores[]): StudentReport[] {
  return students.map(generateStudentReport);
}
