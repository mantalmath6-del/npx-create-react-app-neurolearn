import { useState, useRef } from "react";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

const COLORS = {
  bg: "#0A0A0F", bgCard: "#13131A", bgCard2: "#1C1C28",
  border: "rgba(255,255,255,0.08)", text: "#F1F0FF", textMuted: "#9898B8",
};

const EXAMS = ["JEE Main","JEE Advanced","NEET","UPSC","SSC","Boards"];
const EXAM_COLORS = ["#4F46E5","#7C3AED","#10B981","#F97316","#F59E0B","#06B6D4"];
const EXAM_ICONS = ["⚛️","🔬","🧬","🏛️","📋","📚"];
const EXAM_SUBJECTS = {
  "JEE Main": ["Physics","Chemistry","Mathematics"],
  "JEE Advanced": ["Physics","Chemistry","Mathematics"],
  "NEET": ["Physics","Chemistry","Biology"],
  "UPSC": ["History","Polity","Geography","Economy","Current Affairs"],
  "SSC": ["Quantitative Aptitude","Reasoning","English","GK"],
  "Boards": ["Physics","Chemistry","Mathematics","Biology","English"],
};

const SAMPLE_REELS = [
  { id:1, exam:"JEE Main", subject:"Physics", topic:"Newton's Laws", duration:"45 sec", difficulty:"Medium",
    content:"Newton's 3 Laws govern all motion:\n\n• **1st Law**: An object stays at rest or in motion unless acted upon by an external force (Inertia)\n\n• **2nd Law**: F = ma — Force equals mass times acceleration\n\n• **3rd Law**: For every action, there's an equal and opposite reaction",
    keyPoints:["F = ma","Inertia","Action-Reaction"], quiz:{q:"A 5kg object accelerates at 3 m/s². What force acts on it?", opts:["5N","10N","15N","20N"], ans:2}, xp:10, color:"#4F46E5" },
  { id:2, exam:"NEET", subject:"Biology", topic:"Cell Division: Mitosis", duration:"60 sec", difficulty:"Hard",
    content:"Mitosis produces 2 identical daughter cells:\n\n• **Prophase**: Chromosomes condense, spindle forms\n• **Metaphase**: Chromosomes align at the cell's equator\n• **Anaphase**: Sister chromatids separate toward poles\n• **Telophase**: Nuclear envelope reforms\n• **Cytokinesis**: Cytoplasm divides",
    keyPoints:["PMAT stages","2 daughter cells","Diploid to Diploid"], quiz:{q:"How many daughter cells does mitosis produce?", opts:["1","2","4","8"], ans:1}, xp:15, color:"#10B981" },
  { id:3, exam:"UPSC", subject:"Polity", topic:"Fundamental Rights", duration:"50 sec", difficulty:"Easy",
    content:"Part III of the Indian Constitution (Articles 12–35) guarantees:\n\n• **Art 14**: Right to Equality\n• **Art 19**: Right to Freedom (6 freedoms)\n• **Art 21**: Right to Life & Personal Liberty\n• **Art 25**: Freedom of Religion\n• **Art 32**: Right to Constitutional Remedies",
    keyPoints:["Part III","Articles 12-35","6 categories"], quiz:{q:"Which article is called the 'Heart and Soul' of the Constitution?", opts:["Art 14","Art 19","Art 21","Art 32"], ans:3}, xp:10, color:"#F97316" },
  { id:4, exam:"JEE Main", subject:"Chemistry", topic:"Mole Concept", duration:"40 sec", difficulty:"Medium",
    content:"The Mole is Chemistry's counting unit:\n\n• **1 mole** = 6.022 × 10²³ particles (Avogadro's number)\n• **Molar Mass**: Mass of 1 mole in grams\n• **Molarity**: Moles per litre of solution\n\n**Formula**: n = m/M = N/Nₐ = V/22.4 (at STP)",
    keyPoints:["6.022×10²³","n = m/M","22.4L at STP"], quiz:{q:"Avogadro's number equals?", opts:["6.022×10²¹","6.022×10²³","6.022×10²⁵","6.022×10¹⁸"], ans:1}, xp:10, color:"#7C3AED" },
  { id:5, exam:"SSC", subject:"Quantitative Aptitude", topic:"Percentage Tricks", duration:"35 sec", difficulty:"Easy",
    content:"Master percentage calculations fast:\n\n• **x% of y** = y% of x (commutative trick)\n• **% increase**: (New-Old)/Old × 100\n• **Successive %**: a+b+ab/100\n\n**Trick**: 16.67% = 1/6, 33.33% = 1/3, 12.5% = 1/8",
    keyPoints:["Successive % formula","Fraction equivalents","Quick mental math"], quiz:{q:"What is 16.67% of 120?", opts:["15","20","24","18"], ans:1}, xp:8, color:"#F59E0B" },
];

const STUDY_CHAPTERS = {
  "Physics": ["Units & Measurement","Kinematics","Laws of Motion","Work, Energy & Power","Rotational Motion","Gravitation","Waves & Oscillations","Thermodynamics","Electrostatics","Current Electricity","Optics"],
  "Chemistry": ["Atomic Structure","Chemical Bonding","Periodic Table","States of Matter","Thermodynamics","Equilibrium","Organic Chemistry Basics","Hydrocarbons","Coordination Compounds"],
  "Mathematics": ["Sets & Functions","Algebra","Calculus","Coordinate Geometry","Vectors & 3D","Probability","Statistics","Trigonometry"],
  "Biology": ["Cell Biology","Genetics","Evolution","Plant Physiology","Human Physiology","Ecology","Biotechnology","Reproduction"],
  "History": ["Ancient India","Medieval India","Modern India","World History"],
  "Polity": ["Constitution","Fundamental Rights","Parliament","Judiciary","Federalism"],
  "Geography": ["Physical Geography","Indian Geography","World Geography","Environment"],
  "Economy": ["Micro Economics","Macro Economics","Indian Economy","Budget & Finance"],
  "Current Affairs": ["National","International","Science & Tech","Sports & Awards"],
  "Quantitative Aptitude": ["Number System","Algebra","Geometry","Mensuration","Data Interpretation"],
  "Reasoning": ["Logical Reasoning","Verbal Reasoning","Non-Verbal Reasoning","Puzzles"],
  "English": ["Grammar","Vocabulary","Reading Comprehension","Writing Skills"],
  "GK": ["History","Geography","Science","Polity","Economy"],
};

const BADGES = [
  {icon:"🌱", name:"Seedling", desc:"First lesson", xp:0},
  {icon:"🔥", name:"Ignited", desc:"3-day streak", xp:50},
  {icon:"⚡", name:"Quick Learner", desc:"10 lessons", xp:150},
  {icon:"🏆", name:"Champion", desc:"First mock test", xp:300},
  {icon:"💎", name:"Diamond Mind", desc:"30-day streak", xp:1000},
];

// ─── API ──────────────────────────────────────────────────────────────────
async function callClaude(prompt, systemPrompt, maxTokens = 700) {
  const res = await fetch(ANTHROPIC_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: maxTokens,
      system: systemPrompt || "You are NeuroLearn AI, an expert Indian competitive exam tutor. Be concise, clear, and student-friendly.",
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || `HTTP ${res.status}`);
  }
  const data = await res.json();
  return data.content?.map((b) => b.text || "").join("") || "";
}

// ─── Small UI helpers ─────────────────────────────────────────────────────
function GlowButton({ children, onClick, color = "#4F46E5", size = "md", style = {}, disabled = false }) {
  const sz = size === "sm" ? { px: "12px", py: "7px", fs: "13px" } : size === "lg" ? { px: "28px", py: "14px", fs: "16px" } : { px: "18px", py: "10px", fs: "14px" };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: `linear-gradient(135deg,${color},${color}bb)`,
      border: "none", borderRadius: "12px", color: "#fff", fontWeight: 600,
      padding: `${sz.py} ${sz.px}`, fontSize: sz.fs, cursor: disabled ? "not-allowed" : "pointer",
      boxShadow: `0 0 18px ${color}40`, transition: "all .2s", opacity: disabled ? 0.5 : 1,
      letterSpacing: "0.3px", ...style,
    }}
      onMouseOver={e => { if (!disabled) e.currentTarget.style.transform = "translateY(-1px) scale(1.02)"; }}
      onMouseOut={e => { e.currentTarget.style.transform = ""; }}
    >{children}</button>
  );
}

function XPBar({ xp, maxXp = 100 }) {
  const pct = Math.min((xp / maxXp) * 100, 100);
  return (
    <div style={{ background: "rgba(255,255,255,0.07)", borderRadius: 99, height: 6, overflow: "hidden" }}>
      <div style={{ width: `${pct}%`, height: "100%", background: "linear-gradient(90deg,#4F46E5,#7C3AED,#06B6D4)", borderRadius: 99, transition: "width 1s ease" }} />
    </div>
  );
}

function Tag({ children, color = "#4F46E5" }) {
  return <span style={{ background: `${color}22`, color, borderRadius: 6, padding: "3px 8px", fontSize: 11, fontWeight: 600 }}>{children}</span>;
}

function Card({ children, style = {}, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: "16px", ...style,
      cursor: onClick ? "pointer" : "default", transition: "all .2s",
    }}
      onMouseOver={e => { if (onClick) e.currentTarget.style.borderColor = "rgba(79,70,229,0.4)"; }}
      onMouseOut={e => { if (onClick) e.currentTarget.style.borderColor = COLORS.border; }}
    >{children}</div>
  );
}

function RichText({ text }) {
  return (
    <>
      {text.split("\n").map((line, i) => {
        if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
        const parts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <div key={i} style={{ marginBottom: 5, color: COLORS.text, fontSize: 13, lineHeight: 1.65 }}>
            {parts.map((p, j) => j % 2 === 1 ? <strong key={j} style={{ color: "#a78bfa" }}>{p}</strong> : <span key={j}>{p}</span>)}
          </div>
        );
      })}
    </>
  );
}

// ─── REEL CARD ────────────────────────────────────────────────────────────
function ReelCard({ reel, onQuizAnswer, answered }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const diffColor = reel.difficulty === "Easy" ? "#10B981" : reel.difficulty === "Medium" ? "#F59E0B" : "#F43F5E";

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: "16px 16px 8px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -60, right: -60, width: 200, height: 200, borderRadius: "50%", background: `${reel.color}15`, filter: "blur(40px)", pointerEvents: "none" }} />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${reel.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
          {EXAM_ICONS[EXAMS.indexOf(reel.exam)] || "📖"}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.text }}>{reel.topic}</div>
          <div style={{ fontSize: 12, color: COLORS.textMuted }}>{reel.exam} · {reel.subject}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
          <Tag color={reel.color}>{reel.duration}</Tag>
          <Tag color={diffColor}>{reel.difficulty}</Tag>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, background: COLORS.bgCard2, borderRadius: 12, padding: "14px", overflow: "auto", border: `1px solid ${COLORS.border}` }}>
        <RichText text={reel.content} />
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${COLORS.border}` }}>
          <div style={{ fontSize: 12, color: reel.color, fontWeight: 600, marginBottom: 6 }}>⚡ Key Points</div>
          {reel.keyPoints.map((kp, i) => (
            <div key={i} style={{ display: "flex", gap: 6, marginBottom: 4 }}>
              <span style={{ color: reel.color, fontSize: 12 }}>→</span>
              <span style={{ fontSize: 13, color: COLORS.text }}>{kp}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Quiz */}
      {!showQuiz ? (
        <GlowButton onClick={() => setShowQuiz(true)} color={reel.color} style={{ marginTop: 10, width: "100%" }}>
          🧠 Quick Quiz +{reel.xp} XP
        </GlowButton>
      ) : (
        <div style={{ marginTop: 10, background: COLORS.bgCard2, borderRadius: 12, padding: 12, border: `1px solid ${COLORS.border}` }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, marginBottom: 8 }}>{reel.quiz.q}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            {reel.quiz.opts.map((opt, i) => {
              let bg = `${reel.color}15`;
              let borderClr = `${reel.color}33`;
              if (answered !== undefined) {
                if (i === reel.quiz.ans) { bg = "#10B98122"; borderClr = "#10B981"; }
                else if (i === answered) { bg = "#F43F5E22"; borderClr = "#F43F5E"; }
              }
              return (
                <button key={i} onClick={() => answered === undefined && onQuizAnswer(i)} style={{
                  background: bg, border: `1px solid ${borderClr}`, borderRadius: 8,
                  padding: "8px 10px", color: COLORS.text, fontSize: 12,
                  cursor: answered !== undefined ? "default" : "pointer", textAlign: "left", fontWeight: 500, transition: "all .2s",
                }}>{opt}</button>
              );
            })}
          </div>
          {answered !== undefined && (
            <div style={{ marginTop: 8, padding: "8px 10px", borderRadius: 8, background: answered === reel.quiz.ans ? "#10B98122" : "#F43F5E22", fontSize: 12, color: answered === reel.quiz.ans ? "#10B981" : "#F43F5E", fontWeight: 600 }}>
              {answered === reel.quiz.ans ? `✅ Correct! +${reel.xp} XP earned` : `❌ Correct: ${reel.quiz.opts[reel.quiz.ans]}`}
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", justifyContent: "space-around", marginTop: 10, paddingTop: 8, borderTop: `1px solid ${COLORS.border}` }}>
        {[
          { icon: liked ? "❤️" : "🤍", label: "Like", action: () => setLiked(!liked) },
          { icon: saved ? "🔖" : "📌", label: "Save", action: () => setSaved(!saved) },
          { icon: "📤", label: "Share", action: () => {} },
        ].map(a => (
          <button key={a.label} onClick={a.action} style={{ background: "none", border: "none", color: COLORS.textMuted, fontSize: 11, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            <span style={{ fontSize: 18 }}>{a.icon}</span>{a.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── AI LESSON GENERATOR ──────────────────────────────────────────────────
function AIGenerator({ onGenerated }) {
  const [topic, setTopic] = useState("");
  const [exam, setExam] = useState("JEE Main");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ msg: "", color: "#818CF8" });

  const setMsg = (msg, color = "#818CF8") => setStatus({ msg, color });

  const generate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setMsg("🧠 AI is crafting your lesson...");
    try {
      const prompt = `Create a micro-lesson for Indian students preparing for ${exam}.
Topic: ${topic}

Reply with ONLY a JSON object — no markdown fences, no preamble, nothing else.
Schema: {"topic":"string","subject":"string","duration":"45 sec","difficulty":"Easy|Medium|Hard","content":"string with **bold** and newlines","keyPoints":["str","str","str"],"quiz":{"q":"string","opts":["A","B","C","D"],"ans":0},"xp":10}
- content: 4-6 lines, use **bold** for key terms, use • for bullets
- ans: 0-based index of the correct option
- keyPoints: exactly 3 items`;

      setMsg("⚡ Generating...");
      const raw = await callClaude(
        prompt,
        "You are an expert Indian competitive exam tutor. Output ONLY raw JSON. No markdown code blocks, no explanation, no text before or after the JSON.",
        900,
      );

      // Robust cleaning: extract first {...} block
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("AI did not return valid JSON. Please try again.");
      const parsed = JSON.parse(match[0]);

      // Validate required fields
      if (!parsed.topic || !parsed.content || !parsed.quiz) throw new Error("Incomplete AI response. Please try again.");

      const examIdx = EXAMS.indexOf(exam);
      onGenerated({ ...parsed, id: Date.now(), exam, color: EXAM_COLORS[examIdx] || "#4F46E5" });
      setTopic("");
      setMsg("✅ Reel created! Check below.", "#10B981");
      setTimeout(() => setMsg(""), 3000);
    } catch (e) {
      setMsg(`⚠️ ${e.message}`, "#F43F5E");
    }
    setLoading(false);
  };

  return (
    <div style={{ background: COLORS.bgCard, borderRadius: 20, padding: 20, border: `1px solid ${COLORS.border}`, marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#4F46E5,#7C3AED)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>✨</div>
        <div>
          <div style={{ fontWeight: 700, color: COLORS.text, fontSize: 15 }}>AI Lesson Generator</div>
          <div style={{ fontSize: 12, color: COLORS.textMuted }}>Type any topic → instant reel</div>
        </div>
      </div>
      <select value={exam} onChange={e => setExam(e.target.value)} style={{ width: "100%", background: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: 10, color: COLORS.text, padding: "10px 12px", fontSize: 13, marginBottom: 10, outline: "none" }}>
        {EXAMS.map(e => <option key={e}>{e}</option>)}
      </select>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={topic} onChange={e => setTopic(e.target.value)} onKeyDown={e => e.key === "Enter" && !loading && generate()}
          placeholder="e.g., Photoelectric Effect, Krebs Cycle…"
          style={{ flex: 1, background: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: 10, color: COLORS.text, padding: "10px 12px", fontSize: 13, outline: "none", caretColor: "#818CF8" }} />
        <GlowButton onClick={generate} disabled={loading || !topic.trim()} color="#4F46E5">
          {loading ? "⏳" : "⚡"}
        </GlowButton>
      </div>
      {status.msg && (
        <div style={{ marginTop: 10, fontSize: 12, color: status.color, textAlign: "center", padding: "6px 10px", background: `${status.color}15`, borderRadius: 8, border: `1px solid ${status.color}33` }}>
          {status.msg}
        </div>
      )}
    </div>
  );
}

// ─── STUDY MATERIAL ───────────────────────────────────────────────────────
function StudyMaterial() {
  const [level, setLevel] = useState("exams");
  const [selectedExam, setSelectedExam] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [tab, setTab] = useState("notes");
  const [aiContent, setAiContent] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiError, setAiError] = useState("");

  const runAI = async (prompt, system) => {
    setLoadingAI(true); setAiContent(""); setAiError("");
    try {
      const txt = await callClaude(prompt, system, 900);
      setAiContent(txt);
    } catch (e) {
      setAiError(e.message);
    }
    setLoadingAI(false);
  };

  const genNotes = (chapter, subject) => runAI(
    `Generate structured study notes for "${chapter}" in ${subject} for Indian competitive exams.\nInclude:\n- Clear definitions with **bold** key terms\n- Key formulas\n- Important points as bullet list\n- Quick revision summary at the end\nBe concise, exam-focused, and accurate.`,
    "You are an expert Indian competitive exam tutor. Write clear, student-friendly notes."
  );

  const genQuestions = (chapter, subject) => runAI(
    `Generate 5 MCQ questions for "${chapter}" in ${subject} for Indian competitive exams.\nFor each question use this format:\nQ1. [question]\nA) [opt]  B) [opt]  C) [opt]  D) [opt]\nAnswer: [letter] — [brief explanation]\n\nMix Easy/Medium/Hard difficulties. Make questions exam-realistic.`,
    "You are an expert Indian competitive exam question paper setter."
  );

  const AIBlock = ({ onGenerate, label }) => (
    <div>
      {!aiContent && !loadingAI && !aiError && (
        <div style={{ textAlign: "center", padding: "30px 0" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✨</div>
          <div style={{ color: COLORS.text, fontWeight: 600, marginBottom: 8 }}>{label}</div>
          <div style={{ color: COLORS.textMuted, fontSize: 13, marginBottom: 16 }}>AI-powered content for {selectedChapter}</div>
          <GlowButton onClick={onGenerate} color="#4F46E5">Generate with AI</GlowButton>
        </div>
      )}
      {loadingAI && (
        <div style={{ textAlign: "center", padding: "40px 0", color: COLORS.textMuted }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>⚙️</div>
          <div>AI is generating...</div>
        </div>
      )}
      {aiError && (
        <div style={{ background: "#F43F5E11", border: "1px solid #F43F5E44", borderRadius: 10, padding: 14, textAlign: "center" }}>
          <div style={{ color: "#F43F5E", fontSize: 13, marginBottom: 10 }}>⚠️ {aiError}</div>
          <GlowButton onClick={onGenerate} color="#F43F5E" size="sm">Retry</GlowButton>
        </div>
      )}
      {aiContent && (
        <div style={{ background: COLORS.bgCard2, borderRadius: 12, padding: 14, border: `1px solid ${COLORS.border}` }}>
          <RichText text={aiContent} />
          <div style={{ marginTop: 12, borderTop: `1px solid ${COLORS.border}`, paddingTop: 10 }}>
            <GlowButton onClick={() => { setAiContent(""); setAiError(""); onGenerate(); }} color="#7C3AED" size="sm">🔄 Regenerate</GlowButton>
          </div>
        </div>
      )}
    </div>
  );

  if (level === "exams") return (
    <div style={{ padding: "0 16px" }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.text, marginBottom: 4 }}>Study Material</div>
        <div style={{ fontSize: 13, color: COLORS.textMuted }}>AI-powered notes, questions & mock tests</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {EXAMS.map((ex, i) => (
          <Card key={ex} onClick={() => { setSelectedExam(ex); setLevel("subjects"); }} style={{ textAlign: "center", padding: "20px 12px" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>{EXAM_ICONS[i]}</div>
            <div style={{ fontWeight: 700, color: COLORS.text, fontSize: 14, marginBottom: 4 }}>{ex}</div>
            <div style={{ fontSize: 11, color: EXAM_COLORS[i], fontWeight: 600 }}>{(EXAM_SUBJECTS[ex] || []).length} Subjects</div>
          </Card>
        ))}
      </div>
    </div>
  );

  if (level === "subjects") {
    const subjects = EXAM_SUBJECTS[selectedExam] || [];
    return (
      <div style={{ padding: "0 16px" }}>
        <button onClick={() => setLevel("exams")} style={{ background: "none", border: "none", color: COLORS.textMuted, fontSize: 13, cursor: "pointer", marginBottom: 16, padding: 0 }}>← Back</button>
        <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.text, marginBottom: 4 }}>{selectedExam}</div>
        <div style={{ fontSize: 13, color: COLORS.textMuted, marginBottom: 20 }}>Choose a subject</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {subjects.map((sub, i) => (
            <Card key={sub} onClick={() => { setSelectedSubject(sub); setLevel("chapters"); }} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px" }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${EXAM_COLORS[EXAMS.indexOf(selectedExam)]}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                {["📐", "⚗️", "🧬", "📊", "🏛️", "🌍", "💰", "📰", "📝", "🔤"][i % 10]}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: COLORS.text, fontSize: 14 }}>{sub}</div>
                <div style={{ fontSize: 12, color: COLORS.textMuted }}>{(STUDY_CHAPTERS[sub] || ["Various Topics"]).length} chapters</div>
              </div>
              <span style={{ color: COLORS.textMuted, fontSize: 18 }}>›</span>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (level === "chapters") {
    const chapters = STUDY_CHAPTERS[selectedSubject] || ["Introduction", "Core Concepts", "Advanced Topics", "Practice", "Revision"];
    return (
      <div style={{ padding: "0 16px" }}>
        <button onClick={() => setLevel("subjects")} style={{ background: "none", border: "none", color: COLORS.textMuted, fontSize: 13, cursor: "pointer", marginBottom: 16, padding: 0 }}>← Back</button>
        <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.text, marginBottom: 4 }}>{selectedSubject}</div>
        <div style={{ fontSize: 13, color: COLORS.textMuted, marginBottom: 20 }}>{selectedExam}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {chapters.map((ch, i) => (
            <Card key={ch} onClick={() => { setSelectedChapter(ch); setLevel("chapter"); setAiContent(""); setAiError(""); setTab("notes"); }} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px" }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(79,70,229,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, color: "#818CF8" }}>{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: COLORS.text, fontSize: 13 }}>{ch}</div>
                <div style={{ fontSize: 11, color: COLORS.textMuted }}>Notes · Questions · Mock Test</div>
              </div>
              <span style={{ color: COLORS.textMuted }}>›</span>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // chapter detail
  return (
    <div style={{ padding: "0 16px" }}>
      <button onClick={() => { setLevel("chapters"); setAiContent(""); setAiError(""); }} style={{ background: "none", border: "none", color: COLORS.textMuted, fontSize: 13, cursor: "pointer", marginBottom: 16, padding: 0 }}>← Back</button>
      <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.text, marginBottom: 16 }}>{selectedChapter}</div>

      <div style={{ display: "flex", background: COLORS.bgCard2, borderRadius: 12, padding: 4, marginBottom: 16 }}>
        {[["notes", "📝 Notes"], ["questions", "❓ Q&A"], ["mock", "🎯 Mock"]].map(([t, label]) => (
          <button key={t} onClick={() => { setTab(t); setAiContent(""); setAiError(""); }}
            style={{ flex: 1, padding: "8px 4px", borderRadius: 9, border: "none", fontSize: 12, fontWeight: 600, cursor: "pointer", background: tab === t ? "linear-gradient(135deg,#4F46E5,#7C3AED)" : "none", color: tab === t ? "#fff" : COLORS.textMuted, transition: "all .2s" }}>
            {label}
          </button>
        ))}
      </div>

      {tab === "notes" && <AIBlock onGenerate={() => genNotes(selectedChapter, selectedSubject)} label="AI-Powered Notes" />}
      {tab === "questions" && <AIBlock onGenerate={() => genQuestions(selectedChapter, selectedSubject)} label="Question Bank" />}
      {tab === "mock" && (
        <div style={{ textAlign: "center", padding: "30px 0" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🎯</div>
          <div style={{ color: COLORS.text, fontWeight: 600, marginBottom: 8 }}>Mock Test</div>
          <div style={{ color: COLORS.textMuted, fontSize: 13, marginBottom: 4 }}>20 Questions · 30 Minutes</div>
          <div style={{ color: COLORS.textMuted, fontSize: 12, marginBottom: 16 }}>Chapter: {selectedChapter}</div>
          <GlowButton onClick={() => { setTab("questions"); genQuestions(selectedChapter, selectedSubject); }} color="#10B981" size="lg">Start Mock Test</GlowButton>
        </div>
      )}
    </div>
  );
}

// ─── EXAM MODE ────────────────────────────────────────────────────────────
function ExamMode() {
  const [selected, setSelected] = useState(null);
  const [aiTip, setAiTip] = useState("");
  const [loadingTip, setLoadingTip] = useState(false);
  const [tipError, setTipError] = useState("");

  const getAITip = async (exam) => {
    if (selected === exam && aiTip) { setSelected(null); return; }
    setSelected(exam); setLoadingTip(true); setAiTip(""); setTipError("");
    try {
      const tip = await callClaude(
        `Give a powerful, practical exam strategy for ${exam} aspirants in India.\nInclude:\n- Top 3 most important chapters/topics to focus on right now\n- One proven daily study technique\n- One motivational insight specific to ${exam}\nBe direct, concise, and inspiring. Use **bold** for key terms.`,
        "You are an expert Indian competitive exam coach with 10+ years experience. Be specific and actionable.",
        500,
      );
      setAiTip(tip);
    } catch (e) {
      setTipError(e.message);
    }
    setLoadingTip(false);
  };

  const examDetails = {
    "JEE Main": { color: "#4F46E5", tags: ["NCERT Reels", "PYQ Analysis", "Formula Sheets", "Daily Practice"], syllabus: "11th & 12th PCM" },
    "JEE Advanced": { color: "#7C3AED", tags: ["Deep Concepts", "Multi-step Problems", "IIT Tips", "Hard Challenges"], syllabus: "Advanced PCM" },
    "NEET": { color: "#10B981", tags: ["Bio Diagrams", "Mnemonics", "Assertion-Reason", "Medical Tips"], syllabus: "11th & 12th PCB" },
    "UPSC": { color: "#F97316", tags: ["Current Affairs", "Static GK", "Editorials", "Answer Writing"], syllabus: "CSE Prelims+Mains" },
    "SSC": { color: "#F59E0B", tags: ["Quant Shortcuts", "Reasoning Tricks", "English Tips", "GK Capsules"], syllabus: "CGL/CHSL/MTS" },
    "Boards": { color: "#06B6D4", tags: ["Chapter Revision", "Important Qs", "5-mark Answers", "Diagrams"], syllabus: "CBSE 10th & 12th" },
  };

  return (
    <div style={{ padding: "0 16px" }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.text, marginBottom: 4 }}>⚡ Exam Mode</div>
        <div style={{ fontSize: 13, color: COLORS.textMuted }}>Tap any exam for an AI strategy</div>
      </div>
      {EXAMS.map((ex, i) => {
        const det = examDetails[ex];
        const isOpen = selected === ex;
        return (
          <div key={ex} style={{ marginBottom: 12 }}>
            <Card onClick={() => getAITip(ex)} style={{ border: `1px solid ${isOpen ? det.color + "88" : COLORS.border}`, background: isOpen ? `${det.color}0F` : COLORS.bgCard }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: isOpen ? 12 : 0 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: `${det.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{EXAM_ICONS[i]}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: COLORS.text, fontSize: 15 }}>{ex}</div>
                  <div style={{ fontSize: 12, color: COLORS.textMuted }}>{det.syllabus}</div>
                </div>
                <div style={{ fontSize: 18, color: COLORS.textMuted, transition: "transform .2s", transform: isOpen ? "rotate(90deg)" : "none" }}>›</div>
              </div>
              {isOpen && (
                <div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                    {det.tags.map(t => <Tag key={t} color={det.color}>{t}</Tag>)}
                  </div>
                  {loadingTip && <div style={{ color: COLORS.textMuted, fontSize: 13, textAlign: "center", padding: "12px 0" }}>🤖 AI Strategist thinking...</div>}
                  {tipError && (
                    <div style={{ background: "#F43F5E11", border: "1px solid #F43F5E44", borderRadius: 8, padding: 10, fontSize: 12, color: "#F43F5E" }}>
                      ⚠️ {tipError}
                      <button onClick={e => { e.stopPropagation(); getAITip(ex); }} style={{ marginLeft: 8, background: "none", border: "none", color: "#F43F5E", cursor: "pointer", textDecoration: "underline", fontSize: 12 }}>Retry</button>
                    </div>
                  )}
                  {aiTip && (
                    <div style={{ background: COLORS.bgCard2, borderRadius: 10, padding: 12, border: `1px solid ${det.color}33` }}>
                      <div style={{ fontSize: 12, color: det.color, fontWeight: 700, marginBottom: 8 }}>🎯 AI Strategy for {ex}</div>
                      <RichText text={aiTip} />
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>
        );
      })}
    </div>
  );
}

// ─── PROFILE ──────────────────────────────────────────────────────────────
function Profile({ stats, streak }) {
  const [analysis, setAnalysis] = useState("");
  const [loadingA, setLoadingA] = useState(false);
  const [analysisErr, setAnalysisErr] = useState("");

  const getAnalysis = async () => {
    setLoadingA(true); setAnalysis(""); setAnalysisErr("");
    try {
      const txt = await callClaude(
        `A student has: XP ${stats.xp}, Lessons ${stats.lessons}, Quiz accuracy ${stats.accuracy}%, Streak ${streak} days.\n\nGive a personalised study plan:\n- Assessment of their current performance\n- Top 3 action items for this week\n- One motivational insight\nBe specific, encouraging, and use **bold** for key terms.`,
        "You are a personalised AI learning coach for Indian competitive exam students.", 500
      );
      setAnalysis(txt);
    } catch (e) {
      setAnalysisErr(e.message);
    }
    setLoadingA(false);
  };

  const earnedBadges = BADGES.filter(b => stats.xp >= b.xp).map(b => b.name);

  return (
    <div style={{ padding: "0 16px" }}>
      <div style={{ background: "linear-gradient(135deg,#4F46E530,#7C3AED20)", border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: 20, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
          <div style={{ width: 60, height: 60, borderRadius: 16, background: "linear-gradient(135deg,#4F46E5,#7C3AED)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>🎓</div>
          <div>
            <div style={{ fontWeight: 800, color: COLORS.text, fontSize: 18 }}>Aspiring Scholar</div>
            <div style={{ fontSize: 13, color: COLORS.textMuted }}>JEE Main · Class 12</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
              <span>🔥</span><span style={{ color: "#F97316", fontWeight: 700, fontSize: 14 }}>{streak} day streak</span>
            </div>
          </div>
        </div>
        <div style={{ marginBottom: 4, display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 12, color: COLORS.textMuted }}>Level {Math.floor(stats.xp / 100) + 1}</span>
          <span style={{ fontSize: 12, color: "#818CF8", fontWeight: 600 }}>{stats.xp % 100}/100 XP</span>
        </div>
        <XPBar xp={stats.xp % 100} maxXp={100} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
        {[
          { label: "Lessons", value: stats.lessons, icon: "📹", color: "#4F46E5" },
          { label: "Accuracy", value: `${stats.accuracy}%`, icon: "🎯", color: "#10B981" },
          { label: "XP Earned", value: stats.xp, icon: "⚡", color: "#F59E0B" },
          { label: "Streak", value: `${streak}d`, icon: "🔥", color: "#F43F5E" },
        ].map(s => (
          <div key={s.label} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: "14px 12px" }}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: COLORS.textMuted }}>{s.label}</div>
          </div>
        ))}
      </div>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, color: COLORS.text, fontSize: 14, marginBottom: 12 }}>🏆 Badges</div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {BADGES.map(b => (
            <div key={b.name} style={{ textAlign: "center", opacity: earnedBadges.includes(b.name) ? 1 : 0.3, filter: earnedBadges.includes(b.name) ? "none" : "grayscale(1)" }}>
              <div style={{ fontSize: 26, marginBottom: 4 }}>{b.icon}</div>
              <div style={{ fontSize: 10, color: COLORS.text, fontWeight: 600 }}>{b.name}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div style={{ fontWeight: 700, color: COLORS.text, fontSize: 14, marginBottom: 8 }}>🤖 AI Learning Coach</div>
        <div style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 12 }}>Personalised insights based on your performance</div>
        {!analysis && !loadingA && !analysisErr && <GlowButton onClick={getAnalysis} color="#7C3AED" style={{ width: "100%" }}>Analyse My Progress</GlowButton>}
        {loadingA && <div style={{ textAlign: "center", color: COLORS.textMuted, fontSize: 12, padding: "12px 0" }}>🧠 Analysing your performance...</div>}
        {analysisErr && (
          <div style={{ background: "#F43F5E11", border: "1px solid #F43F5E44", borderRadius: 8, padding: 10, fontSize: 12, color: "#F43F5E" }}>
            ⚠️ {analysisErr}
            <button onClick={getAnalysis} style={{ marginLeft: 8, background: "none", border: "none", color: "#F43F5E", cursor: "pointer", textDecoration: "underline", fontSize: 12 }}>Retry</button>
          </div>
        )}
        {analysis && (
          <div style={{ background: COLORS.bgCard2, borderRadius: 10, padding: 12, border: "1px solid rgba(124,58,237,0.3)" }}>
            <RichText text={analysis} />
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────
export default function NeuroLearn() {
  const [tab, setTab] = useState("feed");
  const [reels, setReels] = useState(SAMPLE_REELS);
  const [currentReel, setCurrentReel] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [stats, setStats] = useState({ xp: 120, lessons: 8, accuracy: 72 });
  const [streak] = useState(5);
  const [touchStart, setTouchStart] = useState(null);

  const handleQuizAnswer = (reelId, optIdx) => {
    const reel = reels.find(r => r.id === reelId);
    if (!reel || quizAnswers[reelId] !== undefined) return;
    setQuizAnswers(prev => ({ ...prev, [reelId]: optIdx }));
    if (optIdx === reel.quiz.ans) {
      setStats(prev => ({ ...prev, xp: prev.xp + reel.xp, lessons: prev.lessons + 1 }));
    }
  };

  const navItems = [
    { id: "feed", icon: "🎬", label: "Feed" },
    { id: "exams", icon: "⚡", label: "Exams" },
    { id: "study", icon: "📚", label: "Study" },
    { id: "profile", icon: "👤", label: "Profile" },
  ];

  return (
    <div style={{ width: "100%", maxWidth: 420, margin: "0 auto", background: COLORS.bg, minHeight: "100vh", fontFamily: "'Inter',system-ui,sans-serif", color: COLORS.text, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
        ::-webkit-scrollbar{display:none;}
        input::placeholder{color:#4a4a6a;}
        input,select,button{font-family:inherit;}
      `}</style>

      {/* Header */}
      <div style={{ padding: "16px 16px 0", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#4F46E5,#7C3AED)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🧠</div>
          <span style={{ fontWeight: 800, fontSize: 18, background: "linear-gradient(90deg,#818CF8,#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>NeuroLearn</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ background: "rgba(249,115,22,0.15)", border: "1px solid rgba(249,115,22,0.3)", borderRadius: 8, padding: "4px 10px", display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ fontSize: 14 }}>🔥</span><span style={{ fontSize: 13, fontWeight: 700, color: "#F97316" }}>{streak}</span>
          </div>
          <div style={{ background: "rgba(79,70,229,0.15)", border: "1px solid rgba(79,70,229,0.3)", borderRadius: 8, padding: "4px 10px", display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ fontSize: 14 }}>⚡</span><span style={{ fontSize: 13, fontWeight: 700, color: "#818CF8" }}>{stats.xp}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", paddingTop: 12, paddingBottom: 80 }}>
        {tab === "feed" && (
          <div>
            <div style={{ padding: "0 16px" }}>
              <AIGenerator onGenerated={reel => { setReels(prev => [reel, ...prev]); setCurrentReel(0); }} />
            </div>

            {/* Reel viewer */}
            <div style={{ margin: "0 16px", background: COLORS.bgCard, borderRadius: 20, border: `1px solid ${COLORS.border}`, overflow: "hidden", minHeight: 500 }}
              onTouchStart={e => setTouchStart(e.touches[0].clientY)}
              onTouchEnd={e => {
                if (touchStart === null) return;
                const diff = touchStart - e.changedTouches[0].clientY;
                if (Math.abs(diff) > 50) setCurrentReel(p => diff > 0 ? Math.min(p + 1, reels.length - 1) : Math.max(p - 1, 0));
                setTouchStart(null);
              }}>
              <div style={{ height: 3, background: `linear-gradient(90deg,${reels[currentReel]?.color || "#4F46E5"},#7C3AED,#06B6D4)` }} />
              {reels[currentReel] && (
                <ReelCard
                  key={reels[currentReel].id}
                  reel={reels[currentReel]}
                  onQuizAnswer={ans => handleQuizAnswer(reels[currentReel].id, ans)}
                  answered={quizAnswers[reels[currentReel].id]}
                />
              )}
            </div>

            {/* Nav controls */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "12px 16px 0" }}>
              <button onClick={() => setCurrentReel(p => Math.max(p - 1, 0))} disabled={currentReel === 0}
                style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "8px 16px", color: currentReel === 0 ? COLORS.textMuted : COLORS.text, cursor: "pointer", fontSize: 13 }}>← Prev</button>
              <div style={{ display: "flex", gap: 4 }}>
                {reels.slice(0, Math.min(7, reels.length)).map((_, i) => (
                  <div key={i} onClick={() => setCurrentReel(i)} style={{ width: i === currentReel ? 20 : 6, height: 6, borderRadius: 99, background: i === currentReel ? "#4F46E5" : "rgba(255,255,255,0.2)", transition: "width .3s", cursor: "pointer" }} />
                ))}
              </div>
              <button onClick={() => setCurrentReel(p => Math.min(p + 1, reels.length - 1))} disabled={currentReel === reels.length - 1}
                style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "8px 16px", color: currentReel === reels.length - 1 ? COLORS.textMuted : COLORS.text, cursor: "pointer", fontSize: 13 }}>Next →</button>
            </div>

            {/* Exam filter pills */}
            <div style={{ padding: "16px 16px 0", overflowX: "auto" }}>
              <div style={{ display: "flex", gap: 8, paddingBottom: 8 }}>
                {EXAMS.map((ex, i) => (
                  <button key={ex} style={{ background: `${EXAM_COLORS[i]}15`, border: `1px solid ${EXAM_COLORS[i]}44`, borderRadius: 20, padding: "6px 14px", color: EXAM_COLORS[i], fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
                    {EXAM_ICONS[i]} {ex}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        {tab === "exams" && <ExamMode />}
        {tab === "study" && <StudyMaterial />}
        {tab === "profile" && <Profile stats={stats} streak={streak} />}
      </div>

      {/* Bottom Nav */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 420, background: "rgba(10,10,15,0.95)", backdropFilter: "blur(20px)", borderTop: `1px solid ${COLORS.border}`, paddingBottom: "env(safe-area-inset-bottom,8px)" }}>
        <div style={{ display: "flex" }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setTab(item.id)} style={{ flex: 1, padding: "12px 8px 10px", border: "none", background: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <span style={{ fontSize: 10, fontWeight: 600, color: tab === item.id ? "#818CF8" : COLORS.textMuted }}>{item.label}</span>
              {tab === item.id && <div style={{ width: 16, height: 2, borderRadius: 99, background: "linear-gradient(90deg,#4F46E5,#7C3AED)" }} />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
