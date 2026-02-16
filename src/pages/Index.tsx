import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { fetchQuotes, type Quote, type QuoteLine } from "@/lib/quotes";
import AdminPanel from "@/components/AdminPanel";
import PasswordModal from "@/components/PasswordModal";

const ADMIN_PASSWORD = "incorrect2024";

const Index = () => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [currentQuote, setCurrentQuote] = useState<Quote | null>(null);
  const [speakerFilter, setSpeakerFilter] = useState("any");
  const [namesText, setNamesText] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [generated, setGenerated] = useState(false);

  const loadQuotes = useCallback(async () => {
    try {
      const data = await fetchQuotes(speakerFilter);
      setQuotes(data);
    } catch (e) {
      console.error(e);
    }
  }, [speakerFilter]);

  useEffect(() => {
    loadQuotes();
  }, [loadQuotes]);

  const generateQuote = async () => {
    setLoading(true);
    try {
      const data = await fetchQuotes(speakerFilter);
      setQuotes(data);
      if (data.length > 0) {
        const random = data[Math.floor(Math.random() * data.length)];
        setCurrentQuote(random);
      } else {
        setCurrentQuote(null);
      }
      setGenerated(true);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const getReplacedName = (originalName: string, characterNames: string[], userNames: string[]): string => {
    const idx = characterNames.indexOf(originalName);
    if (idx !== -1 && idx < userNames.length && userNames[idx].trim() !== "") {
      return userNames[idx].trim();
    }
    return originalName;
  };

  const renderQuote = () => {
    if (!generated) return null;
    if (!currentQuote) {
      return <p>no quotes yet. <Link to="/submit" className="underline">submit one?</Link></p>;
    }

    const userNames = namesText.split("\n").filter((n) => n.trim() !== "");
    const lines = currentQuote.formatted_quote as QuoteLine[];
    const charNames = currentQuote.character_names || [];

    return (
      <div className="mt-8">
        {lines.map((line, i) => {
          const displayName = getReplacedName(line.speaker, charNames, userNames);
          return (
            <p key={i} className="mb-1">
              <span className="font-bold">{displayName}:</span> {line.text}
            </p>
          );
        })}
      </div>
    );
  };

  const handleAdminClick = () => {
    if (isAdmin) return;
    setShowPasswordModal(true);
  };

  const handlePasswordSubmit = (password: string) => {
    if (password === ADMIN_PASSWORD) {
      setIsAdmin(true);
      setShowPasswordModal(false);
    }
    return password === ADMIN_PASSWORD;
  };

  return (
    <div className="min-h-screen p-[20px] md:p-[50px] flex justify-center">
      <div className="w-full max-w-[800px] border border-foreground p-8 md:p-12 relative">
        {/* Title */}
        <h1 className="text-lg font-bold mb-8">Incorrect Quote Generator</h1>

        {/* Speaker Count Selector */}
        <div className="mb-6">
          <select
            value={speakerFilter}
            onChange={(e) => setSpeakerFilter(e.target.value)}
            className="border border-foreground bg-background text-foreground px-2 py-1 text-sm cursor-pointer"
          >
            <option value="any">any</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5+">5+</option>
          </select>
        </div>

        {/* Generate Button */}
        <div className="mb-8">
          <button
            onClick={generateQuote}
            disabled={loading}
            className="border border-foreground bg-background text-foreground px-4 py-1 text-sm cursor-pointer hover:bg-foreground hover:text-background transition-colors"
          >
            {loading ? "..." : "get quote"}
          </button>
        </div>

        {/* Name Replacement Field */}
        <div className="mb-8">
          <label className="block text-sm mb-2">
            replace A, B, C with names (one per line):
          </label>
          <textarea
            value={namesText}
            onChange={(e) => setNamesText(e.target.value)}
            placeholder={"Mario\nLuigi\nPeach"}
            rows={4}
            className="w-full max-w-[400px] border border-foreground bg-background text-foreground p-2 text-sm resize-vertical"
          />
        </div>

        {/* Quote Display */}
        {renderQuote()}

        {/* Admin Panel */}
        {isAdmin && (
          <AdminPanel onQuotesChanged={loadQuotes} />
        )}

        {/* Bottom row: admin trigger left, submit right */}
        <div className="flex justify-between items-end mt-12">
          <span
            onClick={handleAdminClick}
            className="text-sm cursor-default select-none"
          >
            {isAdmin ? "admin" : "a"}
          </span>
          <Link to="/submit" className="text-sm hover:underline">
            submit quote
          </Link>
        </div>

        {/* Password Modal */}
        {showPasswordModal && (
          <PasswordModal
            onSubmit={handlePasswordSubmit}
            onCancel={() => setShowPasswordModal(false)}
          />
        )}
      </div>
    </div>
  );
};

export default Index;
