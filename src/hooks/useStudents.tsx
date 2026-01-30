import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Student, StudentWithScores } from '@/lib/types';
import { SundaySchoolClass } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';

export function useStudents(sundaySchoolClass?: SundaySchoolClass) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const studentsQuery = useQuery({
    queryKey: ['students', sundaySchoolClass],
    queryFn: async () => {
      let query = supabase
        .from('students')
        .select('*')
        .order('roll_number', { ascending: true });

      if (sundaySchoolClass) {
        query = query.eq('sunday_school_class', sundaySchoolClass);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Student[];
    },
  });

  const studentsWithScoresQuery = useQuery({
    queryKey: ['students-with-scores', sundaySchoolClass],
    queryFn: async () => {
      let query = supabase
        .from('students')
        .select(`
          *,
          attendance(*),
          activities(*),
          exams(*)
        `)
        .order('roll_number', { ascending: true });

      if (sundaySchoolClass) {
        query = query.eq('sunday_school_class', sundaySchoolClass);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as StudentWithScores[];
    },
  });

  const addStudentMutation = useMutation({
    mutationFn: async (student: Omit<Student, 'id' | 'roll_number' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('students')
        .insert([{ ...student, roll_number: 0 }])
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['students-with-scores'] });
      toast({ title: 'Student added successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error adding student', description: error.message, variant: 'destructive' });
    },
  });

  const updateStudentMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Student> & { id: string }) => {
      const { data, error } = await supabase
        .from('students')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['students-with-scores'] });
      toast({ title: 'Student updated successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error updating student', description: error.message, variant: 'destructive' });
    },
  });

  const deleteStudentMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['students-with-scores'] });
      toast({ title: 'Student deleted successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error deleting student', description: error.message, variant: 'destructive' });
    },
  });

  return {
    students: studentsQuery.data ?? [],
    studentsWithScores: studentsWithScoresQuery.data ?? [],
    isLoading: studentsQuery.isLoading || studentsWithScoresQuery.isLoading,
    error: studentsQuery.error || studentsWithScoresQuery.error,
    addStudent: addStudentMutation.mutate,
    updateStudent: updateStudentMutation.mutate,
    deleteStudent: deleteStudentMutation.mutate,
    refetch: () => {
      studentsQuery.refetch();
      studentsWithScoresQuery.refetch();
    },
  };
}
