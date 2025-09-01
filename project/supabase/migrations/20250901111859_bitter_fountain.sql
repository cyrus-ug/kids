/*
  # Kids Campus School Management System Database Schema

  1. New Tables
    - `profiles` - User profiles for administrators and teachers
    - `pupils` - Student records with personal and academic information  
    - `marks` - Academic marks for subjects across terms and assessments
    - `requirements` - Classroom supplies and materials tracking
    - `conduct` - Student behavior and attendance tracking

  2. Security
    - Enable RLS on all tables
    - Add policies for role-based access (admin vs teacher)
    - Admins have full access, teachers can only access their assigned class data

  3. Features
    - Support for 3 school sections (Nursery, Lower Primary, Upper Primary)
    - Term-based academic tracking (Term 1, 2, 3)
    - Mid-term and end-term assessments
    - Comprehensive student information management
*/

-- Create profiles table for user management
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'teacher')),
  assigned_class text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create pupils table
CREATE TABLE IF NOT EXISTS pupils (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  date_of_birth date NOT NULL,
  gender text NOT NULL CHECK (gender IN ('Male', 'Female')),
  class_name text NOT NULL,
  section text NOT NULL CHECK (section IN ('Nursery', 'Lower Primary', 'Upper Primary')),
  parent_name text NOT NULL,
  parent_contact text NOT NULL,
  address text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create marks table
CREATE TABLE IF NOT EXISTS marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pupil_id uuid NOT NULL REFERENCES pupils(id) ON DELETE CASCADE,
  subject text NOT NULL,
  mark integer NOT NULL DEFAULT 0,
  max_mark integer NOT NULL DEFAULT 100,
  term text NOT NULL CHECK (term IN ('Term 1', 'Term 2', 'Term 3')),
  year integer NOT NULL,
  assessment_type text NOT NULL CHECK (assessment_type IN ('mid-term', 'end-term')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(pupil_id, subject, term, year, assessment_type)
);

-- Create requirements table
CREATE TABLE IF NOT EXISTS requirements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_name text NOT NULL,
  item_name text NOT NULL,
  quantity_needed integer NOT NULL DEFAULT 0,
  quantity_available integer NOT NULL DEFAULT 0,
  unit text NOT NULL DEFAULT 'pieces',
  last_updated timestamptz DEFAULT now(),
  updated_by uuid REFERENCES profiles(id),
  UNIQUE(class_name, item_name)
);

-- Create conduct table
CREATE TABLE IF NOT EXISTS conduct (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pupil_id uuid NOT NULL REFERENCES pupils(id) ON DELETE CASCADE,
  term text NOT NULL CHECK (term IN ('Term 1', 'Term 2', 'Term 3')),
  year integer NOT NULL,
  behavior_rating integer NOT NULL DEFAULT 3 CHECK (behavior_rating >= 1 AND behavior_rating <= 5),
  attendance_percentage integer NOT NULL DEFAULT 100 CHECK (attendance_percentage >= 0 AND attendance_percentage <= 100),
  discipline_incidents integer NOT NULL DEFAULT 0,
  comments text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE(pupil_id, term, year)
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pupils ENABLE ROW LEVEL SECURITY;
ALTER TABLE marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE conduct ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can read all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can insert profiles"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Pupils policies
CREATE POLICY "Admins can manage all pupils"
  ON pupils
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Teachers can read their class pupils"
  ON pupils
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() 
      AND role = 'teacher' 
      AND assigned_class = pupils.class_name
    )
  );

-- Marks policies
CREATE POLICY "Admins can manage all marks"
  ON marks
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Teachers can manage marks for their class"
  ON marks
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN pupils pu ON p.assigned_class = pu.class_name
      WHERE p.id = auth.uid() 
      AND p.role = 'teacher' 
      AND pu.id = marks.pupil_id
    )
  );

-- Requirements policies
CREATE POLICY "Admins can manage all requirements"
  ON requirements
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Teachers can read requirements for their class"
  ON requirements
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() 
      AND role = 'teacher' 
      AND assigned_class = requirements.class_name
    )
  );

-- Conduct policies
CREATE POLICY "Admins can manage all conduct records"
  ON conduct
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Teachers can manage conduct for their class"
  ON conduct
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN pupils pu ON p.assigned_class = pu.class_name
      WHERE p.id = auth.uid() 
      AND p.role = 'teacher' 
      AND pu.id = conduct.pupil_id
    )
  );

-- Insert sample data
INSERT INTO profiles (id, email, full_name, role, assigned_class) VALUES
  ('00000000-0000-0000-0000-000000000001', 'admin@kidscampus.ug', 'System Administrator', 'admin', NULL),
  ('00000000-0000-0000-0000-000000000002', 'teacher.baby@kidscampus.ug', 'Mary Nakato', 'teacher', 'Baby class'),
  ('00000000-0000-0000-0000-000000000003', 'teacher.p1@kidscampus.ug', 'John Ssemakula', 'teacher', 'P.1'),
  ('00000000-0000-0000-0000-000000000004', 'teacher.p4@kidscampus.ug', 'Grace Namusoke', 'teacher', 'P.4')
ON CONFLICT (id) DO NOTHING;

-- Insert sample pupils
INSERT INTO pupils (full_name, date_of_birth, gender, class_name, section, parent_name, parent_contact, address) VALUES
  ('Aisha Nakamya', '2020-03-15', 'Female', 'Baby class', 'Nursery', 'Sarah Nakamya', '+256 701 234 567', 'Seeta Village'),
  ('David Sserwanga', '2020-07-22', 'Male', 'Baby class', 'Nursery', 'Peter Sserwanga', '+256 702 345 678', 'Nantabulirwa'),
  ('Grace Nalukenge', '2018-01-10', 'Female', 'P.1', 'Lower Primary', 'Joyce Nalukenge', '+256 703 456 789', 'Mukono Town'),
  ('James Kiggundu', '2018-05-30', 'Male', 'P.1', 'Lower Primary', 'Robert Kiggundu', '+256 704 567 890', 'Seeta Trading Center'),
  ('Susan Namutebi', '2015-09-12', 'Female', 'P.4', 'Upper Primary', 'Margaret Namutebi', '+256 705 678 901', 'Kimbo Village'),
  ('Michael Katende', '2015-11-08', 'Male', 'P.4', 'Upper Primary', 'Francis Katende', '+256 706 789 012', 'Nantabulirwa Parish')
ON CONFLICT DO NOTHING;

-- Insert sample requirements
INSERT INTO requirements (class_name, item_name, quantity_needed, quantity_available, unit, updated_by) VALUES
  ('Baby class', 'Ream', 5, 3, 'pieces', '00000000-0000-0000-0000-000000000001'),
  ('Baby class', 'Jik', 2, 1, 'bottles', '00000000-0000-0000-0000-000000000001'),
  ('Baby class', 'Toilet Papers', 10, 8, 'rolls', '00000000-0000-0000-0000-000000000001'),
  ('P.1', 'Hard Brooms', 3, 2, 'pieces', '00000000-0000-0000-0000-000000000001'),
  ('P.1', 'Hand Brush', 5, 4, 'pieces', '00000000-0000-0000-0000-000000000001'),
  ('P.4', 'Ream', 8, 5, 'pieces', '00000000-0000-0000-0000-000000000001')
ON CONFLICT (class_name, item_name) DO NOTHING;