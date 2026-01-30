import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useStudents } from '@/hooks/useStudents';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { SUNDAY_SCHOOL_CLASSES, SCHOOL_CLASSES, CLASS_TO_SUNDAY_SCHOOL, SundaySchoolClass } from '@/lib/constants';
import { Student } from '@/lib/types';

export default function StudentsPage() {
  const { isSuperAdmin, assignedClasses } = useAuth();
  const [selectedClass, setSelectedClass] = useState<SundaySchoolClass | 'all'>(
    isSuperAdmin ? 'all' : assignedClasses[0]
  );
  const { students, isLoading, addStudent, updateStudent, deleteStudent } = useStudents(
    selectedClass === 'all' ? undefined : selectedClass
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const accessibleClasses = isSuperAdmin ? SUNDAY_SCHOOL_CLASSES : assignedClasses;

  const filteredStudents = selectedClass === 'all' 
    ? students 
    : students.filter(s => s.sunday_school_class === selectedClass);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Students</h1>
          <p className="text-muted-foreground">Manage student profiles</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedClass} onValueChange={(v) => setSelectedClass(v as SundaySchoolClass | 'all')}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              {isSuperAdmin && <SelectItem value="all">All Classes</SelectItem>}
              {accessibleClasses.map((cls) => (
                <SelectItem key={cls} value={cls}>{cls}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingStudent(null)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Student
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingStudent ? 'Edit Student' : 'Add New Student'}</DialogTitle>
              </DialogHeader>
              <StudentForm
                student={editingStudent}
                accessibleClasses={accessibleClasses}
                onSubmit={(data) => {
                  if (editingStudent) {
                    updateStudent({ id: editingStudent.id, ...data });
                  } else {
                    addStudent(data);
                  }
                  setIsDialogOpen(false);
                  setEditingStudent(null);
                }}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setEditingStudent(null);
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {selectedClass === 'all' ? 'All Students' : `${selectedClass} Class`}
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({filteredStudents.length} students)
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center py-8 text-muted-foreground">Loading students...</p>
          ) : filteredStudents.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No students found. Add your first student.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[60px]">Roll No</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>School Class</TableHead>
                    <TableHead>Sunday School</TableHead>
                    <TableHead>Parent Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.roll_number}</TableCell>
                      <TableCell>{student.full_name}</TableCell>
                      <TableCell>{student.school_class}</TableCell>
                      <TableCell>{student.sunday_school_class}</TableCell>
                      <TableCell>{student.parent_name}</TableCell>
                      <TableCell>{student.phone_number}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingStudent(student);
                              setIsDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Student</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete {student.full_name}? This will also delete all their attendance, activity, and exam records. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteStudent(student.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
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

interface StudentFormProps {
  student: Student | null;
  accessibleClasses: readonly SundaySchoolClass[];
  onSubmit: (data: Omit<Student, 'id' | 'roll_number' | 'created_at' | 'updated_at'>) => void;
  onCancel: () => void;
}

function StudentForm({ student, accessibleClasses, onSubmit, onCancel }: StudentFormProps) {
  const [fullName, setFullName] = useState(student?.full_name ?? '');
  const [schoolClass, setSchoolClass] = useState(student?.school_class ?? '');
  const [sundaySchoolClass, setSundaySchoolClass] = useState<SundaySchoolClass>(
    student?.sunday_school_class ?? accessibleClasses[0]
  );
  const [parentName, setParentName] = useState(student?.parent_name ?? '');
  const [phoneNumber, setPhoneNumber] = useState(student?.phone_number ?? '');

  // Auto-select Sunday School class based on school class
  const handleSchoolClassChange = (value: string) => {
    setSchoolClass(value);
    const suggestedSSClass = CLASS_TO_SUNDAY_SCHOOL[value];
    if (suggestedSSClass && accessibleClasses.includes(suggestedSSClass)) {
      setSundaySchoolClass(suggestedSSClass);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      full_name: fullName,
      school_class: schoolClass,
      sunday_school_class: sundaySchoolClass,
      parent_name: parentName,
      phone_number: phoneNumber,
    });
  };

  // Filter school classes based on accessible Sunday School classes
  const availableSchoolClasses = SCHOOL_CLASSES.filter(cls => 
    accessibleClasses.includes(CLASS_TO_SUNDAY_SCHOOL[cls])
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="fullName">Full Name</Label>
        <Input
          id="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Enter student's full name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="schoolClass">School Class</Label>
        <Select value={schoolClass} onValueChange={handleSchoolClassChange} required>
          <SelectTrigger>
            <SelectValue placeholder="Select school class" />
          </SelectTrigger>
          <SelectContent>
            {availableSchoolClasses.map((cls) => (
              <SelectItem key={cls} value={cls}>{cls}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="sundaySchoolClass">Sunday School Class</Label>
        <Select value={sundaySchoolClass} onValueChange={(v) => setSundaySchoolClass(v as SundaySchoolClass)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {accessibleClasses.map((cls) => (
              <SelectItem key={cls} value={cls}>{cls}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="parentName">Parent's Name</Label>
        <Input
          id="parentName"
          value={parentName}
          onChange={(e) => setParentName(e.target.value)}
          placeholder="Enter parent's name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phoneNumber">Phone Number</Label>
        <Input
          id="phoneNumber"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="Enter phone number"
          required
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {student ? 'Update Student' : 'Add Student'}
        </Button>
      </div>
    </form>
  );
}
