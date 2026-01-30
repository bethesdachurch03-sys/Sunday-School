-- Create profiles table to store user emails
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can read profiles (needed for user management)
CREATE POLICY "Authenticated users can view profiles"
  ON public.profiles FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Users can only update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Allow inserts during signup (user creates their own profile)
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Drop existing RESTRICTIVE policies on students table
DROP POLICY IF EXISTS "Admins can view students in their classes" ON public.students;
DROP POLICY IF EXISTS "Admins can insert students in their classes" ON public.students;
DROP POLICY IF EXISTS "Admins can update students in their classes" ON public.students;
DROP POLICY IF EXISTS "Admins can delete students in their classes" ON public.students;

-- Create new PERMISSIVE policies for students
CREATE POLICY "Admins can view students in their classes"
  ON public.students FOR SELECT
  USING (has_class_access(auth.uid(), sunday_school_class));

CREATE POLICY "Admins can insert students in their classes"
  ON public.students FOR INSERT
  WITH CHECK (has_class_access(auth.uid(), sunday_school_class));

CREATE POLICY "Admins can update students in their classes"
  ON public.students FOR UPDATE
  USING (has_class_access(auth.uid(), sunday_school_class))
  WITH CHECK (has_class_access(auth.uid(), sunday_school_class));

CREATE POLICY "Admins can delete students in their classes"
  ON public.students FOR DELETE
  USING (has_class_access(auth.uid(), sunday_school_class));

-- Drop existing RESTRICTIVE policies on user_roles table
DROP POLICY IF EXISTS "Super admins can manage roles" ON public.user_roles;
DROP POLICY IF EXISTS "Super admins can view all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;

-- Create new PERMISSIVE policies for user_roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Super admins can view all roles"
  ON public.user_roles FOR SELECT
  USING (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Super admins can insert roles"
  ON public.user_roles FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Super admins can update roles"
  ON public.user_roles FOR UPDATE
  USING (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Super admins can delete roles"
  ON public.user_roles FOR DELETE
  USING (has_role(auth.uid(), 'super_admin'::app_role));

-- Drop existing RESTRICTIVE policies on attendance table
DROP POLICY IF EXISTS "Admins can view attendance for their classes" ON public.attendance;
DROP POLICY IF EXISTS "Admins can insert attendance for their classes" ON public.attendance;
DROP POLICY IF EXISTS "Admins can update attendance for their classes" ON public.attendance;
DROP POLICY IF EXISTS "Admins can delete attendance for their classes" ON public.attendance;

-- Create new PERMISSIVE policies for attendance
CREATE POLICY "Admins can view attendance for their classes"
  ON public.attendance FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = attendance.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));

CREATE POLICY "Admins can insert attendance for their classes"
  ON public.attendance FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = attendance.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));

CREATE POLICY "Admins can update attendance for their classes"
  ON public.attendance FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = attendance.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));

CREATE POLICY "Admins can delete attendance for their classes"
  ON public.attendance FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = attendance.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));

-- Drop existing RESTRICTIVE policies on activities table
DROP POLICY IF EXISTS "Admins can view activities for their classes" ON public.activities;
DROP POLICY IF EXISTS "Admins can insert activities for their classes" ON public.activities;
DROP POLICY IF EXISTS "Admins can update activities for their classes" ON public.activities;
DROP POLICY IF EXISTS "Admins can delete activities for their classes" ON public.activities;

-- Create new PERMISSIVE policies for activities
CREATE POLICY "Admins can view activities for their classes"
  ON public.activities FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = activities.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));

CREATE POLICY "Admins can insert activities for their classes"
  ON public.activities FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = activities.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));

CREATE POLICY "Admins can update activities for their classes"
  ON public.activities FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = activities.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));

CREATE POLICY "Admins can delete activities for their classes"
  ON public.activities FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = activities.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));

-- Drop existing RESTRICTIVE policies on exams table
DROP POLICY IF EXISTS "Admins can view exams for their classes" ON public.exams;
DROP POLICY IF EXISTS "Admins can insert exams for their classes" ON public.exams;
DROP POLICY IF EXISTS "Admins can update exams for their classes" ON public.exams;
DROP POLICY IF EXISTS "Admins can delete exams for their classes" ON public.exams;

-- Create new PERMISSIVE policies for exams
CREATE POLICY "Admins can view exams for their classes"
  ON public.exams FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = exams.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));

CREATE POLICY "Admins can insert exams for their classes"
  ON public.exams FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = exams.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));

CREATE POLICY "Admins can update exams for their classes"
  ON public.exams FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = exams.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));

CREATE POLICY "Admins can delete exams for their classes"
  ON public.exams FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM students s 
    WHERE s.id = exams.student_id 
    AND has_class_access(auth.uid(), s.sunday_school_class)
  ));