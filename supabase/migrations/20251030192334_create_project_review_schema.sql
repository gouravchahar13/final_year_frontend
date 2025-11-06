/*
  # Project Review System Schema

  ## Overview
  Creates the complete database schema for a project review system with teacher and student roles.

  ## Tables Created

  ### 1. profiles
  - `id` (uuid, primary key) - References auth.users
  - `email` (text, unique, not null) - User's email address
  - `role` (text, not null) - Either 'teacher' or 'student'
  - `full_name` (text) - User's full name
  - `created_at` (timestamptz) - Account creation timestamp

  ### 2. projects
  - `id` (uuid, primary key) - Unique project identifier
  - `student_id` (uuid, not null) - References profiles(id)
  - `title` (text, not null) - Project title
  - `category` (text, not null) - Project category (AI, Web Development, etc.)
  - `file_url` (text, not null) - URL to the uploaded PDF file
  - `status` (text, not null) - pending, approved, or rejected
  - `submission_date` (timestamptz) - When project was submitted
  - `reviewed_by` (uuid) - References profiles(id) - Teacher who reviewed
  - `reviewed_at` (timestamptz) - When project was reviewed
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  
  ### Row Level Security (RLS)
  - All tables have RLS enabled
  - Students can only view and create their own projects
  - Teachers can view all projects and update their status
  - Users can only view their own profile data

  ## Notes
  - Uses auth.uid() for authentication-based policies
  - Timestamps use timestamptz for timezone awareness
  - Foreign key constraints ensure data integrity
  - Check constraints ensure valid values for role and status fields
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  role text NOT NULL CHECK (role IN ('teacher', 'student')),
  full_name text,
  created_at timestamptz DEFAULT now()
);

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('AI', 'Web Development', 'Data Science', 'IoT', 'Mobile Development', 'Cybersecurity')),
  file_url text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  submission_date timestamptz DEFAULT now(),
  reviewed_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Projects policies for students
CREATE POLICY "Students can view own projects"
  ON projects FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'teacher'
    )
  );

CREATE POLICY "Students can insert own projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

-- Projects policies for teachers
CREATE POLICY "Teachers can update project status"
  ON projects FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'teacher'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'teacher'
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_projects_student_id ON projects(student_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);