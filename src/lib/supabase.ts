import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface CodeReview {
  id: string;
  title: string;
  language: string;
  original_code: string;
  overall_score: number;
  total_issues: number;
  bugs_count: number;
  security_count: number;
  performance_count: number;
  summary: string;
  created_at: string;
  updated_at: string;
}

export interface ReviewIssue {
  id: string;
  review_id: string;
  line_number: number;
  issue_type: 'bug' | 'security' | 'performance' | 'style' | 'suggestion';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  suggestion: string;
  code_snippet: string;
  fixed_code: string;
  created_at: string;
}
