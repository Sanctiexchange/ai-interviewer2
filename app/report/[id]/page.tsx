"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Assessment = { items:{competency_id:string;score:number;evidence:string[];explanation:string;missing_information:string[];insufficient_evidence:boolean}[]; strengths:string[]; learning_gaps:string[]; candidate_feedback:string; reviewed:boolean };

export default function ReportPage() {
  const params = useParams();
  const [assessment,setAssessment] = useState<Assessment|null>(null);
  useEffect(() => { fetch(`http://localhost:8000/api/interviews/${params.id}/assessment`).then(r => r.json()).then(setAssessment); }, [params.id]);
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
      </section>
    </main>
  );
}
