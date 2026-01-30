import { useAuth } from '@/hooks/useAuth';
import { useStudents } from '@/hooks/useStudents';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, ClipboardCheck, Award, Calendar } from 'lucide-react';
import { getTermExamDates, SUNDAY_SCHOOL_CLASSES, CURRENT_YEAR } from '@/lib/constants';

export default function DashboardPage() {
  const { isSuperAdmin, assignedClasses } = useAuth();
  const { students, isLoading } = useStudents();

  const filteredStudents = students.filter(s => 
    isSuperAdmin || assignedClasses.includes(s.sunday_school_class)
  );

  const classStats = SUNDAY_SCHOOL_CLASSES.map(cls => ({
    name: cls,
    count: filteredStudents.filter(s => s.sunday_school_class === cls).length,
    accessible: isSuperAdmin || assignedClasses.includes(cls),
  }));

  const termExamDates = getTermExamDates(CURRENT_YEAR);
  const upcomingExams = Object.entries(termExamDates)
    .map(([term, date]) => ({ term: parseInt(term), date }))
    .filter(({ date }) => date >= new Date())
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to Bethesda Church Sunday School Management System
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? '...' : filteredStudents.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {isSuperAdmin ? 'Across all classes' : `In ${assignedClasses.join(', ')}`}
            </p>
          </CardContent>
        </Card>

        {classStats.filter(c => c.accessible).map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isLoading ? '...' : stat.count}</div>
              <p className="text-xs text-muted-foreground">Students enrolled</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions and Upcoming */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              • Mark today's attendance in the <strong>Attendance</strong> section
            </p>
            <p className="text-sm text-muted-foreground">
              • Enter activity scores in the <strong>Activities</strong> section
            </p>
            <p className="text-sm text-muted-foreground">
              • Record exam scores in the <strong>Exams</strong> section
            </p>
            <p className="text-sm text-muted-foreground">
              • View and export reports in the <strong>Reports</strong> section
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Exams ({CURRENT_YEAR})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingExams.length === 0 ? (
              <p className="text-sm text-muted-foreground">All exams for {CURRENT_YEAR} have been completed.</p>
            ) : (
              <div className="space-y-3">
                {upcomingExams.map(({ term, date }) => (
                  <div key={term} className="flex items-center gap-3">
                    <Award className="h-5 w-5 text-secondary" />
                    <div>
                      <p className="font-medium">Term {term} Exam</p>
                      <p className="text-sm text-muted-foreground">
                        {date.toLocaleDateString('en-IN', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* School Class Distribution */}
      {isSuperAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>Student Distribution by School Class</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'].map((cls) => (
                <div key={cls} className="text-center p-3 bg-muted rounded-lg">
                  <p className="font-bold text-lg">
                    {students.filter(s => s.school_class === cls).length}
                  </p>
                  <p className="text-sm text-muted-foreground">{cls}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
