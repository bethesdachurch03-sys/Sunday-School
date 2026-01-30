import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Attendance } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export function useAttendance(studentIds?: string[], startDate?: Date, endDate?: Date) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const attendanceQuery = useQuery({
    queryKey: ['attendance', studentIds, startDate?.toISOString(), endDate?.toISOString()],
    queryFn: async () => {
      let query = supabase
        .from('attendance')
        .select('*')
        .order('attendance_date', { ascending: true });

      if (studentIds && studentIds.length > 0) {
        query = query.in('student_id', studentIds);
      }

      if (startDate) {
        query = query.gte('attendance_date', startDate.toISOString().split('T')[0]);
      }

      if (endDate) {
        query = query.lte('attendance_date', endDate.toISOString().split('T')[0]);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Attendance[];
    },
    enabled: !studentIds || studentIds.length > 0,
  });

  const markAttendanceMutation = useMutation({
    mutationFn: async ({ 
      studentId, 
      date, 
      isPresent 
    }: { 
      studentId: string; 
      date: Date; 
      isPresent: boolean 
    }) => {
      const dateStr = date.toISOString().split('T')[0];
      
      // Try to upsert the attendance record
      const { data, error } = await supabase
        .from('attendance')
        .upsert(
          { 
            student_id: studentId, 
            attendance_date: dateStr, 
            is_present: isPresent 
          },
          { 
            onConflict: 'student_id,attendance_date',
            ignoreDuplicates: false 
          }
        )
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['students-with-scores'] });
    },
    onError: (error: Error) => {
      toast({ title: 'Error marking attendance', description: error.message, variant: 'destructive' });
    },
  });

  const bulkMarkAttendanceMutation = useMutation({
    mutationFn: async ({ 
      date, 
      attendanceRecords 
    }: { 
      date: Date; 
      attendanceRecords: { studentId: string; isPresent: boolean }[] 
    }) => {
      const dateStr = date.toISOString().split('T')[0];
      
      const records = attendanceRecords.map(r => ({
        student_id: r.studentId,
        attendance_date: dateStr,
        is_present: r.isPresent,
      }));

      const { error } = await supabase
        .from('attendance')
        .upsert(records, { 
          onConflict: 'student_id,attendance_date',
          ignoreDuplicates: false 
        });
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['students-with-scores'] });
      toast({ title: 'Attendance saved successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error saving attendance', description: error.message, variant: 'destructive' });
    },
  });

  return {
    attendance: attendanceQuery.data ?? [],
    isLoading: attendanceQuery.isLoading,
    error: attendanceQuery.error,
    markAttendance: markAttendanceMutation.mutate,
    bulkMarkAttendance: bulkMarkAttendanceMutation.mutate,
    isSaving: markAttendanceMutation.isPending || bulkMarkAttendanceMutation.isPending,
    refetch: attendanceQuery.refetch,
  };
}
