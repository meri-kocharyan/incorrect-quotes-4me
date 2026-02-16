import { useState, useEffect } from "react";
import {
  fetchSuggestions,
  fetchQuotes,
  approveSuggestion,
  deleteSuggestion,
  deleteQuote,
  addQuote,
  updateQuote,
  type Suggestion,
  type Quote,
  type QuoteLine,
} from "@/lib/quotes";

interface AdminPanelProps {
  onQuotesChanged: () => void;
}

const AdminPanel = ({ onQuotesChanged }: AdminPanelProps) => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [allQuotes, setAllQuotes] = useState<Quote[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editNames, setEditNames] = useState("");
  const [showAddNew, setShowAddNew] = useState(false);
  const [newText, setNewText] = useState("");
  const [newNames, setNewNames] = useState("");
  const [approveId, setApproveId] = useState<string | null>(null);
  const [approveNames, setApproveNames] = useState("");

  const load = async () => {
    const [sugs, quotes] = await Promise.all([fetchSuggestions(), fetchQuotes()]);
    setSuggestions(sugs);
    setAllQuotes(quotes);
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async (sug: Suggestion) => {
    const names = approveNames.split("\n").filter((n) => n.trim());
    const speakers = (sug.parsed_speakers as QuoteLine[]).map((l) => l.speaker);
    const uniqueSpeakers = [...new Set(speakers)];
    const finalNames = uniqueSpeakers.map((_, i) => (i < names.length ? names[i] : uniqueSpeakers[i]));
    await approveSuggestion(sug, finalNames);
    setApproveId(null);
    setApproveNames("");
    await load();
    onQuotesChanged();
  };

  const handleDelete = async (id: string) => {
    await deleteSuggestion(id);
    await load();
  };

  const handleDeleteQuote = async (id: string) => {
    await deleteQuote(id);
    await load();
    onQuotesChanged();
  };

  const handleEditSave = async (id: string) => {
    const names = editNames.split("\n").filter((n) => n.trim());
    await updateQuote(id, editText, names);
    setEditingId(null);
    await load();
    onQuotesChanged();
  };

  const handleAddNew = async () => {
    if (!newText.trim()) return;
    const names = newNames.split("\n").filter((n) => n.trim());
    await addQuote(newText, names);
    setNewText("");
    setNewNames("");
    setShowAddNew(false);
    await load();
    onQuotesChanged();
  };

  const renderLines = (lines: QuoteLine[]) => (
    <div className="text-sm">
      {lines.map((l, i) => (
        <p key={i}><span className="font-bold">{l.speaker}:</span> {l.text}</p>
      ))}
    </div>
  );

  return (
    <div className="mt-8">
      <hr className="border-foreground mb-6" />

      {/* PENDING SUGGESTIONS */}
      <h2 className="font-bold text-sm mb-4">PENDING SUGGESTIONS</h2>
      {suggestions.length === 0 && <p className="text-sm mb-6">none</p>}
      {suggestions.map((sug) => (
        <div key={sug.id} className="mb-4 text-sm">
          {renderLines(sug.parsed_speakers as QuoteLine[])}
          <p className="text-muted-foreground">({sug.speaker_count} speakers)</p>
          {approveId === sug.id ? (
            <div className="mt-2">
              <label className="block mb-1">character names (one per line):</label>
              <textarea
                value={approveNames}
                onChange={(e) => setApproveNames(e.target.value)}
                rows={3}
                className="w-full max-w-[300px] border border-foreground bg-background p-1 text-sm mb-2"
              />
              <div className="flex gap-2">
                <button onClick={() => handleApprove(sug)} className="hover:underline cursor-pointer">[save]</button>
                <button onClick={() => setApproveId(null)} className="hover:underline cursor-pointer">[cancel]</button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2 mt-1">
              <button onClick={() => { setApproveId(sug.id); setApproveNames(""); }} className="hover:underline cursor-pointer">[approve]</button>
              <button onClick={() => handleDelete(sug.id)} className="hover:underline cursor-pointer">[delete]</button>
            </div>
          )}
        </div>
      ))}

      <hr className="border-foreground my-6" />

      {/* MANAGE QUOTES */}
      <h2 className="font-bold text-sm mb-4">MANAGE QUOTES</h2>
      <button onClick={() => setShowAddNew(!showAddNew)} className="text-sm hover:underline cursor-pointer mb-4 block">
        {showAddNew ? "[cancel]" : "add new"}
      </button>

      {showAddNew && (
        <div className="mb-6 text-sm">
          <textarea
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            rows={5}
            placeholder={"A: hello\nB: goodbye"}
            className="w-full border border-foreground bg-background p-2 text-sm mb-2"
          />
          <label className="block mb-1">character names (one per line):</label>
          <textarea
            value={newNames}
            onChange={(e) => setNewNames(e.target.value)}
            rows={3}
            className="w-full max-w-[300px] border border-foreground bg-background p-1 text-sm mb-2"
          />
          <button onClick={handleAddNew} className="hover:underline cursor-pointer">[save]</button>
        </div>
      )}

      {allQuotes.length === 0 && <p className="text-sm">no quotes</p>}
      {allQuotes.map((q) => (
        <div key={q.id} className="mb-4 text-sm">
          {editingId === q.id ? (
            <div>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={5}
                className="w-full border border-foreground bg-background p-2 text-sm mb-2"
              />
              <label className="block mb-1">character names (one per line):</label>
              <textarea
                value={editNames}
                onChange={(e) => setEditNames(e.target.value)}
                rows={3}
                className="w-full max-w-[300px] border border-foreground bg-background p-1 text-sm mb-2"
              />
              <div className="flex gap-2">
                <button onClick={() => handleEditSave(q.id)} className="hover:underline cursor-pointer">[save]</button>
                <button onClick={() => setEditingId(null)} className="hover:underline cursor-pointer">[cancel]</button>
              </div>
            </div>
          ) : (
            <>
              {renderLines(q.formatted_quote)}
              <div className="flex gap-2 mt-1">
                <button
                  onClick={() => { setEditingId(q.id); setEditText(q.raw_text); setEditNames((q.character_names || []).join("\n")); }}
                  className="hover:underline cursor-pointer"
                >[edit]</button>
                <button onClick={() => handleDeleteQuote(q.id)} className="hover:underline cursor-pointer">[delete]</button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
};

export default AdminPanel;
