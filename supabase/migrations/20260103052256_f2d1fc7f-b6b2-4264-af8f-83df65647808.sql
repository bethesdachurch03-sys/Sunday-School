-- Create enum for Sunday School classes
CREATE TYPE public.sunday_school_class AS ENUM ('Beginner', 'Primary', 'Juniors', 'Senior');

-- Create enum for app roles
CREATE TYPE public.app_role AS ENUM ('super_admin', 'class_admin');

-- Create user_roles table for role-based access
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    assigned_class sunday_school_class NULL, -- NULL for super_admin, specific class for class_admin
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role, assigned_class)
);

-- Create students table
CREATE TABLE public.students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    roll_number INTEGER NOT NULL,
    full_name TEXT NOT NULL,
    school_class TEXT NOT NULL, -- LKG, UKG, 1st, 2nd, etc.
    sunday_school_class sunday_school_class NOT NULL,
    parent_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (sunday_school_class, roll_number)
);

-- Create attendance table (weekly tracking)
CREATE TABLE public.attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
    attendance_date DATE NOT NULL,
    is_present BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (student_id, attendance_date)
);

-- Create activities table (term-wise scores out of 20)
CREATE TABLE public.activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
    term INTEGER NOT NULL CHECK (term >= 1 AND term <= 3),
    score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 20),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (student_id, term)
);

-- Create exams table (term-wise scores out of 60)
CREATE TABLE public.exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
    term INTEGER NOT NULL CHECK (term >= 1 AND term <= 3),
    score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 60),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (student_id, term)
);

-- Enable RLS on all tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create function to check if user has access to a specific class
CREATE OR REPLACE FUNCTION public.has_class_access(_user_id UUID, _class sunday_school_class)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND (
        role = 'super_admin'
        OR (role = 'class_admin' AND assigned_class = _class)
      )
  )
$$;

-- Create function to get user's accessible classes
CREATE OR REPLACE FUNCTION public.get_user_classes(_user_id UUID)
RETURNS sunday_school_class[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE 
    WHEN EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = 'super_admin')
    THEN ARRAY['Beginner', 'Primary', 'Juniors', 'Senior']::sunday_school_class[]
    ELSE ARRAY(
      SELECT assigned_class 
      FROM public.user_roles 
      WHERE user_id = _user_id AND role = 'class_admin' AND assigned_class IS NOT NULL
    )
  END
$$;

-- RLS Policies for user_roles table
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Super admins can view all roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Super admins can manage roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'))
WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

-- RLS Policies for students table
CREATE POLICY "Admins can view students in their classes"
ON public.students
FOR SELECT
TO authenticated
USING (public.has_class_access(auth.uid(), sunday_school_class));

CREATE POLICY "Admins can insert students in their classes"
ON public.students
FOR INSERT
TO authenticated
WITH CHECK (public.has_class_access(auth.uid(), sunday_school_class));

CREATE POLICY "Admins can update students in their classes"
ON public.students
FOR UPDATE
TO authenticated
USING (public.has_class_access(auth.uid(), sunday_school_class))
WITH CHECK (public.has_class_access(auth.uid(), sunday_school_class));

CREATE POLICY "Admins can delete students in their classes"
ON public.students
FOR DELETE
TO authenticated
USING (public.has_class_access(auth.uid(), sunday_school_class));

-- RLS Policies for attendance table
CREATE POLICY "Admins can view attendance for their classes"
ON public.attendance
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

CREATE POLICY "Admins can insert attendance for their classes"
ON public.attendance
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

CREATE POLICY "Admins can update attendance for their classes"
ON public.attendance
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

CREATE POLICY "Admins can delete attendance for their classes"
ON public.attendance
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

-- RLS Policies for activities table
CREATE POLICY "Admins can view activities for their classes"
ON public.activities
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

CREATE POLICY "Admins can insert activities for their classes"
ON public.activities
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

CREATE POLICY "Admins can update activities for their classes"
ON public.activities
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

CREATE POLICY "Admins can delete activities for their classes"
ON public.activities
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

-- RLS Policies for exams table
CREATE POLICY "Admins can view exams for their classes"
ON public.exams
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

CREATE POLICY "Admins can insert exams for their classes"
ON public.exams
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

CREATE POLICY "Admins can update exams for their classes"
ON public.exams
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

CREATE POLICY "Admins can delete exams for their classes"
ON public.exams
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id
    AND public.has_class_access(auth.uid(), s.sunday_school_class)
  )
);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_students_updated_at
BEFORE UPDATE ON public.students
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_activities_updated_at
BEFORE UPDATE ON public.activities
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_exams_updated_at
BEFORE UPDATE ON public.exams
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to auto-generate roll numbers
CREATE OR REPLACE FUNCTION public.generate_roll_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.roll_number IS NULL OR NEW.roll_number = 0 THEN
    SELECT COALESCE(MAX(roll_number), 0) + 1 INTO NEW.roll_number
    FROM public.students
    WHERE sunday_school_class = NEW.sunday_school_class;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER auto_generate_roll_number
BEFORE INSERT ON public.students
FOR EACH ROW
EXECUTE FUNCTION public.generate_roll_number();