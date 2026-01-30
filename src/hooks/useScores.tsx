import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Activity, Exam } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export function useScores(studentIds?: string[]) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const activitiesQuery = useQuery({
    queryKey: ['activities', studentIds],
    queryFn: async () => {
      let query = supabase
        .from('activities')
        .select('*')
        .order('term', { ascending: true });

      if (studentIds && studentIds.length > 0) {
        query = query.in('student_id', studentIds);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Activity[];
    },
    enabled: !studentIds || studentIds.length > 0,
  });

  const examsQuery = useQuery({
    queryKey: ['exams', studentIds],
    queryFn: async () => {
      let query = supabase
        .from('exams')
        .select('*')
        .order('term', { ascending: true });

      if (studentIds && studentIds.length > 0) {
        query = query.in('student_id', studentIds);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Exam[];
    },
    enabled: !studentIds || studentIds.length > 0,
  });

  const saveActivityMutation = useMutation({
    mutationFn: async ({ 
      studentId, 
      term, 
      score 
    }: { 
      studentId: string; 
      term: number; 
      score: number 
    }) => {
      const { data, error } = await supabase
        .from('activities')
        .upsert(
          { student_id: studentId, term, score },
          { onConflict: 'student_id,term', ignoreDuplicates: false }
        )
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['students-with-scores'] });
    },
    onError: (error: Error) => {
      toast({ title: 'Error saving activity score', description: error.message, variant: 'destructive' });
    },
  });

  const saveExamMutation = useMutation({
    mutationFn: async ({ 
      studentId, 
      term, 
      score 
    }: { 
      studentId: string; 
      term: number; 
      score: number 
    }) => {
      const { data, error } = await supabase
        .from('exams')
        .upsert(
          { student_id: studentId, term, score },
          { onConflict: 'student_id,term', ignoreDuplicates: false }
        )
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['students-with-scores'] });
    },
    onError: (error: Error) => {
      toast({ title: 'Error saving exam score', description: error.message, variant: 'destructive' });
    },
  });

  const bulkSaveActivitiesMutation = useMutation({
    mutationFn: async (records: { studentId: string; term: number; score: number }[]) => {
      const data = records.map(r => ({
        student_id: r.studentId,
        term: r.term,
        score: r.score,
      }));

      const { error } = await supabase
        .from('activities')
        .upsert(data, { onConflict: 'student_id,term', ignoreDuplicates: false });
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['students-with-scores'] });
      toast({ title: 'Activity scores saved successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error saving activity scores', description: error.message, variant: 'destructive' });
    },
  });

  const bulkSaveExamsMutation = useMutation({
    mutationFn: async (records: { studentId: string; term: number; score: number }[]) => {
      const data = records.map(r => ({
        student_id: r.studentId,
        term: r.term,
        score: r.score,
      }));

      const { error } = await supabase
        .from('exams')
        .upsert(data, { onConflict: 'student_id,term', ignoreDuplicates: false });
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['students-with-scores'] });
      toast({ title: 'Exam scores saved successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error saving exam scores', description: error.message, variant: 'destructive' });
    },
  });

  return {
    activities: activitiesQuery.data ?? [],
    exams: examsQuery.data ?? [],
    isLoading: activitiesQuery.isLoading || examsQuery.isLoading,
    error: activitiesQuery.error || examsQuery.error,
    saveActivity: saveActivityMutation.mutate,
    saveExam: saveExamMutation.mutate,
    bulkSaveActivities: bulkSaveActivitiesMutation.mutate,
    bulkSaveExams: bulkSaveExamsMutation.mutate,
    isSaving: saveActivityMutation.isPending || saveExamMutation.isPending || 
              bulkSaveActivitiesMutation.isPending || bulkSaveExamsMutation.isPending,
    refetch: () => {
      activitiesQuery.refetch();
      examsQuery.refetch();
    },
  };
}
