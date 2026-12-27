'use client';
import { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, StepForward, Gauge, ChevronDown, X, GitBranch, Zap } from 'lucide-react';
import graphs from '@/data/workflows.json';

type Node = { id: string; name: string; type: string; x: number; y: number };
type Edge = { from: string; to: string; branch: number; channel: string };
type Graph = { active: boolean; nodes: Node[]; edges: Edge[] };
const dental = (graphs as Record<string, Graph>)['Dental Clinic - Website Booking API'];
const mis = (graphs as Record<string, Graph>)['Automated Business Analytics MIS Report'];
const dentalScenarios = [
  { label: 'Check availability', routes: [['Booking Webhook','Find Free Slots','Respond to Website']], note: 'The availability request reads the selected day from Google Calendar, calculates open chair slots and returns the available times to the website.' },
  { label: 'Book successfully', routes: [['Booking Webhook','Notify Clinic'],['Booking Webhook','Format Booked','Respond to Website']], note: 'The booking branch checks the patient’s upcoming bookings and the requested slot, creates a calendar event, then verifies that a concurrent booking did not win the conflict check. The CRM and clinic notification are separate connected outputs.' },
  { label: 'Slot conflict', routes: [['Booking Webhook','Format Slot Busy','Respond to Website']], note: 'A full slot or the per-number booking limit is converted into a conflict response. The workflow returns HTTP 409 and asks the visitor to choose another time.' },
  { label: 'Cancel appointment', routes: [['Booking Webhook','Mark Cancelled in Sheet'],['Booking Webhook','Notify Cancellation'],['Booking Webhook','Format Cancelled','Respond to Website']], note: 'Cancellation requires the normalized mobile number and six-character reference. The matched future event is deleted, the CRM row is marked cancelled and the clinic receives a Telegram notification.' },
  { label: 'Reference not found', routes: [['Booking Webhook','Format Not Found','Respond to Website']], note: 'If no upcoming calendar event matches both the mobile number and booking reference, the workflow returns a not-found response instead of deleting anything.' },
];
const misScenarios = [
  { label: 'Daily scheduled report', routes: [['Daily 9AM Trigger','Build AI Prompt','Gemini AI Summary','Build HTML Report','Merge Report + Excel','Prepare Resend Body','Send via Resend'],['Daily 9AM Trigger','Prepare MIS Rows','Create Excel MIS','Merge Report + Excel']], note: 'The 9 AM trigger reads the reporting sheet. Cleaned rows feed the KPI/AI branch and the Excel-export branch; both converge at the merge before the Resend request.' },
  { label: 'Manual report run', routes: [['Manual Test','Build AI Prompt','Gemini AI Summary','Build HTML Report','Merge Report + Excel','Prepare Resend Body','Send via Resend'],['Manual Test','Prepare MIS Rows','Create Excel MIS','Merge Report + Excel']], note: 'The manual trigger joins the same Google Sheets reporting path as the daily schedule. It does not represent a separate report pipeline.' },
  { label: 'Telegram file ingestion', routes: [['Telegram Poll Timer','Poll Telegram Files','Download Telegram File','Standardize Input','File Type?','Extract CSV','Normalize Columns','Append to Sheet','New Data Ready']], note: 'A one-minute poll checks Telegram updates, downloads document attachments and routes CSV/Excel files through extraction and column normalization before appending rows to the reporting sheet.' },
  { label: 'Company data webhook', routes: [['Company Data Webhook','Standardize Input','File Type?','JSON Rows','Normalize Columns','Append to Sheet','New Data Ready']], note: 'The POST webhook accepts binary CSV/Excel data or JSON rows. The standardization node identifies the input format before it joins the shared normalization and sheet-ingestion path.' },
  { label: 'Quality alert branch', routes: [['Daily 9AM Trigger','Clean & Validate','Quality Low?','Telegram Quality Alert']], note: 'The quality decision checks whether the calculated score is below 95%. Only its true output is wired to the Telegram quality alert; no explicit false-output node is configured.' },
  { label: 'Workflow error alert', routes: [['Error Trigger','Telegram Error Alert']], note: 'The separate error-trigger workflow path formats the failed workflow name, last executed node and error message for Telegram.' },
];
function getPath(graph: Graph, start: string, end: string): string[] {
  if (start === end) return [start];
  const queue: string[][] = [[start]], seen = new Set([start]);
  while (queue.length) {
    const path = queue.shift()!; const current = path[path.length - 1];
    for (const edge of graph.edges.filter(e => e.from === current)) {
      if (seen.has(edge.to)) continue;
      const next = [...path, edge.to]; if (edge.to === end) return next;
      seen.add(edge.to); queue.push(next);
    }
  }
  return [];
}
function scenarioPath(graph: Graph, routes: string[][]) {
  const result: string[] = [];
  for (const route of routes) {
    for (let i = 0; i < route.length - 1; i++) {
      const path = getPath(graph, route[i], route[i + 1]);
      for (const node of path) if (!result.includes(node)) result.push(node);
    }
  }
  return result;
}
function kind(type: string) { if (/webhook|trigger/i.test(type)) return 'trigger'; if (/if|switch/i.test(type)) return 'decision'; if (/google|telegram|httpRequest|extractFromFile|convertToFile/i.test(type)) return 'integration'; if (/respond/i.test(type)) return 'output'; return 'process'; }

export default function WorkflowLab({ kind: which }: { kind: 'dental' | 'mis' }) {
  const graph = which === 'dental' ? dental : mis;
  const scenarios = which === 'dental' ? dentalScenarios : misScenarios;
  const [selected, setSelected] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [details, setDetails] = useState<string | null>(null);
  const [mode, setMode] = useState<'play'|'step'>('play');
  const path = useMemo(() => scenarioPath(graph, scenarios[selected].routes), [graph, selected, scenarios]);
  const active = path[Math.min(step, Math.max(0, path.length - 1))];
  const pathEdges = useMemo(() => { const edges = new Set<string>(); for (const route of scenarios[selected].routes) for (let i=0;i<route.length-1;i++) { const p=getPath(graph,route[i],route[i+1]); for(let j=0;j<p.length-1;j++) edges.add(`${p[j]}::${p[j+1]}`); } return edges; }, [graph,scenarios,selected]);
  const minX = Math.min(...graph.nodes.map(n => n.x)); const minY = Math.min(...graph.nodes.map(n => n.y));
  const coords = useMemo(() => Object.fromEntries(graph.nodes.map(n => [n.id, { x: (n.x - minX) * .75 + 42, y: (n.y - minY) * .75 + 42 }])) as Record<string,{x:number;y:number}>, [graph,minX,minY]);
  const width = Math.max(...Object.values(coords).map(p=>p.x)) + 210;
  const height = Math.max(...Object.values(coords).map(p=>p.y)) + 125;
  useEffect(() => { if (!playing || !path.length) return; const id = window.setInterval(() => setStep(s => { if (s >= path.length - 1) { setPlaying(false); return s; } return s + 1; }), 1050 / speed); return () => window.clearInterval(id); }, [playing, path.length, speed]);
  const reset = () => { setPlaying(false); setStep(0); setMode('play'); };
  const choose = (i: number) => { setPlaying(false); setSelected(i); setStep(0); setDetails(null); };
  const stepForward = () => { setPlaying(false); setStep(s => Math.min(path.length - 1, s + 1)); };
  const stepBack = () => { setPlaying(false); setStep(s => Math.max(0, s - 1)); };
  return <div className="workflow-lab">
    <div className="lab-top"><div><span className="lab-overline"><GitBranch size={13}/> VERIFIED NODE GRAPH</span><h4>{which === 'dental' ? 'Appointment execution map' : 'Data-to-report execution map'}</h4></div><span className="inactive-state"><i/> INACTIVE EXPORT / SIMULATION ONLY</span></div>
    <div className="scenario-bar"><span>SELECT A PATH</span><div>{scenarios.map((s,i)=><button key={s.label} className={selected===i?'scenario-active':''} onClick={()=>choose(i)}>{s.label}</button>)}</div></div>
    <div className="canvas-wrap"><div className="canvas-hint"><span><i className="legend-dot trigger-dot"/> Trigger</span><span><i className="legend-dot decision-dot"/> Decision</span><span><i className="legend-dot integration-dot"/> Integration</span><span><i className="legend-dot output-dot"/> Response</span><span>Click a node for details</span></div>
      <div className="graph-canvas" style={{width,height}}>
        <svg className="graph-edges" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs><marker id={`arrow-${which}`} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#67717d"/></marker></defs>
          {graph.edges.map((e,i)=>{const a=coords[e.from],b=coords[e.to];if(!a||!b)return null;const x1=a.x+142,y1=a.y+35,x2=b.x,y2=b.y+35,dx=Math.max(24,(x2-x1)*.48);const key=`${e.from}::${e.to}`;const on=pathEdges.has(key)&&path.slice(0,step+1).includes(e.from)&&path.slice(0,step+1).includes(e.to);return <path key={i} d={`M ${x1} ${y1} C ${x1+dx} ${y1}, ${x2-dx} ${y2}, ${x2} ${y2}`} className={`edge ${on?'edge-on':''}`} markerEnd={`url(#arrow-${which})`}/>})}
        </svg>
        {graph.nodes.map(n=>{const p=coords[n.id];const on=active===n.id;const visited=path.slice(0,step+1).includes(n.id);const k=kind(n.type);return <button key={n.id} className={`graph-node ${k} ${on?'node-active':''} ${visited?'node-visited':''}`} style={{left:p.x,top:p.y}} onClick={()=>setDetails(n.id)}><span className="node-type"><i className={`node-kind-mark ${k}`}/>{n.type.replace(/([A-Z])/g,' $1').toUpperCase()}</span><strong>{n.name}</strong>{on&&playing?<i className="node-pulse"/>:null}</button>})}
      </div></div>
    <div className="lab-controls"><div className="transport"><button className="play-control" onClick={()=>{if(mode==='step'){stepForward();return;}if(step>=path.length-1)setStep(0);setPlaying(v=>!v)}}>{mode==='step'?<StepForward size={16}/>:playing?<Pause size={16}/>:<Play size={16} fill="currentColor"/>}{mode==='step'?'Step':playing?'Pause':'Play'}</button><button onClick={()=>{setPlaying(false);setStep(0);setMode('play');setPlaying(true)}}><RotateCcw size={14}/> Replay</button><button className={mode==='step'?'scenario-active':''} onClick={()=>{setPlaying(false);setMode(v=>v==='step'?'play':'step')}}>Step mode</button><button onClick={stepBack} aria-label="Previous step"><StepForward className="reverse-icon" size={16}/></button><button onClick={stepForward} aria-label="Next step"><StepForward size={16}/></button><button onClick={reset}><RotateCcw size={15}/> Reset</button></div><div className="speed-control"><Gauge size={15}/><label htmlFor={`speed-${which}`}>Speed</label><select id={`speed-${which}`} value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value="0.65">0.65×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></div></div>
    <div className="execution-readout"><div className="readout-step"><span>STEP</span><strong>{String(Math.min(step+1,path.length)).padStart(2,'0')}<small> / {String(path.length).padStart(2,'0')}</small></strong></div><div className="readout-current"><span>CURRENT NODE</span><strong>{active || 'Ready to play'}</strong><p>{scenarios[selected].note}</p></div><button className="details-toggle" onClick={()=>setDetails(active)} disabled={!active}>Node details <ChevronDown size={15}/></button></div>
    {details && <div className="node-detail"><div><span>NODE INSPECTOR</span><button onClick={()=>setDetails(null)} aria-label="Close node details"><X size={16}/></button></div><strong>{details}</strong><p>{graph.nodes.find(n=>n.id===details)?.type} · Connected edges are taken directly from the supplied workflow export.</p><small>{graph.edges.filter(e=>e.from===details).length} outgoing connection(s) · {graph.edges.filter(e=>e.to===details).length} incoming connection(s)</small></div>}
    <div className="lab-foot"><Zap size={14}/> Visual walkthrough only. No calendar events, spreadsheet rows, messages, AI requests or emails are executed by this portfolio.</div>
  </div>;
}
