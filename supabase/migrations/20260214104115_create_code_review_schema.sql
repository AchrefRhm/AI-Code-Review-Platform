/*
  # AI Code Review Platform Schema

  ## Overview
  Creates the database schema for an AI-powered code review platform that stores
  code submissions, analysis results, and detected issues.

  ## New Tables
  
  ### `code_reviews`
  Stores code submissions and their overall analysis results
  - `id` (uuid, primary key) - Unique identifier for each review
  - `title` (text) - Title/name of the code review
  - `language` (text) - Programming language of the code
  - `original_code` (text) - The original code submitted for review
  - `overall_score` (integer) - Overall quality score (0-100)
  - `total_issues` (integer) - Total number of issues found
  - `bugs_count` (integer) - Number of bugs detected
  - `security_count` (integer) - Number of security issues
  - `performance_count` (integer) - Number of performance issues
  - `summary` (text) - AI-generated summary of the review
  - `created_at` (timestamptz) - Timestamp of review creation
  - `updated_at` (timestamptz) - Last update timestamp

  ### `review_issues`
  Stores individual issues detected in code reviews
  - `id` (uuid, primary key) - Unique identifier for each issue
  - `review_id` (uuid, foreign key) - Links to code_reviews table
  - `line_number` (integer) - Line number where issue occurs
  - `issue_type` (text) - Type: 'bug', 'security', 'performance', 'style', 'suggestion'
  - `severity` (text) - Severity level: 'critical', 'high', 'medium', 'low'
  - `title` (text) - Short title of the issue
  - `description` (text) - Detailed description of the issue
  - `suggestion` (text) - Suggested fix or improvement
  - `code_snippet` (text) - Relevant code snippet
  - `fixed_code` (text) - Suggested fixed version of the code
  - `created_at` (timestamptz) - Timestamp of issue detection

  ## Security
  
  ### Row Level Security (RLS)
  - Enables RLS on all tables
  - Public read access for demo purposes (can be restricted later)
  - Authenticated users can create reviews
  - Anyone can view reviews and issues for demo purposes

  ## Notes
  1. Uses UUID for all primary keys for better scalability
  2. Timestamps use timestamptz for timezone awareness
  3. Foreign key constraints ensure data integrity
  4. Indexes on foreign keys for better query performance
  5. Default values ensure data consistency
*/

-- Create code_reviews table
CREATE TABLE IF NOT EXISTS code_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT 'Untitled Review',
  language text NOT NULL DEFAULT 'javascript',
  original_code text NOT NULL,
  overall_score integer DEFAULT 0,
  total_issues integer DEFAULT 0,
  bugs_count integer DEFAULT 0,
  security_count integer DEFAULT 0,
  performance_count integer DEFAULT 0,
  summary text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create review_issues table
CREATE TABLE IF NOT EXISTS review_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid NOT NULL REFERENCES code_reviews(id) ON DELETE CASCADE,
  line_number integer DEFAULT 0,
  issue_type text NOT NULL DEFAULT 'suggestion',
  severity text NOT NULL DEFAULT 'low',
  title text NOT NULL,
  description text NOT NULL,
  suggestion text DEFAULT '',
  code_snippet text DEFAULT '',
  fixed_code text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create index on review_id for faster queries
CREATE INDEX IF NOT EXISTS idx_review_issues_review_id ON review_issues(review_id);

-- Enable Row Level Security
ALTER TABLE code_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_issues ENABLE ROW LEVEL SECURITY;

-- RLS Policies for code_reviews

-- Allow anyone to read code reviews (public demo)
CREATE POLICY "Anyone can view code reviews"
  ON code_reviews
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can view code reviews"
  ON code_reviews
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow anyone to insert code reviews (public demo)
CREATE POLICY "Anyone can create code reviews"
  ON code_reviews
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can create code reviews"
  ON code_reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for review_issues

-- Allow anyone to read issues (public demo)
CREATE POLICY "Anyone can view review issues"
  ON review_issues
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can view review issues"
  ON review_issues
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow anyone to insert issues (public demo)
CREATE POLICY "Anyone can create review issues"
  ON review_issues
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can create review issues"
  ON review_issues
  FOR INSERT
  TO authenticated
  WITH CHECK (true);