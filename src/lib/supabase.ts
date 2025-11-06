import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  role: 'teacher' | 'student';
  full_name: string | null;
  created_at: string;
};

export type Project = {
  id: string;
  student_id: string;
  title: string;
  category: 'AI' | 'Web Development' | 'Data Science' | 'IoT' | 'Mobile Development' | 'Cybersecurity';
  file_url: string;
  status: 'pending' | 'approved' | 'rejected';
  submission_date: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
};
