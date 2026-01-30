import { StudentReport } from './types';

export function exportToExcel(reports: StudentReport[], className: string) {
  // Create CSV content
  const headers = [
    'Roll No',
    'Name',
    'School Class',
    'Parent Name',
    'Phone Number',
    'Term 1 Attendance',
    'Term 1 Activities',
    'Term 1 Exam',
    'Term 1 Total',
    'Term 2 Attendance',
    'Term 2 Activities',
    'Term 2 Exam',
    'Term 2 Total',
    'Term 3 Attendance',
    'Term 3 Activities',
    'Term 3 Exam',
    'Term 3 Total',
    'Grand Total',
    'Percentage',
    'Grade',
  ];

  const rows = reports.map(report => [
    report.student.roll_number,
    report.student.full_name,
    report.student.school_class,
    report.student.parent_name,
    report.student.phone_number,
    report.term1.attendance.toFixed(2),
    report.term1.activities,
    report.term1.exam,
    report.term1.total.toFixed(2),
    report.term2.attendance.toFixed(2),
    report.term2.activities,
    report.term2.exam,
    report.term2.total.toFixed(2),
    report.term3.attendance.toFixed(2),
    report.term3.activities,
    report.term3.exam,
    report.term3.total.toFixed(2),
    report.grandTotal.toFixed(2),
    `${report.percentage.toFixed(2)}%`,
    `${report.grade} (${report.gradeLabel})`,
  ]);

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
  link.setAttribute('download', `${className}_Class_Report_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
