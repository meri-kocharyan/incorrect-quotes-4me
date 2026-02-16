import { useState } from "react";

interface PasswordModalProps {
  onSubmit: (password: string) => boolean;
  onCancel: () => void;
}

const PasswordModal = ({ onSubmit, onCancel }: PasswordModalProps) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = () => {
    const result = onSubmit(password);
    if (!result) {
      setError(true);
      setTimeout(onCancel, 2000);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: "rgba(255,255,255,0.8)" }}>
      <div className="border border-foreground bg-background p-6 text-sm">
        {error ? (
          <p>incorrect</p>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-4">
              <label>password:</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                className="border border-foreground bg-background px-2 py-1"
                autoFocus
              />
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleSubmit}
                className="border border-foreground bg-background px-3 py-1 cursor-pointer hover:bg-foreground hover:text-background transition-colors"
              >
                submit
              </button>
              <button onClick={onCancel} className="hover:underline cursor-pointer">
                cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PasswordModal;
