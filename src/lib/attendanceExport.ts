import { SundaySchoolClass, getSundaysBetween, getTermDates } from './constants';

export interface AttendanceRecord {
  student_id: string;
  attendance_date: string;
  is_present: boolean;
}

export interface StudentBasic {
  id: string;
  roll_number: number;
  full_name: string;
  school_class: string;
}

export function exportAttendanceToExcel(
  students: StudentBasic[],
  attendance: AttendanceRecord[],
  className: SundaySchoolClass,
  term: number,
  year: number
) {
  const termDates = getTermDates(year);
  const sundays = getSundaysBetween(termDates[term as 1 | 2 | 3].start, termDates[term as 1 | 2 | 3].end);
  
  // Create headers with all Sundays
  const headers = [
    'Roll No',
    'Name',
    'School Class',
    ...sundays.map(s => s.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })),
    'Total Present',
    'Total Sundays',
    'Percentage',
  ];

  // Create attendance map for quick lookup
  const attendanceMap = new Map<string, Map<string, boolean>>();
  attendance.forEach(a => {
    if (!attendanceMap.has(a.student_id)) {
      attendanceMap.set(a.student_id, new Map());
    }
    attendanceMap.get(a.student_id)!.set(a.attendance_date, a.is_present);
  });

  const rows = students.map(student => {
    const studentAttendance = attendanceMap.get(student.id) || new Map();
    let presentCount = 0;
    
    const sundayValues = sundays.map(sunday => {
      const dateStr = sunday.toISOString().split('T')[0];
      const isPresent = studentAttendance.get(dateStr);
      if (isPresent === true) {
        presentCount++;
        return 'P';
      } else if (isPresent === false) {
        return 'A';
      }
      return '-'; // Not marked
    });

    const percentage = sundays.length > 0 ? ((presentCount / sundays.length) * 100).toFixed(1) : '0';

    return [
      student.roll_number,
      student.full_name,
      student.school_class,
      ...sundayValues,
      presentCount,
      sundays.length,
      `${percentage}%`,
    ];
  });

  // Escape CSV values
  const escapeCSV = (value: string | number) => {
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escapeCSV).join(','),
    ...rows.map(row => row.map(escapeCSV).join(',')),
  ].join('\n');

  // Create blob and download
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${className}_Attendance_Term${term}_${year}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
