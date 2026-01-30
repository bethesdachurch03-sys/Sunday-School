import { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useStudents } from '@/hooks/useStudents';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileSpreadsheet, Printer } from 'lucide-react';
import { SUNDAY_SCHOOL_CLASSES, SundaySchoolClass, getGrade } from '@/lib/constants';
import { generateClassReports } from '@/lib/reportUtils';
import { exportToExcel } from '@/lib/excelExport';
import { StudentReport } from '@/lib/types';
import ReportCard from '@/components/ReportCard';
import { cn } from '@/lib/utils';

export default function ReportsPage() {
  const { isSuperAdmin, assignedClasses } = useAuth();
  const [selectedClass, setSelectedClass] = useState<SundaySchoolClass>(
    isSuperAdmin ? 'Beginner' : assignedClasses[0]
  );
  const [selectedStudent, setSelectedStudent] = useState<StudentReport | null>(null);

  const { studentsWithScores, isLoading } = useStudents(selectedClass);
  
  const reports = useMemo(() => {
    return generateClassReports(studentsWithScores);
  }, [studentsWithScores]);

  const accessibleClasses = isSuperAdmin ? SUNDAY_SCHOOL_CLASSES : assignedClasses;

  const handleExport = () => {
    exportToExcel(reports, selectedClass);
  };

  const handlePrint = () => {
    window.print();
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'text-success font-bold';
      case 'B': return 'text-primary font-semibold';
      case 'C': return 'text-warning font-medium';
      case 'D': return 'text-orange-500';
      case 'E': return 'text-destructive';
      default: return '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground">View class summary and individual report cards</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={selectedClass} onValueChange={(v) => {
            setSelectedClass(v as SundaySchoolClass);
            setSelectedStudent(null);
          }}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              {accessibleClasses.map((cls) => (
                <SelectItem key={cls} value={cls}>{cls}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="summary" className="space-y-4">
        <TabsList className="no-print">
          <TabsTrigger value="summary">Class Summary</TabsTrigger>
          <TabsTrigger value="individual">Individual Report Card</TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between no-print">
              <div>
                <CardTitle>{selectedClass} Class Summary</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {reports.length} students
                </p>
              </div>
              {isSuperAdmin && (
                <Button onClick={handleExport}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Export to Excel
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-center py-8 text-muted-foreground">Loading...</p>
              ) : reports.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No students in this class.</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px]">Roll</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>School</TableHead>
                        <TableHead>Parent</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead className="text-center" colSpan={4}>Term 1</TableHead>
                        <TableHead className="text-center" colSpan={4}>Term 2</TableHead>
                        <TableHead className="text-center" colSpan={4}>Term 3</TableHead>
                        <TableHead className="text-center">Total</TableHead>
                        <TableHead className="text-center">%</TableHead>
                        <TableHead className="text-center">Grade</TableHead>
                      </TableRow>
                      <TableRow>
                        <TableHead></TableHead>
                        <TableHead></TableHead>
                        <TableHead></TableHead>
                        <TableHead></TableHead>
                        <TableHead></TableHead>
                        <TableHead className="text-center text-xs">Att</TableHead>
                        <TableHead className="text-center text-xs">Act</TableHead>
                        <TableHead className="text-center text-xs">Exam</TableHead>
                        <TableHead className="text-center text-xs bg-muted">Tot</TableHead>
                        <TableHead className="text-center text-xs">Att</TableHead>
                        <TableHead className="text-center text-xs">Act</TableHead>
                        <TableHead className="text-center text-xs">Exam</TableHead>
                        <TableHead className="text-center text-xs bg-muted">Tot</TableHead>
                        <TableHead className="text-center text-xs">Att</TableHead>
                        <TableHead className="text-center text-xs">Act</TableHead>
                        <TableHead className="text-center text-xs">Exam</TableHead>
                        <TableHead className="text-center text-xs bg-muted">Tot</TableHead>
                        <TableHead></TableHead>
                        <TableHead></TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reports.map((report) => (
                        <TableRow key={report.student.id}>
                          <TableCell className="font-medium">{report.student.roll_number}</TableCell>
                          <TableCell className="whitespace-nowrap">{report.student.full_name}</TableCell>
                          <TableCell>{report.student.school_class}</TableCell>
                          <TableCell className="whitespace-nowrap">{report.student.parent_name}</TableCell>
                          <TableCell>{report.student.phone_number}</TableCell>
                          {/* Term 1 */}
                          <TableCell className="text-center text-sm">{report.term1.attendance.toFixed(1)}</TableCell>
                          <TableCell className="text-center text-sm">{report.term1.activities}</TableCell>
                          <TableCell className="text-center text-sm">{report.term1.exam}</TableCell>
                          <TableCell className="text-center text-sm bg-muted font-medium">{report.term1.total.toFixed(1)}</TableCell>
                          {/* Term 2 */}
                          <TableCell className="text-center text-sm">{report.term2.attendance.toFixed(1)}</TableCell>
                          <TableCell className="text-center text-sm">{report.term2.activities}</TableCell>
                          <TableCell className="text-center text-sm">{report.term2.exam}</TableCell>
                          <TableCell className="text-center text-sm bg-muted font-medium">{report.term2.total.toFixed(1)}</TableCell>
                          {/* Term 3 */}
                          <TableCell className="text-center text-sm">{report.term3.attendance.toFixed(1)}</TableCell>
                          <TableCell className="text-center text-sm">{report.term3.activities}</TableCell>
                          <TableCell className="text-center text-sm">{report.term3.exam}</TableCell>
                          <TableCell className="text-center text-sm bg-muted font-medium">{report.term3.total.toFixed(1)}</TableCell>
                          {/* Totals */}
                          <TableCell className="text-center font-bold">{report.grandTotal.toFixed(1)}</TableCell>
                          <TableCell className="text-center font-medium">{report.percentage.toFixed(1)}%</TableCell>
                          <TableCell className={cn("text-center", getGradeColor(report.grade))}>
                            {report.grade}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="individual">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-1 no-print">
              <CardHeader>
                <CardTitle>Select Student</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <p className="text-muted-foreground">Loading...</p>
                ) : reports.length === 0 ? (
                  <p className="text-muted-foreground">No students in this class.</p>
                ) : (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {reports.map((report) => (
                      <Button
                        key={report.student.id}
                        variant={selectedStudent?.student.id === report.student.id ? 'default' : 'outline'}
                        className="w-full justify-start"
                        onClick={() => setSelectedStudent(report)}
                      >
                        {report.student.roll_number}. {report.student.full_name}
                      </Button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="lg:col-span-2">
              {selectedStudent ? (
                <>
                  <div className="flex justify-end mb-4 no-print">
                    <Button onClick={handlePrint}>
                      <Printer className="h-4 w-4 mr-2" />
                      Print Report Card
                    </Button>
                  </div>
                  <ReportCard report={selectedStudent} />
                </>
              ) : (
                <Card>
                  <CardContent className="py-12">
                    <p className="text-center text-muted-foreground">
                      Select a student from the list to view their report card.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
