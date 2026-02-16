import { supabase } from "@/integrations/supabase/client";

export interface QuoteLine {
  speaker: string;
  text: string;
}

export interface Quote {
  id: string;
  raw_text: string;
  formatted_quote: QuoteLine[];
  speaker_count: number;
  character_names: string[];
  date_added: string;
}

export interface Suggestion {
  id: string;
  raw_text: string;
  parsed_speakers: QuoteLine[];
  speaker_count: number;
  date_submitted: string;
}

export function parseQuoteText(raw: string): { lines: QuoteLine[]; speakers: string[] } {
  const textLines = raw.split("\n").filter((l) => l.trim() !== "");
  const lines: QuoteLine[] = [];
  const speakerSet = new Set<string>();
  let lastSpeaker = "";

  for (const line of textLines) {
    const colonIndex = line.indexOf(":");
    if (colonIndex > 0 && colonIndex < 30) {
      const speaker = line.substring(0, colonIndex).trim();
      const text = line.substring(colonIndex + 1).trim();
      speakerSet.add(speaker);
      lastSpeaker = speaker;
      lines.push({ speaker, text });
    } else {
      // narration or continuation
      lines.push({ speaker: lastSpeaker || "narrator", text: line.trim() });
    }
  }

  return { lines, speakers: Array.from(speakerSet) };
}

export async function fetchQuotes(speakerFilter?: string): Promise<Quote[]> {
  let query = supabase.from("quotes").select("*");
  if (speakerFilter && speakerFilter !== "any") {
    const count = speakerFilter === "5+" ? undefined : parseInt(speakerFilter);
    if (count) {
      query = query.eq("speaker_count", count);
    } else if (speakerFilter === "5+") {
      query = query.gte("speaker_count", 5);
    }
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map((d: any) => ({
    ...d,
    formatted_quote: d.formatted_quote as QuoteLine[],
    character_names: d.character_names || [],
  }));
}

export async function submitSuggestion(raw_text: string): Promise<void> {
  const { lines, speakers } = parseQuoteText(raw_text);
  const { error } = await supabase.from("suggestions").insert({
    raw_text,
    parsed_speakers: lines as any,
    speaker_count: speakers.length,
  });
  if (error) throw error;
}

export async function fetchSuggestions(): Promise<Suggestion[]> {
  const { data, error } = await supabase.from("suggestions").select("*").order("date_submitted", { ascending: false });
  if (error) throw error;
  return (data || []).map((d: any) => ({
    ...d,
    parsed_speakers: d.parsed_speakers as QuoteLine[],
  }));
}

export async function approveSuggestion(suggestion: Suggestion, characterNames: string[]): Promise<void> {
  const { error: insertError } = await supabase.from("quotes").insert({
    raw_text: suggestion.raw_text,
    formatted_quote: suggestion.parsed_speakers as any,
    speaker_count: suggestion.speaker_count,
    character_names: characterNames,
  });
  if (insertError) throw insertError;

  const { error: deleteError } = await supabase.from("suggestions").delete().eq("id", suggestion.id);
  if (deleteError) throw deleteError;
}

export async function deleteSuggestion(id: string): Promise<void> {
  const { error } = await supabase.from("suggestions").delete().eq("id", id);
  if (error) throw error;
}

export async function deleteQuote(id: string): Promise<void> {
  const { error } = await supabase.from("quotes").delete().eq("id", id);
  if (error) throw error;
}

export async function addQuote(raw_text: string, characterNames: string[]): Promise<void> {
  const { lines, speakers } = parseQuoteText(raw_text);
  const { error } = await supabase.from("quotes").insert({
    raw_text,
    formatted_quote: lines as any,
    speaker_count: speakers.length,
    character_names: characterNames,
  });
  if (error) throw error;
}

export async function updateQuote(id: string, raw_text: string, characterNames: string[]): Promise<void> {
  const { lines, speakers } = parseQuoteText(raw_text);
  const { error } = await supabase.from("quotes").update({
    raw_text,
    formatted_quote: lines as any,
    speaker_count: speakers.length,
    character_names: characterNames,
  }).eq("id", id);
  if (error) throw error;
}
