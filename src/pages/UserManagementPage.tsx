import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';
import { SUNDAY_SCHOOL_CLASSES, SundaySchoolClass } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';

interface UserRoleWithEmail {
  id: string;
  user_id: string;
  role: 'super_admin' | 'class_admin';
  assigned_class: SundaySchoolClass | null;
  created_at: string;
  email?: string;
}

export default function UserManagementPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newRole, setNewRole] = useState<'super_admin' | 'class_admin'>('class_admin');
  const [newClass, setNewClass] = useState<SundaySchoolClass>('Beginner');

  const { data: userRoles, isLoading } = useQuery({
    queryKey: ['user-roles'],
    queryFn: async () => {
      // Fetch user roles
      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('*')
        .order('created_at', { ascending: false });
      if (rolesError) throw rolesError;

      // Fetch profiles for all user_ids
      const userIds = roles.map(r => r.user_id);
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, email')
        .in('id', userIds);
      if (profilesError) throw profilesError;

      // Merge emails into roles
      const profileMap = new Map(profiles.map(p => [p.id, p.email]));
      return roles.map(role => ({
        ...role,
        email: profileMap.get(role.user_id) ?? undefined,
      })) as UserRoleWithEmail[];
    },
  });

  const addRoleMutation = useMutation({
    mutationFn: async (data: { email: string; role: 'super_admin' | 'class_admin'; assignedClass: SundaySchoolClass | null }) => {
      // First, find the user by email in profiles
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', data.email)
        .single();
      
      if (profileError || !profile) {
        throw new Error('User not found. Please ensure the user has signed up first.');
      }

      const { error } = await supabase
        .from('user_roles')
        .insert([{
          user_id: profile.id,
          role: data.role,
          assigned_class: data.assignedClass,
        }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-roles'] });
      toast({ title: 'Role assigned successfully' });
      setIsDialogOpen(false);
      setNewUserEmail('');
    },
    onError: (error: Error) => {
      toast({ title: 'Error assigning role', description: error.message, variant: 'destructive' });
    },
  });

  const deleteRoleMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-roles'] });
      toast({ title: 'Role removed' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error removing role', description: error.message, variant: 'destructive' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addRoleMutation.mutate({
      email: newUserEmail,
      role: newRole,
      assignedClass: newRole === 'super_admin' ? null : newClass,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground">Assign roles to users</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />Assign Role</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Role to User</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>User Email</Label>
                <Input type="email" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} placeholder="user@example.com" required />
                <p className="text-xs text-muted-foreground">Enter the email of a user who has already signed up.</p>
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={newRole} onValueChange={(v) => setNewRole(v as 'super_admin' | 'class_admin')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                    <SelectItem value="class_admin">Class Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {newRole === 'class_admin' && (
                <div className="space-y-2">
                  <Label>Assigned Class</Label>
                  <Select value={newClass} onValueChange={(v) => setNewClass(v as SundaySchoolClass)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SUNDAY_SCHOOL_CLASSES.map((cls) => (
                        <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <Button type="submit" className="w-full">Assign Role</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader><CardTitle>Assigned Roles</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : !userRoles?.length ? (
            <p className="text-center py-8 text-muted-foreground">No roles assigned yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {userRoles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell>{role.email ?? 'Unknown'}</TableCell>
                    <TableCell>{role.role === 'super_admin' ? 'Super Admin' : 'Class Admin'}</TableCell>
                    <TableCell>{role.assigned_class ?? '-'}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => deleteRoleMutation.mutate(role.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
