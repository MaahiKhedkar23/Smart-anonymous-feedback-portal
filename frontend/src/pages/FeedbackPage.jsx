import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, MessageSquare, ShieldCheck } from "lucide-react";
import { Button } from "../components/ui/button";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:8000/api";

export default function FeedbackPage() {
  const [text, setText] = useState("");
  const [rating, setRating] = useState("");
  const [receiptCode, setReceiptCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copyError, setCopyError] = useState("");
  const [statusCode, setStatusCode] = useState("");
  const [statusResult, setStatusResult] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState("");

  const submitFeedback = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = { text };
      if (rating) payload.rating = Number(rating);

      const response = await fetch(`${API_BASE}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Unable to submit feedback.");
      }
      if (!result.receipt_code) {
        throw new Error("The server did not return a receipt code.");
      }
      setReceiptCode(result.receipt_code);
    } catch (submitError) {
      setError(submitError.message || "Unable to submit feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyReceiptCode = async () => {
    try {
      await navigator.clipboard.writeText(receiptCode);
      setCopied(true);
      setCopyError("");
    } catch {
      setCopied(false);
      setCopyError("Clipboard access is unavailable. Select and copy the receipt code above.");
    }
  };

  const lookupStatus = async (event) => {
    event.preventDefault();
    const code = statusCode.trim();
    if (!code) {
      setStatusError("Enter your receipt code.");
      return;
    }

    setStatusLoading(true);
    setStatusError("");
    setStatusResult(null);
    try {
      const response = await fetch(
        `${API_BASE}/feedback/status/${encodeURIComponent(code)}`,
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Unable to look up this receipt.");
      }
      setStatusResult(result);
    } catch (lookupError) {
      setStatusError(lookupError.message || "Unable to look up this receipt.");
    } finally {
      setStatusLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 py-12 text-white">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="text-sm text-blue-200 hover:text-white">
          ← FeedbackAI home
        </Link>

        <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl sm:p-9">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/20 p-3 text-blue-200">
              <MessageSquare aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Share anonymous feedback</h1>
              <p className="mt-1 text-sm text-slate-300">
                Your feedback is analyzed without asking for your identity.
              </p>
            </div>
          </div>

          {receiptCode ? (
            <div className="space-y-5" aria-live="polite">
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-5">
                <div className="flex items-center gap-2 font-semibold text-emerald-200">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  Feedback submitted
                </div>
                <p className="mt-2 text-sm text-slate-200">
                  Save this receipt code to check your feedback status later. Anyone with the code can view its status and any admin response.
                </p>
              </div>
              <label htmlFor="receipt-code" className="block text-sm font-medium text-slate-200">
                Anonymous receipt code
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="receipt-code"
                  readOnly
                  value={receiptCode}
                  className="min-w-0 flex-1 rounded-md border border-white/15 bg-slate-950/70 px-3 py-2 font-mono text-sm text-white"
                />
                <Button type="button" onClick={copyReceiptCode} className="bg-blue-600 hover:bg-blue-700">
                  {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  {copied ? "Copied" : "Copy receipt code"}
                </Button>
              </div>
              {copyError && <p className="text-sm text-amber-200" role="alert">{copyError}</p>}
              <p className="text-xs text-slate-400">
                Keep this code private; it is the only way to look up this submission.
              </p>
            </div>
          ) : (
            <form onSubmit={submitFeedback} className="space-y-5">
              <div>
                <label htmlFor="feedback-text" className="mb-2 block text-sm font-medium text-slate-200">
                  Your feedback
                </label>
                <textarea
                  id="feedback-text"
                  required
                  minLength={1}
                  maxLength={5000}
                  rows={6}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="What would you like us to know?"
                  className="w-full rounded-md border border-white/15 bg-slate-950/70 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
                />
                <div className="mt-1 text-right text-xs text-slate-400">{text.length}/5000</div>
              </div>
              <div>
                <label htmlFor="feedback-rating" className="mb-2 block text-sm font-medium text-slate-200">
                  Rating (optional)
                </label>
                <select
                  id="feedback-rating"
                  value={rating}
                  onChange={(event) => setRating(event.target.value)}
                  className="w-full rounded-md border border-white/15 bg-slate-950 px-3 py-2 text-white"
                >
                  <option value="">No rating</option>
                  {[1, 2, 3, 4, 5].map((score) => (
                    <option key={score} value={score}>{score} / 5</option>
                  ))}
                </select>
              </div>
              {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
              <Button type="submit" disabled={submitting} className="w-full bg-blue-600 hover:bg-blue-700">
                {submitting ? "Submitting…" : "Submit feedback"}
              </Button>
              <p className="text-xs leading-relaxed text-slate-400">
                Avoid including details that could identify you. If AI analysis is enabled, the feedback text is sent to the configured provider.
              </p>
            </form>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl sm:p-8">
          <h2 className="text-xl font-semibold">Check feedback status</h2>
          <p className="mt-2 text-sm text-slate-300">
            Enter the anonymous receipt code you received after submitting feedback.
          </p>
          <form onSubmit={lookupStatus} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="status-receipt-code" className="sr-only">Receipt code</label>
            <input
              id="status-receipt-code"
              autoComplete="off"
              value={statusCode}
              onChange={(event) => setStatusCode(event.target.value)}
              placeholder="Paste receipt code"
              className="min-w-0 flex-1 rounded-md border border-white/15 bg-slate-950/70 px-3 py-2 font-mono text-sm text-white placeholder:text-slate-500"
            />
            <Button type="submit" disabled={statusLoading} className="bg-blue-600 hover:bg-blue-700">
              {statusLoading ? "Checking…" : "Check status"}
            </Button>
          </form>
          {statusError && <p className="mt-3 text-sm text-red-300" role="alert">{statusError}</p>}
          {statusResult && (
            <div className="mt-4 rounded-lg border border-blue-300/20 bg-blue-400/10 p-4" aria-live="polite">
              <p className="font-medium text-blue-100">
                Current status: <span className="capitalize">{statusResult.status}</span>
              </p>
              {statusResult.admin_response ? (
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-200">
                  <span className="font-medium">Admin response: </span>
                  {statusResult.admin_response}
                </p>
              ) : (
                <p className="mt-2 text-sm text-slate-300">There is no admin response yet.</p>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
