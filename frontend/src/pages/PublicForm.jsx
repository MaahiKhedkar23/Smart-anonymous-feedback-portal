// src/pages/PublicForm.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { QrCode } from "lucide-react";

const API_BASE = process.env.REACT_APP_API_BASE;

export default function PublicForm() {
  const { formId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0); // 0..sections.length-1
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/forms/${formId}`);
        if (!res.ok) throw new Error("Form not found");
        const data = await res.json();
        setForm(data);
        setLoading(false);
      } catch (e) {
        setError(e.message);
        setLoading(false);
      }
    }
    load();
  }, [formId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-white">Loading...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-400">Error: {error}</div>;
  if (!form) return null;

  const section = form.sections[step];

  const setAnswer = (qId, value) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
  };

  const validateStep = () => {
    // ensure required questions answered
    for (const q of section.questions) {
      if (q.required && (answers[q.id] === undefined || answers[q.id] === "")) {
        return false;
      }
    }
    return true;
  };

  const handleNext = async () => {
    if (!validateStep()) {
      alert("Please answer the required questions.");
      return;
    }
    if (step < form.sections.length - 1) {
      setStep(s => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    // last step -> submit
    setSubmitting(true);
    try {
      const payload = {
        formId: form.id,
        answers: answers,
        meta: { submittedFrom: "public_form" },
      };
      const res = await fetch(`${API_BASE}/forms/${form.id}/responses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to submit");
      setSubmitted(true);
    } catch (e) {
      alert("Submission failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderQuestion = (q) => {
    if (q.type === "rating") {
      const current = answers[q.id] || null;
      return (
        <div className="flex gap-3 mt-2">
          {[1,2,3,4,5].map(n => (
            <button
              key={n}
              onClick={() => setAnswer(q.id, n)}
              className={`w-12 h-12 rounded-lg border flex items-center justify-center transition ${
                current === n ? "bg-[#6B8CFF] text-white border-[#6B8CFF]" : "bg-white/5 text-white border-white/10"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      );
    } else if (q.type === "mcq") {
      const current = answers[q.id] || "";
      return (
        <div className="mt-2 space-y-2">
          {q.options?.map((opt, idx) => (
            <label key={idx} className="flex items-center gap-3 text-white/90">
              <input
                type="radio"
                name={q.id}
                checked={current === opt}
                onChange={() => setAnswer(q.id, opt)}
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      )
    } else {
      return (
        <textarea
          rows={4}
          value={answers[q.id] || ""}
          onChange={(e) => setAnswer(q.id, e.target.value)}
          className="w-full p-3 rounded-md bg-white/5 border border-white/10 text-white"
        />
      )
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#05050b] via-[#07102a] to-[#020018]">
        <div className="w-full max-w-3xl mx-4 p-10 rounded-2xl bg-white/6 border border-white/8 text-white text-center">
          <h2 className="text-2xl font-semibold mb-4">Thank you — your response has been recorded</h2>
          <p className="text-white/70 mb-6">You will be redirected to homepage shortly.</p>
          <Button onClick={() => navigate("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-gradient-to-br from-[#05050b] via-[#07102a] to-[#020018]">
      <div className="w-full max-w-3xl">
        <div className="p-8 rounded-2xl bg-white/6 border border-white/8 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-white">{form.title}</h1>
              <p className="text-sm text-white/60 mt-1">Section {step+1} of {form.sections.length}: {section.title}</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-white/60 block">Secure · Anonymous</span>
            </div>
          </div>

          <div className="space-y-4">
            {section.questions.map((q, qi) => (
              <div key={q.id} className="py-3">
                <Label className="text-white/90">{qi+1}. {q.text} {q.required && <span className="text-amber-400">*</span>}</Label>
                {renderQuestion(q)}
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-white/60">
              <span>{form.title}</span>
            </div>
            <div className="flex gap-3">
              {step > 0 && (
                <Button variant="outline" onClick={() => setStep(s => s - 1)}>
                  Previous
                </Button>
              )}
              <Button onClick={handleNext} className="bg-[#6B8CFF] hover:bg-[#5a76e6] text-white">
                { step < form.sections.length - 1 ? "Next" : (submitting ? "Submitting..." : "Submit") }
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
