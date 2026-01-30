import { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useStudents } from '@/hooks/useStudents';
import { useAttendance } from '@/hooks/useAttendance';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Save, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { format, isSunday, addDays, subDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { SUNDAY_SCHOOL_CLASSES, SundaySchoolClass, getTermFromDate, getTermDates, CURRENT_YEAR } from '@/lib/constants';
import { exportAttendanceToExcel } from '@/lib/attendanceExport';

export default function AttendancePage() {
  const { isSuperAdmin, assignedClasses } = useAuth();
  const [selectedClass, setSelectedClass] = useState<SundaySchoolClass>(
    isSuperAdmin ? 'Beginner' : assignedClasses[0]
  );
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const today = new Date();
    // Find the most recent Sunday
    const dayOfWeek = today.getDay();
    const lastSunday = new Date(today);
    lastSunday.setDate(today.getDate() - dayOfWeek);
    return lastSunday;
  });

  const { students, isLoading: studentsLoading } = useStudents(selectedClass);
  const studentIds = students.map(s => s.id);
  
  // Get term dates for export
  const currentTerm = getTermFromDate(selectedDate);
  const year = selectedDate.getFullYear();
  const termDates = getTermDates(year);

  const { 
    attendance, 
    isLoading: attendanceLoading, 
    bulkMarkAttendance, 
    isSaving 
  } = useAttendance(studentIds, selectedDate, selectedDate);

  // Fetch full term attendance for export
  const { attendance: termAttendance } = useAttendance(
    studentIds, 
    termDates[currentTerm as 1 | 2 | 3].start, 
    termDates[currentTerm as 1 | 2 | 3].end
  );

  const accessibleClasses = isSuperAdmin ? SUNDAY_SCHOOL_CLASSES : assignedClasses;

  // Local state for attendance changes
  const [localAttendance, setLocalAttendance] = useState<Record<string, boolean>>({});

  // Merge server attendance with local changes
  const attendanceState = useMemo(() => {
    const state: Record<string, boolean> = {};
    students.forEach(s => {
      if (localAttendance[s.id] !== undefined) {
        state[s.id] = localAttendance[s.id];
      } else {
        const record = attendance.find(a => a.student_id === s.id);
        state[s.id] = record?.is_present ?? false;
      }
    });
    return state;
  }, [students, attendance, localAttendance]);

  const handleToggleAttendance = (studentId: string) => {
    setLocalAttendance(prev => ({
      ...prev,
      [studentId]: !attendanceState[studentId],
    }));
  };

  const handleMarkAllPresent = () => {
    const newState: Record<string, boolean> = {};
    students.forEach(s => {
      newState[s.id] = true;
    });
    setLocalAttendance(newState);
  };

  const handleMarkAllAbsent = () => {
    const newState: Record<string, boolean> = {};
    students.forEach(s => {
      newState[s.id] = false;
    });
    setLocalAttendance(newState);
  };

  const handleSave = () => {
    const records = students.map(s => ({
      studentId: s.id,
      isPresent: attendanceState[s.id],
    }));
    bulkMarkAttendance({ date: selectedDate, attendanceRecords: records });
    setLocalAttendance({});
  };

  const hasChanges = Object.keys(localAttendance).length > 0;
  const presentCount = Object.values(attendanceState).filter(v => v).length;

  // Navigate to previous/next Sunday
  const goToPreviousSunday = () => {
    const prevSunday = subDays(selectedDate, 7);
    setSelectedDate(prevSunday);
    setLocalAttendance({});
  };

  const goToNextSunday = () => {
    const nextSunday = addDays(selectedDate, 7);
    if (nextSunday <= new Date()) {
      setSelectedDate(nextSunday);
      setLocalAttendance({});
    }
  };

  const canGoNext = addDays(selectedDate, 7) <= new Date();

  // Export attendance to Excel
  const handleExportAttendance = () => {
    exportAttendanceToExcel(
      students.map(s => ({
        id: s.id,
        roll_number: s.roll_number,
        full_name: s.full_name,
        school_class: s.school_class,
      })),
      termAttendance,
      selectedClass,
      currentTerm,
      year
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Attendance</h1>
          <p className="text-muted-foreground">Mark weekly Sunday attendance</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={selectedClass} onValueChange={(v) => {
            setSelectedClass(v as SundaySchoolClass);
            setLocalAttendance({});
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

          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={goToPreviousSunday}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-[200px] justify-start text-left font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(selectedDate, 'PPP')}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => {
                    if (date) {
                      setSelectedDate(date);
                      setLocalAttendance({});
                    }
                  }}
                  disabled={(date) => !isSunday(date) || date > new Date()}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
            
            <Button 
              variant="outline" 
              size="icon" 
              onClick={goToNextSunday}
              disabled={!canGoNext}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <Button variant="outline" onClick={handleExportAttendance}>
            <Download className="h-4 w-4 mr-2" />
            Export Term {currentTerm}
          </Button>
        </div>
      </div>

      {!isSunday(selectedDate) && (
        <div className="bg-warning/10 border border-warning text-warning-foreground p-4 rounded-lg">
          <p className="text-sm">Please select a Sunday to mark attendance. Sunday School classes are held only on Sundays.</p>
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>
              {selectedClass} - {format(selectedDate, 'MMMM d, yyyy')}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Present: {presentCount} / {students.length}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleMarkAllPresent}>
              All Present
            </Button>
            <Button variant="outline" size="sm" onClick={handleMarkAllAbsent}>
              All Absent
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={!hasChanges || isSaving}
              size="sm"
            >
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {studentsLoading || attendanceLoading ? (
            <p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : students.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No students in this class.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[60px]">Roll No</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>School Class</TableHead>
                    <TableHead className="text-center w-[100px]">Present</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => (
                    <TableRow 
                      key={student.id}
                      className={cn(
                        attendanceState[student.id] && 'bg-success/5'
                      )}
                    >
                      <TableCell className="font-medium">{student.roll_number}</TableCell>
                      <TableCell>{student.full_name}</TableCell>
                      <TableCell>{student.school_class}</TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={attendanceState[student.id]}
                          onCheckedChange={() => handleToggleAttendance(student.id)}
                          className="data-[state=checked]:bg-success data-[state=checked]:border-success"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
