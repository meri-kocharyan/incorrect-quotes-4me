import { useState } from "react";
import { Link } from "react-router-dom";
import { submitSuggestion } from "@/lib/quotes";

const SubmitQuote = () => {
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!text.trim()) {
      setError("please enter a quote");
      return;
    }
    setError("");
    try {
      await submitSuggestion(text);
      setSubmitted(true);
    } catch (e) {
      console.error(e);
      setError("something went wrong. try again.");
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen p-[20px] md:p-[50px] flex justify-center">
        <div className="w-full max-w-[800px] border border-foreground p-8 md:p-12">
          <p className="mb-4">thank you — quote sent for review</p>
          <Link to="/" className="text-sm hover:underline">← back</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-[20px] md:p-[50px] flex justify-center">
      <div className="w-full max-w-[800px] border border-foreground p-8 md:p-12">
        <h1 className="text-lg font-bold mb-6">submit a quote</h1>

        <div className="mb-4 text-sm leading-relaxed">
          <p className="mb-2">Enter your quote using this format:</p>
          <p className="mb-1">CharacterName: dialogue line</p>
          <p className="mb-1">CharacterName: dialogue line</p>
          <p className="mb-4">Example:</p>
          <div className="mb-4 pl-4 border-l border-foreground">
            <p>A: *does something*</p>
            <p>B: *looks at hidden camera*</p>
            <p>B: see what i have to deal with every day??</p>
          </div>
          <p className="text-muted-foreground">(Character names will be automatically detected. Lines starting with same name will be grouped.)</p>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={12}
          placeholder={"A: hello\nB: goodbye"}
          className="w-full border border-foreground bg-background text-foreground p-3 text-sm resize-vertical mb-4"
        />

        {error && <p className="text-sm mb-4">{error}</p>}

        <div className="flex justify-between items-center">
          <Link to="/" className="text-sm hover:underline">← back</Link>
          <button
            onClick={handleSubmit}
            className="border border-foreground bg-background text-foreground px-4 py-1 text-sm cursor-pointer hover:bg-foreground hover:text-background transition-colors"
          >
            submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubmitQuote;
