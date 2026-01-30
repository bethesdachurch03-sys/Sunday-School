import { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useStudents } from '@/hooks/useStudents';
import { useScores } from '@/hooks/useScores';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { Save } from 'lucide-react';
import { SUNDAY_SCHOOL_CLASSES, SundaySchoolClass } from '@/lib/constants';

export default function ActivitiesPage() {
  const { isSuperAdmin, assignedClasses } = useAuth();
  const [selectedClass, setSelectedClass] = useState<SundaySchoolClass>(
    isSuperAdmin ? 'Beginner' : assignedClasses[0]
  );
  const [selectedTerm, setSelectedTerm] = useState<number>(1);

  const { students, isLoading: studentsLoading } = useStudents(selectedClass);
  const studentIds = students.map(s => s.id);
  
  const { 
    activities, 
    isLoading: activitiesLoading, 
    bulkSaveActivities, 
    isSaving 
  } = useScores(studentIds);

  const accessibleClasses = isSuperAdmin ? SUNDAY_SCHOOL_CLASSES : assignedClasses;

  // Local state for score changes
  const [localScores, setLocalScores] = useState<Record<string, number>>({});

  // Merge server scores with local changes
  const scoreState = useMemo(() => {
    const state: Record<string, number> = {};
    students.forEach(s => {
      if (localScores[s.id] !== undefined) {
        state[s.id] = localScores[s.id];
      } else {
        const record = activities.find(a => a.student_id === s.id && a.term === selectedTerm);
        state[s.id] = record?.score ?? 0;
      }
    });
    return state;
  }, [students, activities, localScores, selectedTerm]);

  const handleScoreChange = (studentId: string, value: string) => {
    const numValue = parseInt(value) || 0;
    const clampedValue = Math.max(0, Math.min(20, numValue));
    setLocalScores(prev => ({
      ...prev,
      [studentId]: clampedValue,
    }));
  };

  const handleSave = () => {
    const records = students.map(s => ({
      studentId: s.id,
      term: selectedTerm,
      score: scoreState[s.id],
    }));
    bulkSaveActivities(records);
    setLocalScores({});
  };

  const hasChanges = Object.keys(localScores).length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Activities</h1>
          <p className="text-muted-foreground">Enter term-wise activity scores (out of 20)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={selectedClass} onValueChange={(v) => {
            setSelectedClass(v as SundaySchoolClass);
            setLocalScores({});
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

          <Select value={String(selectedTerm)} onValueChange={(v) => {
            setSelectedTerm(parseInt(v));
            setLocalScores({});
          }}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Select term" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Term 1</SelectItem>
              <SelectItem value="2">Term 2</SelectItem>
              <SelectItem value="3">Term 3</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{selectedClass} - Term {selectedTerm} Activities</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Enter scores between 0 and 20
            </p>
          </div>
          <Button 
            onClick={handleSave} 
            disabled={!hasChanges || isSaving}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Scores'}
          </Button>
        </CardHeader>
        <CardContent>
          {studentsLoading || activitiesLoading ? (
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
                    <TableHead className="w-[120px]">Score (0-20)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.roll_number}</TableCell>
                      <TableCell>{student.full_name}</TableCell>
                      <TableCell>{student.school_class}</TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min={0}
                          max={20}
                          value={scoreState[student.id]}
                          onChange={(e) => handleScoreChange(student.id, e.target.value)}
                          className="w-20"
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
