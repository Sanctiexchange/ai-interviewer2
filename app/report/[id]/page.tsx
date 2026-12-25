"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiRequest, type Assessment } from "../../../lib/api";

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const [assessment,setAssessment] = useState<Assessment|null>(null);
  const [error,setError] = useState("");
  useEffect(() => {
    let active = true;
    apiRequest<Assessment>(`/api/interviews/${id}/assessment`)
      .then(data => { if (active) setAssessment(data); })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : "Could not load the assessment.");
      });
    return () => { active = false; };
  }, [id]);
  if (error && !assessment) return <main role="alert" style={{padding:40, color:"#b42318"}}>{error}</main>;
  if (!assessment) return <main style={{padding:40}}>Generating report…</main>;
  const labels:{[key:string]:string} = {"system-design":"System Design","python":"Python Engineering","debugging":"Debugging","communication":"Communication"};
  return (
    <main style={{ minHeight:"100vh", background:"#f5f7fb" }}>
      <header style={{ height:72, background:"#fff", borderBottom:"1px solid #e8ecf3", display:"flex", alignItems:"center", padding:"0 48px" }}>
        <strong style={{ color:"#2443a2", fontFamily:"Manrope" }}>Sage AI</strong>
      </header>
      <section style={{ maxWidth:1000, margin:"48px auto", padding:"0 24px" }}>
        <h1 style={{ fontFamily:"Manrope", marginBottom:8 }}>Assessment report</h1>
        <p style={{ color:"#667085", marginTop:0 }}>Evidence-based summary · Human review required</p>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:18, marginTop:32 }}>
          {assessment.items.map(item => (
            <article key={item.competency_id} style={{ background:"#fff", border:"1px solid #e6eaf2", borderRadius:14, padding:22 }}>
              <div style={{ display:"flex", justifyContent:"space-between" }}>
                <h3 style={{ margin:0 }}>{labels[item.competency_id] || item.competency_id}</h3>
                <span style={{ color:"#375fe8", fontWeight:800 }}>{item.score}/4</span>
              </div>
              {item.insufficient_evidence && <div style={{ color:"#9a6700", background:"#fff7d6", padding:"8px 10px", borderRadius:7, margin:"12px 0", fontSize:13 }}>Insufficient evidence</div>}
              <p style={{ lineHeight:1.55, color:"#4b5567" }}>{item.explanation}</p>
              {item.evidence.length > 0 && <blockquote style={{ borderLeft:"3px solid #b9c6f4", margin:"16px 0", padding:"4px 12px", color:"#667085", fontSize:14 }}>“{item.evidence[0]}”</blockquote>}
              {item.missing_information.length > 0 && <small>Missing: {item.missing_information.join(", ")}</small>}
            </article>
          ))}
        </div>
        <div style={{ background:"#fff", borderRadius:14, padding:24, marginTop:18 }}>
          <h3>Candidate feedback</h3><p style={{ lineHeight:1.7 }}>{assessment.candidate_feedback}</p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:18, marginTop:18 }}>
          <div style={{ background:"#fff", borderRadius:14, padding:24 }}>
            <h3>Demonstrated strengths</h3>
            {assessment.strengths.length ? <ul>{assessment.strengths.map((strength, index) => <li key={index}>{strength}</li>)}</ul> : <p>No strengths were identified in the available evidence.</p>}
          </div>
          <div style={{ background:"#fff", borderRadius:14, padding:24 }}>
            <h3>Areas to develop</h3>
            {assessment.learning_gaps.length ? <ul>{assessment.learning_gaps.map((gap, index) => <li key={index}>{gap}</li>)}</ul> : <p>No learning gaps were identified.</p>}
          </div>
        </div>
      </section>
    </main>
  );
}
