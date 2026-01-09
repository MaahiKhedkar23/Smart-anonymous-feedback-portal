// src/pages/FormBuilder.jsx
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";
import { Brain, ArrowLeft, Send, Copy, Share2, QrCode, X } from "lucide-react";
import { sectors, sectorTemplates } from "../mock";
import { toast } from "sonner";

/**
 * FormBuilder
 * - Uses REACT_APP_BACKEND_URL from .env (falls back to localhost)
 * - Sends payload: { title, sector, sections } to POST /api/forms
 * - Expects backend to return saved form with id and shareLink (e.g. "/f/{id}")
 */

const API_BASE = process.env.REACT_APP_API_BASE;


const FormBuilder = () => {
  const { sector } = useParams();
  const navigate = useNavigate();

  // chat flow
  const [stage, setStage] = useState(1); // 1: ask title, 2: question type, 3: sentiment, 4: generate
  const [chatMessages, setChatMessages] = useState([]);
  const [userInput, setUserInput] = useState("");

  // form state
  const [formGenerated, setFormGenerated] = useState(false);
  const [formData, setFormData] = useState(null);
  const [answers, setAnswers] = useState({});

  // UI state
  const [showQR, setShowQR] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showSectionModal, setShowSectionModal] = useState(false);

  const chatAreaRef = useRef(null);
  const stageRef = useRef(stage); // to avoid stale closure
  stageRef.current = stage;

  const currentSector = sectors.find((s) => s.id === sector);

  // initial bot message when sector changes
  useEffect(() => {
    setChatMessages([
      {
        role: "bot",
        message: `Great! You've selected ${currentSector?.name}. Let's create your feedback form. What is the main purpose or title of this feedback form?`,
      },
    ]);
    setStage(1);
    setFormGenerated(false);
    setFormData(null);
    setAnswers({});
    setEditMode(false);
    setShowQR(false);
    setUserInput("");
  }, [sector]);

  // helper to push a bot message once
  const pushBotMessage = (msg) => {
    setChatMessages((prev) => [...prev, { role: "bot", ...msg }]);
  };

  // Stage-driven bot messages (only triggers when stage changes)
  useEffect(() => {
    // Avoid auto-firing right after initial setChatMessages above (we want to wait for user)
    if (stage === 2) {
      pushBotMessage({
        message: "What type of questions would you like to include?",
        options: ["Rating scales", "Text responses", "Multiple choice", "All of the above"],
      });
    } else if (stage === 3) {
      pushBotMessage({
        message: "Should the form include sentiment scoring?",
        options: ["Yes", "No"],
      });
    } else if (stage === 4) {
      pushBotMessage({ message: "Generating your customized form…" });
      // small delay for UX
      setTimeout(() => generateFormFromTemplate(), 900);
    }

  }, [stage]);

  // scroll down whenever messages change
  useEffect(() => {
    const area = chatAreaRef.current;
    if (!area) return;
    const t = setTimeout(() => {
      area.scrollTop = area.scrollHeight + 200;
    }, 60);
    return () => clearTimeout(t);
  }, [chatMessages]);

  // sending user message
  const handleSendMessage = () => {
    if (!userInput.trim()) return;
    const text = userInput.trim();
    setChatMessages((prev) => [...prev, { role: "user", message: text }]);

    // Progress stage machine
    if (stage === 1) setStage(2);
    else if (stage === 2) setStage(3);
    else if (stage === 3) setStage(4);
    // if stage >= 4, keep it

    console.log("➡️ AFTER SEND, CURRENT STAGE =", stage);
    

    setUserInput("");
  };

  // handle option button click (treat as message)
  const handleOptionClick = (opt) => {
    // push user message UI
    setChatMessages((prev) => [...prev, { role: "user", message: opt }]);
    // advance stage after a quick pause
    if (stageRef.current === 1) setStage(2);
    else if (stageRef.current === 2) setStage(3);
    else if (stageRef.current === 3) setStage(4);
  };

  // Generate form object from template + save to backend
  async function generateFormFromTemplate() {
    try {
      const template = sectorTemplates[sector] || { sections: [] };

      const formSections = (template.sections || []).map((section, sIdx) => ({
        id: `section-${sIdx + 1}`,
        title: section.title || `Section ${sIdx + 1}`,
        questions: (section.questions || []).map((q, qIdx) => ({
          id: `q${sIdx * 10 + qIdx + 1}`,
          text: q.text,
          type: q.type,
          options: q.options || [],
          required: q.type === "rating" || qIdx < 2,
        })),
      }));

      const payload = {
        title: chatMessages[1]?.message || "New Feedback Form",
        sector: sector,
        sections: formSections,
      };

      const res = await fetch(`${API_BASE}/forms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        // try to read text/json for a better error
        let msg = `Save failed (${res.status})`;
        try {
          const body = await res.json();
          msg = body?.detail || body?.message || JSON.stringify(body);
        } catch (e) {
          const t = await res.text().catch(() => null);
          if (t) msg = t;
        }
        throw new Error(msg);
      }

      const saved = await res.json();

      // backend returns a shareLink like "/f/{id}" — build full url
      const origin = window.location.origin;
      const publicUrl = saved.shareLink?.startsWith("http") ? saved.shareLink : `${origin}${saved.shareLink}`;

      const final = { ...saved, shareLink: publicUrl };
      setFormData(final);
      setFormGenerated(true);
      toast.success("Your form is ready and saved!");
      // ensure preview scrolls to top
      setTimeout(() => {
        const preview = document.getElementById("preview-area");
        if (preview) preview.scrollTop = 0;
      }, 150);
    } catch (err) {
      console.error("Failed to save form:", err);
      toast.error("Failed to save form");
      // keep the chat visible so user can retry
    }
  }

  // rating selection persisted in answers
  const selectRating = (qId, value) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
  };

  // copy share link
  const handleCopyLink = () => {
    if (!formData?.shareLink) return;
    navigator.clipboard.writeText(formData.shareLink);
    toast.success("Link copied!");
  };

  // editing helpers
  const toggleEditMode = () => setEditMode((v) => !v);

  const createSection = (type) => {
    // if no formData yet, initialize minimal structure
    if (!formData) {
      const start = {
        title: chatMessages[1]?.message || "New Feedback Form",
        sector,
        sections: [],
      };
      setFormData(start);
      setFormGenerated(true);
    }

    setFormData((prev) => {
      const nextIndex = (prev?.sections?.length || 0) + 1;
      const base = `section-${nextIndex}`;
      let questions = [];
      if (type === "rating") {
        questions = [{ id: `${base}-q1`, text: "Overall rating", type: "rating", required: true }];
      } else if (type === "mcq") {
        questions = [{ id: `${base}-q1`, text: "Choose one", type: "mcq", options: ["Option A", "Option B"], required: false }];
      } else {
        questions = [{ id: `${base}-q1`, text: "Your feedback", type: "text", required: false }];
      }
      return {
        ...prev,
        sections: [...(prev.sections || []), { id: base, title: `New Section ${nextIndex}`, questions }],
      };
    });

    setShowSectionModal(false);
    setEditMode(true);
  };

  const renameSection = (sectionId, newTitle) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === sectionId ? { ...s, title: newTitle } : s)),
    }));
  };

  const addQuestionToSection = (sectionId, qType) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => {
        if (s.id !== sectionId) return s;
        const newId = `${s.id}-q${(s.questions?.length || 0) + 1}`;
        const newQ =
          qType === "rating"
            ? { id: newId, text: "New rating question", type: "rating", required: false }
            : qType === "mcq"
            ? { id: newId, text: "New MCQ question", type: "mcq", options: ["A", "B"], required: false }
            : { id: newId, text: "New text question", type: "text", required: false };
        return { ...s, questions: [...(s.questions || []), newQ] };
      }),
    }));
    setEditMode(true);
  };

  const editQuestionText = (sectionId, qId, text) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, questions: s.questions.map((q) => (q.id === qId ? { ...q, text } : q)) } : s
      ),
    }));
  };

  const removeQuestion = (sectionId, qId) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, questions: s.questions.filter((q) => q.id !== qId) } : s
      ),
    }));
  };

  // UI base bubble style
  const bubbleBase = "max-w-[75%] px-5 py-4 rounded-2xl text-sm shadow-lg";

  // render
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-black to-black text-white pb-24">
      {/* NAV */}
      <nav className="fixed top-0 w-full bg-slate-900/60 backdrop-blur-xl border-b border-white/10 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Brain className="w-8 h-8 text-blue-400" />
            <span className="text-xl font-bold text-white">FeedbackAI</span>
          </div>
          <Button variant="ghost" className="text-white hover:text-blue-400" onClick={() => navigate("/dashboard")}>
            Dashboard
          </Button>
        </div>
      </nav>

      {/* BODY */}
      <div className="pt-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Button variant="ghost" className="text-white hover:text-blue-400" onClick={() => navigate("/create")}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>

            <div className="flex items-center gap-3">
              {formGenerated && (
                <>
                  <Button variant="ghost" className="text-white/80" onClick={() => toggleEditMode()}>
                    {editMode ? "Done Editing" : "Edit Form"}
                  </Button>
                  <Button onClick={() => setShowSectionModal(true)} className="bg-amber-600 hover:bg-amber-700 text-white">
                    + Add Section
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* CHAT */}
            <Card className="bg-white/[0.04] border border-white/10 backdrop-blur-xl rounded-3xl p-0 shadow-xl overflow-hidden">
              <div className="p-6 border-b border-white/10">
                <h2 className="text-2xl font-semibold text-white">AI Form Assistant</h2>
                <p className="text-white/60 mt-1 text-sm">Let's create your perfect form</p>
              </div>

              <div ref={chatAreaRef} className="h-[520px] overflow-y-auto p-6 space-y-6">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                    <div
                      className={`${bubbleBase} ${
                        msg.role === "bot"
                          ? "bg-white/10 border border-white/20 text-white"
                          : "bg-blue-600/40 border border-blue-500/40 text-white"
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.message}</div>

                      {msg.options && (
                        <div className="mt-3 space-y-2">
                          {msg.options.map((opt, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleOptionClick(opt)}
                              className="w-full px-3 py-2 rounded-lg border bg-white/5 border-white/20 text-white hover:bg-blue-600/40"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {!formGenerated && (
                <div className="border-t border-white/10 p-5 flex items-center gap-3 bg-white/5">
                  <Input
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                    placeholder="Type here..."
                    className="bg-white/5 border-white/20 text-white placeholder-white/40"
                  />
                  <Button onClick={handleSendMessage} className="bg-blue-600/70 hover:bg-blue-600 text-white">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </Card>

            {/* PREVIEW */}
            <Card id="preview-area" className="bg-white/[0.05] border border-white/10 rounded-3xl p-6 overflow-y-auto max-h-[720px]">
              <h2 className="text-xl font-bold mb-4 text-white">Form Preview</h2>

              {!formGenerated ? (
                <div className="text-center py-16 text-white/40">
                  <Brain className="w-14 h-14 mx-auto mb-4 opacity-40" />
                  Your form will appear here…
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="p-4 bg-white/10 border border-white/20 rounded-2xl text-white">
                    <h3 className="text-2xl font-semibold mb-1">{formData.title}</h3>
                    <p className="text-white/60 text-sm">Sector: {currentSector?.name}</p>
                    <p className="text-white/40 text-xs">
                      {formData.sections.length} sections · {formData.sections.reduce((a, s) => a + (s.questions?.length || 0), 0)} questions
                    </p>
                  </div>

                  {formData.sections.map((section, sIdx) => (
                    <div key={section.id} className="pb-4 border-b border-white/10">
                      <div className="flex items-start justify-between">
                        {editMode ? (
                          <input
                            value={section.title}
                            onChange={(e) => renameSection(section.id, e.target.value)}
                            className="bg-white/10 border border-white/20 text-white rounded-md p-2"
                          />
                        ) : (
                          <h4 className="text-lg font-semibold text-blue-300">
                            {sIdx + 1}. {section.title}
                          </h4>
                        )}

                        {editMode && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => addQuestionToSection(section.id, "text")}>+ Text</Button>
                            <Button size="sm" variant="outline" onClick={() => addQuestionToSection(section.id, "rating")}>+ Rating</Button>
                            <Button size="sm" variant="outline" onClick={() => addQuestionToSection(section.id, "mcq")}>+ MCQ</Button>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 space-y-4 pl-2">
                        {section.questions.map((q, qIdx) => (
                          <div key={q.id}>
                            <Label className="text-white/90 font-medium text-sm">
                              {qIdx + 1}.{" "}
                              {editMode ? (
                                <input
                                  value={q.text}
                                  onChange={(e) => editQuestionText(section.id, q.id, e.target.value)}
                                  className="bg-white/10 border border-white/30 text-white rounded-md p-1"
                                />
                              ) : (
                                q.text
                              )}
                              {q.required && <span className="text-amber-400 ml-1">*</span>}
                            </Label>

                            {q.type === "rating" && (
                              <div className="flex gap-2 mt-2">
                                {[1, 2, 3, 4, 5].map((n) => {
                                  const selected = answers[q.id] === n;
                                  return (
                                    <button
                                      key={n}
                                      onClick={() => selectRating(q.id, n)}
                                      className={`w-10 h-10 rounded-md flex items-center justify-center border
                                        ${selected
                                          ? "bg-blue-500 text-white border-blue-500"
                                          : "bg-white/10 text-white/60 border-white/20 hover:bg-blue-500/40"
                                        }`}
                                    >
                                      {n}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {q.type === "text" && (
                              <textarea className="w-full mt-2 p-3 bg-white/10 border border-white/20 text-white rounded-lg" />
                            )}

                            {q.type === "mcq" && (
                              <div className="mt-2 space-y-2">
                                {(q.options || []).map((opt, i) => (
                                  <label key={i} className="flex items-center gap-2 text-white/80">
                                    <input type="radio" name={q.id} />
                                    <span>{opt}</span>
                                  </label>
                                ))}
                              </div>
                            )}

                            {editMode && (
                              <Button size="sm" variant="destructive" className="mt-2" onClick={() => removeQuestion(section.id, q.id)}>
                                Remove
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* share */}
                  <div className="pt-6 space-y-4">
                    <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                      <p className="text-green-300 font-medium">Share your form:</p>
                      <div className="flex gap-2 mt-2">
                        <Input value={formData.shareLink} readOnly className="bg-white/10 border-white/20 text-white" />
                        <Button onClick={handleCopyLink} className="bg-green-600/70 hover:bg-green-600 text-white">
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={() => setShowQR(true)} variant="outline" className="border-white/30 text-white flex-1">
                        <QrCode className="w-4 h-4 mr-2" /> QR Code
                      </Button>
                      <Button className="bg-blue-600/80 hover:bg-blue-600 text-white flex-1">
                        <Share2 className="w-4 h-4 mr-2" /> Share
                      </Button>
                    </div>

                    {showQR && (
                      <div className="bg-white/10 border border-white/20 p-6 rounded-xl text-center">
                        <div className="w-48 h-48 mx-auto bg-white/5 border border-white/20 rounded-lg flex items-center justify-center">
                          <QrCode className="w-24 h-24 text-white/80" />
                        </div>
                        <p className="text-xs text-white/60 mt-2">{formData.shareLink}</p>
                      </div>
                    )}

                    <Button className="w-full bg-amber-600/70 hover:bg-amber-600 text-white mt-4" onClick={() => navigate("/dashboard")}>
                      Save & Go to Dashboard
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* ADD SECTION MODAL */}
      {showSectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSectionModal(false)} />

          <div className="relative z-50 w-full max-w-xl mx-4 bg-white/10 border border-white/20 rounded-2xl p-6 backdrop-blur-lg shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-white text-lg font-semibold">Choose Section Type</h3>
              <button onClick={() => setShowSectionModal(false)} className="text-white/60 hover:text-white">
                <X />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <button onClick={() => createSection("rating")} className="p-4 bg-white/10 border border-white/20 rounded-xl hover:bg-blue-600/40 text-white">Rating</button>
              <button onClick={() => createSection("mcq")} className="p-4 bg-white/10 border border-white/20 rounded-xl hover:bg-blue-600/40 text-white">MCQ</button>
              <button onClick={() => createSection("text")} className="p-4 bg-white/10 border border-white/20 rounded-xl hover:bg-blue-600/40 text-white">Text</button>
            </div>

            <div className="flex justify-end mt-6">
              <Button variant="ghost" onClick={() => setShowSectionModal(false)} className="text-white/70 hover:text-white">Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormBuilder;
