import { StudentReport } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import bethesdaLogo from '@/assets/bethesda-logo.png';
import { cn } from '@/lib/utils';

interface ReportCardProps {
  report: StudentReport;
}

export default function ReportCard({ report }: ReportCardProps) {
  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'text-success';
      case 'B': return 'text-primary';
      case 'C': return 'text-warning';
      case 'D': return 'text-orange-500';
      case 'E': return 'text-destructive';
      default: return '';
    }
  };

  return (
    <Card className="bg-card print:shadow-none">
      <CardContent className="p-6 print:p-4">
        {/* Header */}
        <div className="text-center border-b-2 border-primary pb-4 mb-4">
          <div className="flex justify-center mb-2">
            <img src={bethesdaLogo} alt="Bethesda Church" className="h-16 w-auto" />
          </div>
          <h1 className="text-2xl font-bold text-primary">Bethesda Church</h1>
          <p className="text-lg text-muted-foreground">Sunday School - Progress Report 2026</p>
        </div>

        {/* Student Info */}
        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <div>
            <p><span className="font-semibold">Name:</span> {report.student.full_name}</p>
            <p><span className="font-semibold">Roll No:</span> {report.student.roll_number}</p>
            <p><span className="font-semibold">School Class:</span> {report.student.school_class}</p>
          </div>
          <div>
            <p><span className="font-semibold">Sunday School:</span> {report.student.sunday_school_class}</p>
            <p><span className="font-semibold">Parent:</span> {report.student.parent_name}</p>
            <p><span className="font-semibold">Phone:</span> {report.student.phone_number}</p>
          </div>
        </div>

        {/* Scores Table */}
        <div className="mb-6 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-primary text-primary-foreground">
                <th className="border border-border p-2 text-left">Assessment</th>
                <th className="border border-border p-2 text-center">Max</th>
                <th className="border border-border p-2 text-center">Term 1</th>
                <th className="border border-border p-2 text-center">Term 2</th>
                <th className="border border-border p-2 text-center">Term 3</th>
                <th className="border border-border p-2 text-center">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-border p-2">Attendance (20%)</td>
                <td className="border border-border p-2 text-center">20</td>
                <td className="border border-border p-2 text-center">{report.term1.attendance.toFixed(1)}</td>
                <td className="border border-border p-2 text-center">{report.term2.attendance.toFixed(1)}</td>
                <td className="border border-border p-2 text-center">{report.term3.attendance.toFixed(1)}</td>
                <td className="border border-border p-2 text-center font-medium">
                  {(report.term1.attendance + report.term2.attendance + report.term3.attendance).toFixed(1)} / 60
                </td>
              </tr>
              <tr className="bg-muted/50">
                <td className="border border-border p-2">Activities (20%)</td>
                <td className="border border-border p-2 text-center">20</td>
                <td className="border border-border p-2 text-center">{report.term1.activities}</td>
                <td className="border border-border p-2 text-center">{report.term2.activities}</td>
                <td className="border border-border p-2 text-center">{report.term3.activities}</td>
                <td className="border border-border p-2 text-center font-medium">
                  {report.term1.activities + report.term2.activities + report.term3.activities} / 60
                </td>
              </tr>
              <tr>
                <td className="border border-border p-2">Exam (60%)</td>
                <td className="border border-border p-2 text-center">60</td>
                <td className="border border-border p-2 text-center">{report.term1.exam}</td>
                <td className="border border-border p-2 text-center">{report.term2.exam}</td>
                <td className="border border-border p-2 text-center">{report.term3.exam}</td>
                <td className="border border-border p-2 text-center font-medium">
                  {report.term1.exam + report.term2.exam + report.term3.exam} / 180
                </td>
              </tr>
              <tr className="bg-primary/10 font-semibold">
                <td className="border border-border p-2">Term Total</td>
                <td className="border border-border p-2 text-center">100</td>
                <td className="border border-border p-2 text-center">{report.term1.total.toFixed(1)}</td>
                <td className="border border-border p-2 text-center">{report.term2.total.toFixed(1)}</td>
                <td className="border border-border p-2 text-center">{report.term3.total.toFixed(1)}</td>
                <td className="border border-border p-2 text-center">{report.grandTotal.toFixed(1)} / 300</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Result Summary */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">Grand Total</p>
            <p className="text-2xl font-bold">{report.grandTotal.toFixed(1)}</p>
            <p className="text-xs text-muted-foreground">out of 300</p>
          </div>
          <div className="text-center p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">Percentage</p>
            <p className="text-2xl font-bold">{report.percentage.toFixed(1)}%</p>
          </div>
          <div className="text-center p-4 bg-primary/10 rounded-lg">
            <p className="text-sm text-muted-foreground">Grade</p>
            <p className={cn("text-3xl font-bold", getGradeColor(report.grade))}>{report.grade}</p>
            <p className="text-xs text-muted-foreground">{report.gradeLabel}</p>
          </div>
        </div>

        {/* Grading Scale */}
        <div className="border-t pt-4">
          <p className="text-xs font-semibold mb-2">Grading Scale:</p>
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span><span className="font-semibold text-success">A</span> (Excellent): 90%+</span>
            <span><span className="font-semibold text-primary">B</span> (Good): 75-89%</span>
            <span><span className="font-semibold text-warning">C</span> (Average): 50-74%</span>
            <span><span className="font-semibold text-orange-500">D</span> (Needs Improvement): 35-49%</span>
            <span><span className="font-semibold text-destructive">E</span> (Poor): Below 35%</span>
          </div>
        </div>

        {/* Signature Section */}
        <div className="grid grid-cols-2 gap-8 mt-8 pt-4 border-t">
          <div className="text-center">
            <div className="h-12"></div>
            <div className="border-t border-foreground pt-1">
              <p className="text-sm">Teacher's Signature</p>
            </div>
          </div>
          <div className="text-center">
            <div className="h-12"></div>
            <div className="border-t border-foreground pt-1">
              <p className="text-sm">Parent's Signature</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
