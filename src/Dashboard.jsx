import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const calculateRisk = (p) => {
  const memPct = Math.min((Math.max(p.memoryScore || 0, 0) / 5) * 100, 100);
  const rt = p.reactionTime || 1000;
  const reactPct = rt < 200 ? 100 : rt > 1000 ? 0 : Math.floor(100 - ((rt - 200) / 800) * 100);

  const score = Math.floor((memPct + reactPct) / 2);

  let level, summary;
  if (score >= 75) {
    level = "Low Risk";
    summary = "Stable cognitive profile. No significant degradation detected during recent scanning sessions.";
  } else if (score >= 45) {
    level = "Medium Risk";
    summary = "Moderate variance in test results. Recommended for follow-up testing and lifestyle tracking.";
  } else {
    level = "High Risk";
    summary = "Critical neural degradation patterns identified. Urgent clinical review is strongly recommended.";
  }

  return { level, score, summary };
};


const Dashboard = () => {
  const patients = JSON.parse(localStorage.getItem("patients")) || [];
  const patientsWithRisk = patients.map((p, idx) => ({
    name: p.name || "Anonymous Patient",
    ...p,
    id: p.id || (idx + 1),
    ...calculateRisk(p)
  }));

  const role = localStorage.getItem("role");
  const navigate = useNavigate();

  // Load Patient Profile
  const stored = localStorage.getItem("patientInfo");
  let patientInfo = stored ? JSON.parse(stored) : null;
  console.log("Loaded patientInfo:", patientInfo);

  if (!patientInfo) {
    patientInfo = { name: "Guest", age: "--", gender: "--" };
  }

  // Selected patient state for Doctor view
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Patient individual stat extraction
  const memoryScore = localStorage.getItem("memoryScore");
  const reactionTime = localStorage.getItem("reactionTime");
  const attentionScore = localStorage.getItem("attentionScore");
  const patternScore = localStorage.getItem("patternScore");
  const sequenceScore = localStorage.getItem("sequenceScore");

  const getMemoryPercentage = () => {
    if (memoryScore === null) return 0;
    return (memoryScore / 5) * 100;
  };

  const getReactionPercentage = () => {
    if (reactionTime === null) return 0;
    if (reactionTime < 200) return 100;
    if (reactionTime > 1000) return 0;
    return Math.floor(100 - ((reactionTime - 200) / 800) * 100);
  };

  const compositeScore = memoryScore !== null && reactionTime !== null
    ? Math.floor((getMemoryPercentage() + getReactionPercentage()) / 2) // Original Calculation for the patient progress bar visual stability
    : 0;

  // Doctor Counters
  const highRiskCount = patientsWithRisk.filter(p => p.level === "High Risk").length;
  const mediumRiskCount = patientsWithRisk.filter(p => p.level === "Medium Risk").length;
  const lowRiskCount = patientsWithRisk.filter(p => p.level === "Low Risk").length;


  // ---- CARETAKER LOGIC ---- //
  const [caretakerPatient, setCaretakerPatient] = useState(patients[0] || null);

  const ctMemory = parseInt(caretakerPatient?.memoryScore || "0");
  const ctReaction = parseInt(caretakerPatient?.reactionTime || "1000");
  const ctAttention = parseInt(caretakerPatient?.attentionScore || "0");
  const ctPattern = parseInt(caretakerPatient?.patternScore || "0");
  const ctSequence = parseInt(caretakerPatient?.sequenceScore || "0");

  const ctMemPct = Math.min((Math.max(ctMemory, 0) / 5) * 100, 100);
  const ctReactPct = ctReaction < 200 ? 100 : ctReaction > 1000 ? 10 : Math.max(10, Math.floor(100 - ((ctReaction - 200) / 800) * 100));
  const ctAttPct = Math.min((ctAttention / 15) * 100, 100);
  const ctPatPct = Math.min((Math.max(ctPattern, 0) / 5) * 100, 100);
  const ctSeqPct = Math.min((ctSequence / 8) * 100, 100);

  const ctCompositeScore = Math.floor((ctMemPct + ctReactPct + ctAttPct + ctPatPct + ctSeqPct) / 5);

  let ctRiskLevel, ctAlertMsg;
  if (ctCompositeScore >= 75) {
    ctRiskLevel = "Low Risk";
    ctAlertMsg = "Stable condition. Continue maintaining current active lifestyle.";
  } else if (ctCompositeScore >= 45) {
    ctRiskLevel = "Medium Risk";
    ctAlertMsg = "Monitor regularly. Consider engaging in more cognitive activities.";
  } else {
    ctRiskLevel = "High Risk";
    ctAlertMsg = "Immediate attention required. Please consult with your assigned medical professional.";
  }

  // Generic render helper for Caretaker metric rows highlighting weaknesses <50% score
  const MetricRow = ({ name, val, max, pct }) => {
    const isWeak = val !== null && pct < 50;
    return (
      <div className={`p-4 rounded-xl flex items-center justify-between border ${isWeak ? 'bg-rose-50/50 border-rose-100' : 'bg-surface border-transparent shadow-sm'}`}>
        <div>
          <p className="text-sm font-bold text-on-surface flex items-center gap-2">
            {name} {isWeak && <span className="bg-rose-100 text-rose-700 text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold animate-pulse">Weak Area</span>}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-24 h-1.5 bg-slate-100 rounded-full hidden sm:block overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-1000 ${isWeak ? 'bg-rose-400' : 'bg-primary'}`} style={{ width: `${val !== null ? pct : 0}%` }}></div>
          </div>
          <span className={`w-16 text-right font-extrabold text-lg ${isWeak ? 'text-rose-600' : 'text-slate-700'}`}>
            {val !== null ? `${val} ${max === 'Lvl' || max === 'pts' || max === 'ms' ? max : '/ ' + max}` : '--'}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-surface font-body text-on-surface min-h-screen">
      {/* TopNavBar */}
      <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-8 py-4 bg-white/70 backdrop-blur-xl shadow-sm">
        <div className="flex items-center gap-8">
          <span className="text-xl font-bold tracking-tighter text-blue-700 font-headline cursor-pointer" onClick={() => navigate("/")}>NeuroSense AI</span>
          <div className="hidden md:flex gap-6 items-center">
            <button onClick={() => navigate("/")} className="font-headline text-sm font-medium tracking-tight text-slate-500 hover:text-blue-600 transition-colors">Home</button>
            <span className="font-headline text-sm font-bold tracking-tight text-blue-700 border-b-2 border-blue-600 pb-1">Dashboard</span>
            <button onClick={() => navigate("/help")} className="font-headline text-sm font-medium tracking-tight text-slate-500 hover:text-blue-600 transition-colors">Help</button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/")} className="px-4 py-2 text-xs font-semibold rounded-full bg-surface-container-low text-on-primary-fixed-variant hover:bg-surface-container-high transition-colors">Role Switcher</button>
          <span className="material-symbols-outlined text-slate-500 text-2xl cursor-pointer">account_circle</span>
        </div>
      </nav>

      <div className="flex pt-20 min-h-screen">
        {/* SideNavBar */}
        <aside className="hidden lg:flex flex-col h-screen w-64 border-r-0 bg-slate-50 pt-8 pb-8 px-4 fixed left-0 top-16">
          <div className="mb-8 px-2">
            <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-primary-container/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">{role === "doctor" ? "biotech" : role === "caretaker" ? "groups" : "psychology"}</span>
              </div>
              <div>
                <p className="font-headline text-sm font-bold text-blue-700 leading-tight capitalize">{role || "User"} Portal</p>
                <p className="text-[10px] text-slate-500">Active Session</p>
              </div>
            </div>
          </div>
          <nav className="flex flex-col gap-2 flex-grow">
            <button onClick={() => { if (role === 'doctor') setSelectedPatient(null) }} className="flex items-center gap-3 px-4 py-3 bg-white text-blue-700 rounded-l-xl shadow-sm font-semibold transition-all duration-300">
              <span className="material-symbols-outlined">dashboard</span>
              <span className="text-sm">Overview</span>
            </button>

            {role === "patient" && (
              <>
                <button onClick={() => navigate("/memory")} className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-100 hover:pl-6 transition-all duration-300">
                  <span className="material-symbols-outlined">psychology</span>
                  <span className="text-sm">All Tests</span>
                </button>
                <button onClick={() => navigate("/summary")} className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-100 hover:pl-6 transition-all duration-300">
                  <span className="material-symbols-outlined">query_stats</span>
                  <span className="text-sm">Analysis</span>
                </button>
              </>
            )}

            {role === "doctor" && (
              <>
                <button onClick={() => setSelectedPatient(null)} className={`flex items-center gap-3 px-4 py-3 transition-all duration-300 ${!selectedPatient ? 'bg-white text-blue-700 shadow-sm rounded-l-xl font-semibold' : 'text-slate-500 hover:bg-slate-100 hover:pl-6'}`}>
                  <span className="material-symbols-outlined">groups</span>
                  <span className="text-sm">Patient Registry</span>
                </button>
                <button className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-100 hover:pl-6 transition-all duration-300 opacity-50 cursor-not-allowed">
                  <span className="material-symbols-outlined">monitoring</span>
                  <span className="text-sm">Clinic Data</span>
                </button>
              </>
            )}

            {role === "caretaker" && (
              <button onClick={() => navigate("/summary")} className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-100 hover:pl-6 transition-all duration-300">
                <span className="material-symbols-outlined">assignment</span>
                <span className="text-sm">View Full AI Report</span>
              </button>
            )}

          </nav>
          <button onClick={() => { localStorage.removeItem("role"); navigate("/"); }} className="mt-auto w-full py-3 px-4 rounded-xl bg-gradient-to-br from-slate-200 to-slate-300 text-slate-700 font-semibold text-sm shadow-sm hover:scale-[0.98] transition-transform">
            Logout
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-grow lg:ml-64 p-8">
          <div className="max-w-6xl mx-auto">

            {/* Conditional Role Top Banner */}
            <section className="mb-10">
              <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary to-primary-container p-12 text-white flex flex-col md:flex-row items-center justify-between shadow-2xl">
                <div className="relative z-10 md:max-w-xl">
                  <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">
                    {role === "doctor" ? "Clinical Dashboard" : role === "caretaker" ? "Monitoring Dashboard" : "Patient Assessment"}
                  </span>
                  <h1 className="text-4xl md:text-5xl font-headline font-extrabold tracking-tighter mb-4 leading-tight">
                    {role === "doctor" ? "Practitioner Overview" : role === "caretaker" ? "Caretaker Analytics" : "Ready for your assessment?"}
                  </h1>
                  <p className="text-on-primary-container/80 text-sm mb-8 leading-relaxed font-body">
                    {role === "doctor" ? "View patient reports, manage neural scan analyses, and oversee clinical data." :
                      role === "caretaker" ? "Monitor loved ones' health trends, and coordinate with healthcare providers seamlessly." :
                        "Our AI-driven cognitive baseline will evaluate memory and processing speed in under 5 minutes."}
                  </p>

                  {role === "patient" && (
                    <div className="flex flex-wrap gap-4">
                      <button onClick={() => navigate("/memory")} className="px-6 py-3 bg-white text-primary rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-surface-bright transition-all transform hover:-translate-y-1">
                        Memory Test
                      </button>
                      <button onClick={() => navigate("/reaction")} className="px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-white/30 transition-all transform hover:-translate-y-1">
                        Reaction Time
                      </button>
                      <button onClick={() => navigate("/attention")} className="px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-white/30 transition-all transform hover:-translate-y-1">
                        Attention Test
                      </button>
                      <button onClick={() => navigate("/pattern")} className="px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-white/30 transition-all transform hover:-translate-y-1">
                        Pattern Test
                      </button>
                      <button onClick={() => navigate("/sequence")} className="px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-white/30 transition-all transform hover:-translate-y-1">
                        Sequence Game
                      </button>
                    </div>
                  )}
                  {role === "doctor" && (
                    <button onClick={() => setSelectedPatient(null)} className="px-8 py-4 bg-white text-primary rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-surface-bright transition-all transform hover:-translate-y-1">
                      View Patient Registry
                    </button>
                  )}
                  {role === "caretaker" && (
                    <button onClick={() => navigate("/summary")} className="px-8 py-4 bg-white text-primary rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-surface-bright transition-all transform hover:-translate-y-1">
                      View Full AI Report
                    </button>
                  )}
                </div>
                <div className="hidden md:block w-72 h-72 bg-white/10 rounded-full blur-3xl absolute -top-20 -right-20"></div>
                <div className="hidden md:block w-96 h-96 bg-tertiary/20 rounded-full blur-3xl absolute -bottom-40 -right-40"></div>
                <div className="relative z-10 w-64 h-64 mt-8 md:mt-0">
                  <img alt="Abstract brain" className="w-full h-full object-cover rounded-3xl mix-blend-screen opacity-80" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBfnv7fbetgz-XYvVYC0Cnk4PhPjGtkSE7_WGkIbFouQEireqTMIUApnaJE_In-4gaX8k9ltF4vWswIbpnvxrrK7RGjVmOJjSkuofrIgU0TiNC63EtrePnh4cBsAagbmSZeDPQ6q_Y-xC4D2We_pegv--Qwz3HG341Jm-xbQwMkTu8aqqOjXi08yYNfDgUxOWI7VAd6WcQOt5RNPpEDpJEoCD9blu5GBMqyLshIyXyz4OO6N5ta1TPL11mXA_pjrcwTgbMDnxgdm4E" />
                </div>
              </div>
            </section>


            {/* ======== CARETAKER VIEW ======== */}
            {role === "caretaker" && (
              <div className="animate-fade-in">
                {!caretakerPatient ? (
                  <div className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-sm text-center">
                    <p className="text-lg text-slate-600 mb-4">No patient data available</p>
                  </div>
                ) : (
                  <>
                    <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <h2 className="text-xl font-headline font-bold text-on-surface">
                        Patient: {caretakerPatient.name || "Anonymous Patient"}
                      </h2>
                      <select
                        className="px-4 py-2 bg-white border border-outline-variant/30 rounded-xl shadow-sm text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                        value={caretakerPatient.id || patients.findIndex(p => p === caretakerPatient)}
                        onChange={(e) => {
                          const idVal = e.target.value;
                          const found = patients.find((p, idx) => (p.id || idx) == idVal) || patients[0];
                          setCaretakerPatient(found);
                        }}
                      >
                        {patients.map((p, idx) => (
                          <option key={p.id || idx} value={p.id || idx}>
                            {p.name || "Anonymous Patient"}
                          </option>
                        ))}
                      </select>
                    </div>
                    {/* Alert Banner System */}
                    <div className={`p-6 md:p-8 rounded-[2rem] mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm border ${ctCompositeScore >= 75 ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : ctCompositeScore >= 45 ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-rose-50 text-rose-800 border-rose-200 transition-all'}`}>
                      <div className="flex items-center gap-6">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center bg-white shadow-sm flex-shrink-0`}>
                          <span className={`material-symbols-outlined text-4xl ${ctCompositeScore >= 75 ? 'text-emerald-500' : ctCompositeScore >= 45 ? 'text-amber-500' : 'text-rose-500 drop-shadow-md'}`}>{ctCompositeScore >= 75 ? 'check_circle' : ctCompositeScore >= 45 ? 'error_outline' : 'warning'}</span>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-bold tracking-widest opacity-60 mb-1">Diagnostic Alert System</p>
                          <h2 className="text-2xl font-headline font-extrabold">{ctRiskLevel}</h2>
                          <p className={`text-sm font-medium mt-1 ${ctCompositeScore >= 75 ? 'text-emerald-700' : ctCompositeScore >= 45 ? 'text-amber-700' : 'text-rose-700'}`}>{ctAlertMsg}</p>
                        </div>
                      </div>
                      <button onClick={() => navigate('/summary')} className="flex items-center gap-2 bg-white px-6 py-3 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-slate-700 border border-slate-100 w-full md:w-auto justify-center flex-shrink-0">Generate Full Report <span className="material-symbols-outlined text-base text-primary">arrow_forward</span></button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                      {/* Left Column - Metrics */}
                      <div className="lg:col-span-7 space-y-6">
                        <h3 className="text-xl font-headline font-bold text-on-surface">Cognitive Diagnostics Monitor</h3>
                        <div className="bg-surface-container-lowest p-6 md:p-8 rounded-[2rem] shadow-sm border border-outline-variant/10">
                          <div className="mb-8 flex justify-between items-center bg-surface-bright p-5 rounded-2xl border border-outline-variant/10 shadow-inner">
                            <div className="flex items-center gap-3">
                              <span className="material-symbols-outlined text-primary">ssid_chart</span>
                              <span className="font-bold text-slate-700 font-headline">Global Score</span>
                            </div>
                            <span className="text-3xl font-extrabold text-primary font-headline">{ctCompositeScore} <span className="text-lg text-slate-400">/ 100</span></span>
                          </div>

                          <div className="space-y-3">
                            <MetricRow name="Memory Retention" val={caretakerPatient?.memoryScore ?? null} max="5" pct={ctMemPct} />
                            <MetricRow name="Processing Speed" val={caretakerPatient?.reactionTime ?? null} max="ms" pct={ctReactPct} />
                            <MetricRow name="Sustained Attention" val={caretakerPatient?.attentionScore ?? null} max="pts" pct={ctAttPct} />
                            <MetricRow name="Logic Patterns" val={caretakerPatient?.patternScore ?? null} max="5" pct={ctPatPct} />
                            <MetricRow name="Spatial Sequence" val={caretakerPatient?.sequenceScore ?? null} max="Lvl" pct={ctSeqPct} />
                          </div>
                        </div>
                      </div>

                      {/* Right Column - Suggestions & Activity */}
                      <div className="lg:col-span-5 space-y-8">
                        <h3 className="text-xl font-headline font-bold text-on-surface">Daily Recommendations</h3>
                        <div className="bg-[#f0f4ff] rounded-[2rem] p-8 border border-blue-100 shadow-sm relative overflow-hidden">
                          <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-200/50 rounded-full blur-2xl"></div>
                          <ul className="space-y-6 relative z-10">
                            <li className="flex items-start gap-4">
                              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                                <span className="material-symbols-outlined text-blue-600">bedtime</span>
                              </div>
                              <div>
                                <p className="font-bold text-sm text-slate-800 leading-tight mb-1">Improve Sleep Hygiene</p>
                                <p className="text-xs text-slate-500 font-medium">Ensure 7-8 hours of continuous rest at regular hours.</p>
                              </div>
                            </li>
                            <li className="flex items-start gap-4">
                              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                                <span className="material-symbols-outlined text-amber-500">psychology</span>
                              </div>
                              <div>
                                <p className="font-bold text-sm text-slate-800 leading-tight mb-1">Daily Brain Exercises</p>
                                <p className="text-xs text-slate-500 font-medium">Engage in puzzles or re-take NeuroSense tests daily.</p>
                              </div>
                            </li>
                            <li className="flex items-start gap-4">
                              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                                <span className="material-symbols-outlined text-emerald-500">self_improvement</span>
                              </div>
                              <div>
                                <p className="font-bold text-sm text-slate-800 leading-tight mb-1">Reduce Stress Levels</p>
                                <p className="text-xs text-slate-500 font-medium">Coordinate relaxation and moderate daily anxiety.</p>
                              </div>
                            </li>
                            <li className="flex items-start gap-4">
                              <div className="w-10 h-10 rounded-xl bg-rose-50 shadow-sm flex items-center justify-center flex-shrink-0 border border-rose-100">
                                <span className="material-symbols-outlined text-rose-500">local_hospital</span>
                              </div>
                              <div>
                                <p className="font-bold text-sm text-rose-800 leading-tight mb-1">Consult Medical Staff</p>
                                <p className="text-xs text-slate-500 font-medium">Contact your practitioner if scores decline consistently.</p>
                              </div>
                            </li>
                          </ul>
                        </div>

                        <div className="bg-surface-container-lowest rounded-[2rem] p-8 shadow-sm border border-outline-variant/10">
                          <h3 className="text-xs font-bold tracking-widest uppercase text-slate-400 mb-6 flex items-center gap-2">
                            <span className="material-symbols-outlined text-base">history</span> Activity Log
                          </h3>
                          <div className="space-y-6 relative border-l-2 border-slate-100 ml-3 pl-5">
                            <div className="relative">
                              <span className="absolute -left-[1.7rem] top-1 w-3 h-3 bg-primary rounded-full shadow-[0_0_0_4px_white]"></span>
                              <p className="text-sm font-bold text-on-surface">Cognitive Assessment Attempted</p>
                              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1"><span className="material-symbols-outlined text-[10px]">schedule</span> Just now</p>
                            </div>
                            <div className="relative opacity-60">
                              <span className="absolute -left-[1.7rem] top-1 w-3 h-3 bg-slate-300 rounded-full shadow-[0_0_0_4px_white]"></span>
                              <p className="text-sm font-bold text-on-surface">Platform Registration</p>
                              <p className="text-xs text-slate-500 mt-0.5">Initial Setup Configuration</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}


            {/* ======== DOCTOR VIEW ======== */}
            {role === "doctor" && !selectedPatient && (
              <div className="animate-fade-in">
                <h2 className="text-2xl font-headline font-extrabold tracking-tight text-on-surface mb-6">Clinic Risk Overview</h2>

                {/* Top Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                  <div className="bg-rose-50 border border-rose-100 rounded-[2rem] p-8 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-1">High Risk</p>
                      <h3 className="text-4xl font-headline font-extrabold text-rose-700">{highRiskCount}</h3>
                    </div>
                    <div className="w-14 h-14 bg-rose-200/50 rounded-full flex items-center justify-center text-rose-600">
                      <span className="material-symbols-outlined text-3xl">warning</span>
                    </div>
                  </div>
                  <div className="bg-amber-50 border border-amber-100 rounded-[2rem] p-8 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-1">Medium Risk</p>
                      <h3 className="text-4xl font-headline font-extrabold text-amber-800">{mediumRiskCount}</h3>
                    </div>
                    <div className="w-14 h-14 bg-amber-200/50 rounded-full flex items-center justify-center text-amber-700">
                      <span className="material-symbols-outlined text-3xl">error_outline</span>
                    </div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-100 rounded-[2rem] p-8 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">Low Risk</p>
                      <h3 className="text-4xl font-headline font-extrabold text-emerald-800">{lowRiskCount}</h3>
                    </div>
                    <div className="w-14 h-14 bg-emerald-200/50 rounded-full flex items-center justify-center text-emerald-700">
                      <span className="material-symbols-outlined text-3xl">check_circle</span>
                    </div>
                  </div>
                </div>

                <h2 className="text-2xl font-headline font-extrabold tracking-tight text-on-surface mb-6">Patient Registry</h2>

                {/* Grid of Patients */}
                {patientsWithRisk.length === 0 ? (
                  <div className="col-span-1 md:col-span-2 lg:col-span-3 py-12 px-6 text-center bg-surface-container-lowest rounded-3xl shadow-sm border border-outline-variant/10">
                    <p className="text-slate-500 font-medium text-lg">No patient data available yet</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {patientsWithRisk.map(p => (
                      <div key={p.id} onClick={() => setSelectedPatient(p)} className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm border border-outline-variant/10 cursor-pointer hover:shadow-lg hover:border-primary/20 hover:-translate-y-1 transition-all group">
                        <div className="flex justify-between items-start mb-5">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center font-headline font-bold text-lg">{(p.name || 'U').charAt(0)}</div>
                            <div>
                              <h3 className="font-bold text-on-surface text-lg leading-tight group-hover:text-primary transition-colors">{p.name}</h3>
                              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">ID: PT-{1000 + p.id}</p>
                            </div>
                          </div>
                        </div>
                        <div className="mb-4">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 text-[11px] uppercase font-bold tracking-wider rounded-full border ${p.level === 'High Risk' ? 'bg-rose-50 text-rose-700 border-rose-200' : p.level === 'Medium Risk' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${p.level === 'High Risk' ? 'bg-rose-500' : p.level === 'Medium Risk' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                            {p.level}
                          </span>
                        </div>
                        <p className="text-sm text-secondary line-clamp-2 leading-relaxed h-10">{p.summary}</p>
                        <div className="mt-5 pt-5 border-t border-outline-variant/10 flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-400">C-Score: <span className="text-primary text-base font-extrabold">{p.score}</span></span>
                          <span className="text-xs font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity">View Details &rarr;</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Detailed View Modal Form */}
            {role === "doctor" && selectedPatient && (
              <div className="animate-fade-in relative">
                <button onClick={() => setSelectedPatient(null)} className="absolute -top-14 left-0 flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-primary mb-6 transition-colors group">
                  <span className="material-symbols-outlined text-lg group-hover:-translate-x-1 transition-transform">arrow_back</span> Back to Registry
                </button>
                <div className="bg-surface-container-lowest rounded-[2rem] p-8 md:p-12 shadow-sm border border-outline-variant/10">
                  <div className="flex flex-col lg:flex-row justify-between lg:items-center mb-8 gap-6 border-b border-outline-variant/10 pb-8">
                    <div className="flex items-center gap-6">
                      <div className="w-20 h-20 rounded-[1.5rem] bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-4xl font-extrabold shadow-inner">{(selectedPatient.name || 'U').charAt(0)}</div>
                      <div>
                        <h2 className="text-3xl md:text-4xl font-headline font-extrabold text-on-surface tracking-tight mb-1">{selectedPatient.name}</h2>
                        <p className="text-slate-500 text-sm font-bold tracking-widest uppercase">Patient ID: PT-{1000 + selectedPatient.id}</p>
                      </div>
                    </div>
                    <div className="lg:text-right bg-surface-bright p-5 rounded-2xl border border-outline-variant/20 flex lg:flex-col justify-between items-center lg:items-end">
                      <div className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${selectedPatient.level === 'Low Risk' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : selectedPatient.level === 'Medium Risk' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                        <span className={`w-2 h-2 rounded-full ${selectedPatient.level === 'High Risk' ? 'bg-rose-500' : selectedPatient.level === 'Medium Risk' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                        {selectedPatient.level}
                      </div>
                      <p className="text-sm font-bold text-slate-500">C-Score: <span className="text-xl font-extrabold text-primary">{selectedPatient.score}/100</span></p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                    <div>
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Diagnostics Metrics breakdown</h3>
                      <ul className="space-y-3">
                        <li className="flex justify-between items-center p-4 bg-blue-50/50 rounded-xl border border-blue-100/50"><span className="text-blue-800 font-medium flex items-center gap-2"><span className="material-symbols-outlined text-sm text-blue-600">psychology</span> Episodic Memory</span> <span className="font-extrabold text-blue-700">{selectedPatient.memoryScore} <span className="text-xs text-blue-400">/ 5</span></span></li>
                        <li className="flex justify-between items-center p-4 bg-emerald-50/50 rounded-xl border border-emerald-100/50"><span className="text-emerald-800 font-medium flex items-center gap-2"><span className="material-symbols-outlined text-sm text-emerald-600">bolt</span> Processing Speed</span> <span className="font-extrabold text-emerald-700">{selectedPatient.reactionTime} <span className="text-xs text-emerald-400">ms</span></span></li>
                        <li className="flex justify-between items-center p-4 bg-amber-50/50 rounded-xl border border-amber-100/50"><span className="text-amber-800 font-medium flex items-center gap-2"><span className="material-symbols-outlined text-sm text-amber-600">center_focus_strong</span> Sustained Attention</span> <span className="font-extrabold text-amber-700">{selectedPatient.attentionScore} <span className="text-xs text-amber-400">pts</span></span></li>
                        <li className="flex justify-between items-center p-4 bg-purple-50/50 rounded-xl border border-purple-100/50"><span className="text-purple-800 font-medium flex items-center gap-2"><span className="material-symbols-outlined text-sm text-purple-600">dataset</span> Logic Patterns</span> <span className="font-extrabold text-purple-700">{selectedPatient.patternScore} <span className="text-xs text-purple-400">/ 5</span></span></li>
                        <li className="flex justify-between items-center p-4 bg-orange-50/50 rounded-xl border border-orange-100/50"><span className="text-orange-800 font-medium flex items-center gap-2"><span className="material-symbols-outlined text-sm text-orange-600">grid_view</span> Spatial Sequence</span> <span className="font-extrabold text-orange-700"><span className="text-xs text-orange-400">Lvl</span> {selectedPatient.sequenceScore}</span></li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">AI Scan Synthesis</h3>
                      <div className="bg-surface-container-low p-6 md:p-8 rounded-2xl h-[calc(100%-2.5rem)] shadow-inner border border-outline-variant/20 flex flex-col justify-center">
                        <span className="material-symbols-outlined text-3xl text-primary/30 mb-4">analytics</span>
                        <p className="text-slate-700 leading-relaxed font-body text-lg">{selectedPatient.summary}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><span className="material-symbols-outlined text-base">edit_note</span> Practitioner Clinical Notes</h3>
                    <div className="relative">
                      <textarea className="w-full bg-surface-bright border border-outline-variant/30 rounded-2xl p-5 h-32 md:h-40 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-none text-slate-700 placeholder-slate-400" placeholder={`Add clinical notes, prescription changes, or follow-up plans for ${selectedPatient.name}...`}></textarea>
                    </div>
                    <div className="mt-4 flex justify-end">
                      <button className="px-8 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/30 hover:bg-blue-600 hover:-translate-y-0.5 transition-all text-sm tracking-wide">Save Secure Notes</button>
                    </div>
                  </div>
                </div>
              </div>
            )}


            {/* ======== PATIENT VIEW ======== */}
            {role === "patient" && (
              <>
                {/* Patient Profile Header */}
                <div className="bg-surface-container-lowest rounded-[2rem] p-6 lg:p-8 mb-8 flex flex-col sm:flex-row items-center sm:items-start lg:items-center gap-6 shadow-sm border border-outline-variant/10 animate-fade-in">
                  <div className="w-20 h-20 rounded-[1.5rem] bg-blue-50 text-blue-600 flex items-center justify-center font-headline font-extrabold text-3xl shadow-inner border border-blue-100/50 flex-shrink-0">
                    {patientInfo.name !== "Guest" ? patientInfo.name.charAt(0).toUpperCase() : "G"}
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <h2 className="text-3xl font-extrabold font-headline text-slate-800 tracking-tight">
                      Welcome, {patientInfo.name !== "Guest" ? patientInfo.name.split(" ")[0] : "Guest"}
                    </h2>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-3">
                      <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500 bg-slate-50 border border-slate-100 px-4 py-1.5 rounded-full">
                        <span className="material-symbols-outlined text-sm">calendar_month</span> Age: {patientInfo.age}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500 bg-slate-50 border border-slate-100 px-4 py-1.5 rounded-full">
                        <span className="material-symbols-outlined text-sm">transgender</span> {patientInfo.gender}
                      </span>
                    </div>
                  </div>
                  <div className="hidden md:block">
                    <button onClick={() => navigate('/patient-form')} className="w-12 h-12 rounded-full border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 flex items-center justify-center transition-all bg-white shadow-sm">
                      <span className="material-symbols-outlined text-[20px]">edit</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                  <div className="lg:col-span-8 space-y-8">
                    {/* My Progress Section */}
                    <div className="bg-surface-container-low rounded-[2rem] p-8">
                      <div className="flex justify-between items-end mb-8">
                        <div>
                          <h2 className="text-2xl font-headline font-extrabold tracking-tight text-on-surface">My Progress</h2>
                          <p className="text-slate-500 text-xs">Composite Cognitive Performance Score</p>
                        </div>
                      </div>

                      <div className="h-64 flex items-end gap-2 px-4 border-b border-slate-200/50 pb-2">
                        <div className="flex-grow bg-primary/10 rounded-t-lg h-2/3 hover:bg-primary/20 transition-colors"></div>
                        <div className="flex-grow bg-primary/10 rounded-t-lg h-3/4 hover:bg-primary/20 transition-colors"></div>
                        <div className="flex-grow bg-primary/10 rounded-t-lg h-1/2 hover:bg-primary/20 transition-colors"></div>

                        <div className="flex-grow bg-primary rounded-t-lg transition-colors relative group shadow-lg shadow-primary/30" style={{ height: compositeScore ? `${compositeScore}%` : '5%' }}>
                          <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-on-surface text-white text-[10px] py-1 px-2 rounded opacity-100">
                            {compositeScore || "0"}
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between mt-4 px-2 text-[10px] font-bold text-slate-400 tracking-wider">
                        <span>Prev</span><span>Tests</span><span>Current</span>
                      </div>
                    </div>

                    {/* Score List */}
                    <div className="bg-surface-container-lowest rounded-[2rem] p-8 shadow-sm">
                      <h2 className="text-xl font-headline font-extrabold tracking-tight text-on-surface mb-6">Recent Scores</h2>
                      <div className="space-y-4">

                        <div className="flex items-center justify-between p-4 bg-surface rounded-2xl group hover:shadow-md transition-all">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed-variant">
                              <span className="material-symbols-outlined">memory</span>
                            </div>
                            <div>
                              <p className="text-sm font-bold text-on-surface">Memory Function</p>
                              <p className="text-[11px] text-slate-500">Latest Assessment</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-headline font-extrabold text-tertiary">
                              {memoryScore !== null ? `${memoryScore}/5` : "--"}
                            </p>
                            <p className={`text-[10px] font-bold uppercase ${memoryScore >= 4 ? 'text-green-500' : 'text-slate-400'}`}>
                              {memoryScore >= 4 ? 'Optimal' : memoryScore ? 'Average' : 'Untested'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-surface rounded-2xl group hover:shadow-md transition-all">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant">
                              <span className="material-symbols-outlined">timer</span>
                            </div>
                            <div>
                              <p className="text-sm font-bold text-on-surface">Processing Speed</p>
                              <p className="text-[11px] text-slate-500">Latest Assessment</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-headline font-extrabold text-primary">
                              {reactionTime !== null ? `${reactionTime}ms` : "--"}
                            </p>
                            <p className={`text-[10px] font-bold uppercase ${reactionTime < 300 && reactionTime !== null ? 'text-green-500' : 'text-slate-400'}`}>
                              {reactionTime < 300 && reactionTime !== null ? 'Optimal' : reactionTime ? 'Average' : 'Untested'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-surface rounded-2xl group hover:shadow-md transition-all">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-secondary-container flex items-center justify-center text-on-secondary-container">
                              <span className="material-symbols-outlined">center_focus_strong</span>
                            </div>
                            <div>
                              <p className="text-sm font-bold text-on-surface">Attention Scope</p>
                              <p className="text-[11px] text-slate-500">Latest Assessment</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-headline font-extrabold text-secondary">
                              {attentionScore !== null ? `${attentionScore} pts` : "--"}
                            </p>
                            <p className={`text-[10px] font-bold uppercase ${attentionScore >= 10 ? 'text-green-500' : 'text-slate-400'}`}>
                              {attentionScore >= 10 ? 'Optimal' : attentionScore ? 'Average' : 'Untested'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-surface rounded-2xl group hover:shadow-md transition-all">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-tertiary-container flex items-center justify-center text-on-tertiary-container">
                              <span className="material-symbols-outlined">dataset</span>
                            </div>
                            <div>
                              <p className="text-sm font-bold text-on-surface">Cognitive Patterns</p>
                              <p className="text-[11px] text-slate-500">Latest Assessment</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-headline font-extrabold text-tertiary">
                              {patternScore !== null ? `${patternScore}/5` : "--"}
                            </p>
                            <p className={`text-[10px] font-bold uppercase ${patternScore >= 4 ? 'text-green-500' : 'text-slate-400'}`}>
                              {patternScore >= 4 ? 'Optimal' : patternScore ? 'Average' : 'Untested'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-surface rounded-2xl group hover:shadow-md transition-all">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600">
                              <span className="material-symbols-outlined">grid_view</span>
                            </div>
                            <div>
                              <p className="text-sm font-bold text-on-surface">Spatial Memory</p>
                              <p className="text-[11px] text-slate-500">Latest Sequence Game</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-headline font-extrabold text-orange-600">
                              {sequenceScore !== null ? `Lvl ${sequenceScore}` : "--"}
                            </p>
                            <p className={`text-[10px] font-bold uppercase ${sequenceScore >= 6 ? 'text-green-500' : 'text-slate-400'}`}>
                              {sequenceScore >= 6 ? 'Optimal' : sequenceScore ? 'Average' : 'Untested'}
                            </p>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                  {/* Side Column */}
                  <div className="lg:col-span-4 space-y-8">
                    <div onClick={() => navigate('/summary')} className="cursor-pointer group bg-surface-container-high rounded-[2rem] p-8 shadow-sm hover:shadow-lg transition-all border border-transparent hover:border-primary/20">
                      <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-headline font-extrabold tracking-tight text-on-surface group-hover:text-primary transition-colors">AI Summary Report</h2>
                        <span className="material-symbols-outlined text-primary">arrow_forward</span>
                      </div>
                      <p className="text-sm text-slate-600">
                        View your comprehensive cognitive performance analysis and risk assessment powered by NeuroSense AI.
                      </p>
                    </div>

                    <div className="bg-surface-container-lowest rounded-[2rem] p-8 shadow-sm">
                      <h3 className="text-sm font-bold text-on-surface mb-4">Neural Activity Processing</h3>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                            <span>SYNAPTIC LOAD</span>
                            <span>42%</span>
                          </div>
                          <div className="pulse-line rounded-full"></div>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </>
            )}

            {/* Fallback */}
            {!role && (
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-sm text-center">
                <p className="text-lg text-slate-600 mb-4">No role selected. Return home to select a profile.</p>
                <button onClick={() => navigate("/")} className="px-6 py-3 signature-gradient text-white rounded-xl font-bold">Go Back Home</button>
              </div>
            )}

          </div>
        </main>
      </div>

    </div>
  );
};

export default Dashboard;