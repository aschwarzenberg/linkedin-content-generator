/*
  # AI Content Generation App Schema

  1. New Tables
    - `content_generations`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `title` (text)
      - `prompt` (text)
      - `generated_content` (text)
      - `is_edited` (boolean, default false)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `content_generations` table
    - Add policies for authenticated users to manage their own content
*/

CREATE TABLE IF NOT EXISTS content_generations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  title text NOT NULL DEFAULT 'Untitled',
  prompt text NOT NULL,
  generated_content text NOT NULL,
  is_edited boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE content_generations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own content"
  ON content_generations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own content"
  ON content_generations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own content"
  ON content_generations
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own content"
  ON content_generations
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS content_generations_user_id_idx ON content_generations(user_id);
CREATE INDEX IF NOT EXISTS content_generations_created_at_idx ON content_generations(created_at DESC);