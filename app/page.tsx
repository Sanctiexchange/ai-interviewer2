"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function start() {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role_id: "role-senior-backend", candidate_name: name, consent_recording: consent }),
      });
      if (!response.ok) throw new Error("Could not start interview");
      const interview = await response.json();
      sessionStorage.setItem("interview", JSON.stringify(interview));
      router.push(`/interview/${interview.id}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ minHeight:"100vh", display:"grid", gridTemplateColumns:"1fr 1fr" }}>
      <section style={{ background:"linear-gradient(145deg,#17233f,#2a4f96)", color:"white", padding:"64px", display:"flex", flexDirection:"column", justifyContent:"space-between" }}>
        <div style={{ fontFamily:"Manrope", fontWeight:800, fontSize:22 }}>Sage AI</div>
        <div>
          <div style={{ fontSize:13, letterSpacing:"2px", opacity:.75 }}>AI-ASSISTED ASSESSMENT</div>
          <h1 style={{ fontFamily:"Manrope", fontSize:54, lineHeight:1.05, maxWidth:560, margin:"18px 0" }}>Your next conversation starts here.</h1>
          <p style={{ maxWidth:500, lineHeight:1.7, color:"#d9e3f7" }}>A structured interview designed to understand how you think, solve problems, and communicate.</p>
        </div>
        <small style={{ opacity:.7 }}>Text-based interview · Approximately 20 minutes</small>
      </section>
      <section style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:48, background:"#fff" }}>
        <div style={{ width:"100%", maxWidth:440 }}>
          <h2 style={{ fontFamily:"Manrope", fontSize:32, margin:"0 0 8px" }}>Welcome to your interview</h2>
          <p style={{ color:"#667085", marginBottom:32 }}>Before we begin, please review and complete the details below.</p>
          <label style={{ display:"block", fontWeight:600, marginBottom:8 }}>Full name</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Enter your full name" style={{ width:"100%", border:"1px solid #d8deea", borderRadius:10, padding:"14px 16px", marginBottom:24 }} />
          <label style={{ display:"flex", gap:12, alignItems:"flex-start", lineHeight:1.5, color:"#4b5567", marginBottom:24 }}>
            <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} style={{ marginTop:4 }} />
            I consent to this conversation being recorded and used for assessment review.
          </label>
          <button onClick={start} disabled={!name.trim() || loading} style={{ width:"100%", border:0, borderRadius:10, background:"#375fe8", color:"white", padding:"15px", fontWeight:700, opacity:!name.trim() ? .55 : 1 }}>
            {loading ? "Preparing…" : "Start interview"}
          </button>
        </div>
      </section>
    </main>
  );
}
