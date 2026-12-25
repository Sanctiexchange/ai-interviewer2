"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest, type Interview } from "../../../lib/api";

export default function InterviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [interview,setInterview] = useState<Interview|null>(null);
  const [answer,setAnswer] = useState("");
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<Interview>(`/api/interviews/${id}`)
      .then(data => { if (active) setInterview(data); })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : "Could not load this interview.");
      });
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (interview?.status === "completed") router.replace(`/report/${id}`);
  }, [id, interview?.status, router]);

  async function submit() {
    if (!answer.trim()) return;
    setLoading(true);
    setError("");
    try {
      const updated = await apiRequest<Interview>(`/api/interviews/${id}/answers`, {
        method:"POST",
        body:JSON.stringify({ answer }),
      });
      setInterview(updated);
      setAnswer("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not submit your answer.");
    } finally {
      setLoading(false);
    }
  }

  if (error && !interview) return <main role="alert" style={{padding:40, color:"#b42318"}}>{error}</main>;
  if (!interview) return <main style={{padding:40}}>Loading interview…</main>;
  if (interview.status === "completed") return <main style={{padding:40}}>Preparing your report…</main>;

  const number = interview.transcript.length + 1;
  return (
    <main style={{ minHeight:"100vh", background:"#fff" }}>
      <header style={{ height:72, borderBottom:"1px solid #e8ecf3", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 48px" }}>
        <strong style={{ color:"#2443a2", fontFamily:"Manrope" }}>Sage AI</strong>
        <div style={{ color:"#667085", fontSize:14 }}>Question {number} of 4</div>
      </header>
      <div style={{ height:4, background:"#edf0f6" }}><div style={{ width:`${number/4*100}%`, height:"100%", background:"#4d70ea", transition:"width .3s" }}/></div>
      <section style={{ maxWidth:820, margin:"64px auto", padding:"0 24px" }}>
        <div style={{ color:"#7a8498", fontSize:13, marginBottom:12 }}>AI INTERVIEWER</div>
        <div style={{ background:"#f4f7fc", borderRadius:"4px 18px 18px 18px", padding:"24px 28px", fontSize:20, lineHeight:1.6 }}>
          {interview.current_question}
        </div>
        {interview.transcript.length > 0 && (
          <div style={{ margin:"28px 0", borderTop:"1px solid #edf0f5", paddingTop:24 }}>
            {interview.transcript.slice(-2).map((turn,i) => <details key={i} style={{ marginBottom:10 }}><summary style={{ cursor:"pointer", color:"#667085" }}>Previous response</summary><p style={{ lineHeight:1.6 }}>{turn.answer}</p></details>)}
          </div>
        )}
        <textarea value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Type your answer…" style={{ width:"100%", minHeight:180, resize:"vertical", border:"1px solid #d8deea", borderRadius:14, padding:20, marginTop:28, outline:"none", lineHeight:1.6 }} />
        <div style={{ display:"flex", justifyContent:"flex-end", marginTop:16 }}>
          {error && <p role="alert" style={{ color:"#b42318", marginRight:"auto" }}>{error}</p>}
          <button onClick={submit} disabled={!answer.trim() || loading} style={{ border:0, borderRadius:10, background:"#375fe8", color:"#fff", padding:"13px 22px", fontWeight:700 }}>
            {loading ? "Evaluating…" : "Submit answer"}
          </button>
        </div>
      </section>
    </main>
  );
}
