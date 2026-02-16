
-- Approved quotes table
CREATE TABLE public.quotes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  raw_text TEXT NOT NULL,
  formatted_quote JSONB NOT NULL DEFAULT '[]'::jsonb,
  speaker_count INTEGER NOT NULL DEFAULT 1,
  character_names TEXT[] NOT NULL DEFAULT '{}',
  date_added TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- User-submitted suggestions pending review
CREATE TABLE public.suggestions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  raw_text TEXT NOT NULL,
  parsed_speakers JSONB NOT NULL DEFAULT '[]'::jsonb,
  speaker_count INTEGER NOT NULL DEFAULT 1,
  date_submitted TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;

-- Quotes are publicly readable (anyone can see approved quotes)
CREATE POLICY "Anyone can read quotes"
  ON public.quotes FOR SELECT
  USING (true);

-- Suggestions: anyone can insert (submit a quote)
CREATE POLICY "Anyone can submit suggestions"
  ON public.suggestions FOR INSERT
  WITH CHECK (true);

-- Suggestions: publicly readable (for admin to see, admin is client-side password protected)
CREATE POLICY "Anyone can read suggestions"
  ON public.suggestions FOR SELECT
  USING (true);

-- Allow delete/update on suggestions (admin actions, password-gated client-side)
CREATE POLICY "Anyone can delete suggestions"
  ON public.suggestions FOR DELETE
  USING (true);

-- Allow insert/update/delete on quotes (admin actions)
CREATE POLICY "Anyone can insert quotes"
  ON public.quotes FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update quotes"
  ON public.quotes FOR UPDATE
  USING (true);

CREATE POLICY "Anyone can delete quotes"
  ON public.quotes FOR DELETE
  USING (true);
