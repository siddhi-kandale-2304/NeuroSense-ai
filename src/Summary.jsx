import React from "react";
import { useNavigate } from "react-router-dom";

const MetricCard = ({ title, pct, icon, color, text, fill }) => (
    <div className="bg-white rounded-xl p-4 md:p-6 shadow-sm border border-gray-200 text-center flex flex-col items-center hover:shadow-md transition-shadow">
       <div className={`w-12 h-12 rounded-full ${color} flex items-center justify-center mb-4`}>
          <span className={`material-symbols-outlined ${text} text-2xl`}>{icon}</span>
       </div>
       <p className="text-[10px] md:text-xs font-bold text-gray-700 uppercase tracking-widest mb-2">{title}</p>
       <p className="text-xl md:text-2xl font-extrabold font-headline text-gray-900 mb-4">{Math.round(pct)}%</p>
       <div className="w-full bg-white-variant h-1.5 rounded-full overflow-hidden">
          <div className={`${fill} h-full transition-all duration-1000 ease-out`} style={{ width: `${pct}%` }}></div>
       </div>
    </div>
);

const Summary = () => {
    const navigate = useNavigate();

    const memoryScore = parseInt(localStorage.getItem("memoryScore") || "0");
    const reactionTime = parseInt(localStorage.getItem("reactionTime") || "1000");
    const attentionScore = parseInt(localStorage.getItem("attentionScore") || "0");
    const patternScore = parseInt(localStorage.getItem("patternScore") || "0");
    const sequenceScore = parseInt(localStorage.getItem("sequenceScore") || "0");

    const patientInfo = JSON.parse(localStorage.getItem("patientInfo")) || {};
    const age = parseInt(patientInfo.age) || 35; // Default to 30-50 range if no age

    // Age-based scoring logic
    let memLevel = "";
    if (age < 30) {
        if (memoryScore >= 4) memLevel = "Excellent";
        else if (memoryScore >= 2) memLevel = "Average";
        else memLevel = "Poor";
    } else if (age <= 50) {
        if (memoryScore >= 3) memLevel = "Good";
        else if (memoryScore >= 2) memLevel = "Average";
        else memLevel = "Poor";
    } else {
        if (memoryScore >= 2) memLevel = "Acceptable";
        else if (memoryScore === 1) memLevel = "Needs Improvement";
        else memLevel = "Poor";
    }

    let reactLevel = "";
    if (age < 30) {
        if (reactionTime < 300) reactLevel = "Excellent";
        else if (reactionTime <= 600) reactLevel = "Average";
        else reactLevel = "Slow";
    } else if (age <= 50) {
        if (reactionTime < 400) reactLevel = "Good";
        else if (reactionTime <= 700) reactLevel = "Average";
        else reactLevel = "Slow";
    } else {
        if (reactionTime < 500) reactLevel = "Acceptable";
        else if (reactionTime <= 800) reactLevel = "Average";
        else reactLevel = "Slow";
    }

    const getOverallRisk = () => {
        let poorCount = 0;
        let avgCount = 0;
        
        if (memLevel === "Poor" || memLevel === "Needs Improvement") poorCount++;
        else if (memLevel === "Average") avgCount++;
        
        if (reactLevel === "Slow") poorCount++;
        else if (reactLevel === "Average") avgCount++;

        if (poorCount >= 2) return "High Risk";
        if (poorCount === 1) return "Medium Risk";
        if (avgCount >= 2) return "Medium Risk";
        return "Low Risk";
    };

    const risk = getOverallRisk();

    const getAdvice = () => {
        if (risk === "Low Risk") return "Cognitive performance is strong for your age group. Maintain current lifestyle.";
        if (risk === "Medium Risk") return "Some variance from your age baseline. Practice brain exercises and monitor regularly.";
        return "Significant deviations from age-adjusted baselines. Consult a professional.";
    };

    const getInsights = () => {
        const strengths = [];
        const weaknesses = [];

        if (memLevel === "Excellent" || memLevel === "Good" || memLevel === "Acceptable") strengths.push(`Age-appropriate memory retention (${memLevel})`);
        else if (memLevel === "Average") strengths.push(`Typical memory recall for age group (${memLevel})`);
        else weaknesses.push(`Memory recall below age baseline (${memLevel})`);

        if (reactLevel === "Excellent" || reactLevel === "Good" || reactLevel === "Acceptable") strengths.push(`Age-appropriate processing speed (${reactLevel})`);
        else if (reactLevel === "Average") strengths.push(`Typical processing speed for age group (${reactLevel})`);
        else weaknesses.push(`Processing speed slower than age baseline (${reactLevel})`);

        if (strengths.length === 0) strengths.push("Awaiting consistent baseline data");
        if (weaknesses.length === 0) weaknesses.push("No significant weaknesses detected against age baseline");

        return { strengths, weaknesses };
    };

    const { strengths, weaknesses } = getInsights();

    // Absolute Percentage Scaling Formulas (For UI Visuals only)
    const memPct = (Math.max(memoryScore, 0) / 5) * 100;
    const reactPct = reactionTime < 200 ? 100 : reactionTime > 1000 ? 10 : Math.floor(100 - ((reactionTime - 200) / 800) * 90);
    const attPct = Math.min((attentionScore / 15) * 100, 100); 
    const patPct = Math.min((Math.max(patternScore, 0) / 5) * 100, 100);
    const seqPct = Math.min((sequenceScore / 8) * 100, 100);

    const compositeScore = Math.floor((memPct + reactPct) / 2);

    return (
        <div className="bg-white font-body text-gray-900 min-h-screen">
          {/* TopNavBar */}
          <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-8 py-4 bg-  shadow-sm">
            <div className="text-xl font-bold tracking-tighter text-blue-700 font-headline cursor-pointer" onClick={() => navigate("/")}>NeuroSense AI</div>
            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => navigate("/")} className="text-gray-900 hover:text-blue-600 transition-colors font-headline text-sm font-medium tracking-tight">Home</button>
              <button onClick={() => navigate("/dashboard")} className="text-gray-900 hover:text-blue-600 transition-colors font-headline text-sm font-medium tracking-tight">Dashboard</button>
              <button onClick={() => navigate("/help")} className="text-gray-900 hover:text-blue-600 transition-colors font-headline text-sm font-medium tracking-tight">Help</button>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => navigate("/")} className="px-4 py-2 text-xs font-semibold rounded-full bg-white text-on-primary-fixed-variant hover:bg-white transition-colors">Role Switcher</button>
              <span className="material-symbols-outlined text-gray-900 cursor-pointer text-2xl">account_circle</span>
            </div>
          </nav>

          <div className="flex pt-16 min-h-screen">
            {/* SideNavBar */}
            <aside className="hidden lg:flex flex-col h-screen w-64 pt-8 pb-8 px-4 bg-slate-50 fixed top-16 border-r-0">
              <div className="mb-8 px-2">
                <div className="flex items-center gap-3 mb-2 p-3 bg-white rounded-xl shadow-sm">
                  <div className="w-10 h-10 rounded-lg bg- flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary">analytics</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 font-headline leading-tight">AI Report</p>
                    <p className="text-[10px] text-gray-900">Current Validation</p>
                  </div>
                </div>
              </div>
              <nav className="flex-1 space-y-1">
                <button onClick={() => navigate("/dashboard")} className="w-full flex items-center gap-3 px-3 py-3 text-gray-900 hover:bg-slate-100 hover:pl-5 transition-all duration-300 rounded-xl">
                  <span className="material-symbols-outlined">query_stats</span>
                  <span className="text-sm font-headline">Dashboard</span>
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-3 bg-white text-blue-700 shadow-sm font-semibold rounded-xl border-l-4 border-blue-600">
                  <span className="material-symbols-outlined">assignment_turned_in</span>
                  <span className="text-sm font-headline">AI Synthesis</span>
                </button>
              </nav>
              <button onClick={() => navigate("/")} className="mt-auto bg-gradient-to-br from-slate-200 to-slate-300 text-gray-700 py-3 px-4 rounded-xl text-sm font-semibold shadow-sm w-full hover:scale-[0.98] transition-transform">
                 Complete Session
              </button>
            </aside>

            {/* Main Content (Canvas) */}
            <main className="flex-1 lg:ml-64 bg-white p-6 md:p-12 overflow-y-auto">
              <div className="max-w-6xl mx-auto">
                {/* Header Section */}
                <header className="mb-12">
                  <span className="inline-block px-3 py-1 bg-white text-on-surface-variant border border-gray-200 text-[10px] font-bold tracking-widest uppercase mb-4 rounded-full">
                     Generated by NeuroSense AI
                  </span>
                  <h1 className="font-headline text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-2">Cognitive Report</h1>
                  <p className="text-gray-900 max-w-2xl leading-relaxed">Your neural diagnostic results have been processed. This multidimensional AI analysis provides a comprehensive overview of your current cognitive wellness map.</p>
                </header>
                
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Overall Score Card */}
                  <div className="md:col-span-8 bg-white rounded-[2rem] p-8 shadow-[0_12px_40px_rgba(11,28,48,0.04)] flex flex-col md:flex-row items-center gap-8 border border-gray-200 cursor-default">
                    <div className="relative w-48 h-48 flex items-center justify-center flex-shrink-0">
                      <svg className="w-full h-full transform -rotate-90 drop-shadow-md">
                        <circle className="text-surface-container-low" cx="96" cy="96" fill="transparent" r="88" stroke="currentColor" strokeWidth="12"></circle>
                        <circle className={`transition-all duration-1000 ease-out ${risk === 'Low Risk' ? 'text-emerald-500' : risk === 'Medium Risk' ? 'text-amber-500' : 'text-rose-500'}`} cx="96" cy="96" fill="transparent" r="88" stroke="currentColor" strokeDasharray="552.92" strokeDashoffset={552.92 - (552.92 * compositeScore) / 100} strokeLinecap="round" strokeWidth="12"></circle>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-5xl font-extrabold font-headline text-gray-900 -mb-1">{compositeScore}</span>
                        <span className="text-[10px] font-bold text-gray-700 tracking-widest uppercase">/ 100 C-Score</span>
                      </div>
                    </div>
                    
                    <div className="flex-1 text-center md:text-left">
                      <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-4 ${risk === 'Low Risk' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : risk === 'Medium Risk' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                        <span className={`w-2 h-2 rounded-full mr-2 ${risk === 'Low Risk' ? 'bg-emerald-500' : risk === 'Medium Risk' ? 'bg-amber-500' : 'bg-rose-500'} animate-pulse`}></span>
                         Status: {risk}
                      </div>
                      <h2 className="text-2xl font-bold font-headline mb-3">{risk === 'Low Risk' ? 'Excellent Neural Stability' : risk === 'Medium Risk' ? 'Moderate Capability Variance' : 'Attention Urgently Required'}</h2>
                      <p className="text-gray-900 text-sm leading-relaxed">{getAdvice()}</p>
                    </div>
                  </div>

                  {/* AI Status Detail */}
                  <div className="md:col-span-4 bg-white rounded-[2rem] p-8 flex flex-col justify-between border border-transparent shadow-sm">
                    <div>
                      <h3 className="text-lg font-bold font-headline mb-4 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">memory</span> System Log
                      </h3>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm border-b border-gray-200 pb-3">
                           <span className="text-gray-900">Analysis Time</span>
                           <span className="font-bold">Just Now</span>
                        </div>
                        <div className="flex justify-between items-center text-sm border-b border-gray-200 pb-3">
                           <span className="text-gray-900">Scan Status</span>
                           <span className={`font-bold ${risk === 'Low Risk' ? 'text-emerald-600' : 'text-amber-600'}`}>Verified</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                           <span className="text-gray-900">Inputs Used</span>
                           <span className="font-bold cursor-help" title="Cognitive composite data">5 Core Metrics</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-8 bg-white rounded-xl p-3 border border-gray-200">
                       <div className="pulse-line mb-3"></div>
                       <p className="text-[10px] text-center uppercase tracking-widest text-primary font-bold">Diagnostics Standardized</p>
                    </div>
                  </div>

                  {/* Detailed 5 Metrics Grid */}
                  <div className="md:col-span-12 grid grid-cols-2 lg:grid-cols-5 gap-4 mt-2">
                     <MetricCard title="Memory" pct={memPct} icon="psychology" color="bg-blue-50" text="text-blue-600" fill="bg-blue-500" />
                     <MetricCard title="Speed" pct={reactPct} icon="bolt" color="bg-emerald-50" text="text-emerald-600" fill="bg-emerald-500" />
                     <MetricCard title="Focus" pct={attPct} icon="center_focus_strong" color="bg-amber-50" text="text-amber-600" fill="bg-amber-500" />
                     <MetricCard title="Logic" pct={patPct} icon="dataset" color="bg-purple-50" text="text-purple-600" fill="bg-purple-500" />
                     <MetricCard title="Spatial" pct={seqPct} icon="grid_view" color="bg-orange-50" text="text-orange-600" fill="bg-orange-500" />
                  </div>
                  
                  {/* AI Strengths & Weaknesses */}
                  <div className="md:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                     {/* Strengths */}
                     <div className="bg-white rounded-[2rem] p-8 md:p-10 border border-emerald-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute -right-10 -top-10 w-40 h-40 bg- rounded-full blur-3xl group-hover:bg- transition-colors"></div>
                        <h3 className="text-xl font-headline font-bold text-emerald-800 mb-6 flex items-center gap-3">
                           <span className="material-symbols-outlined text-emerald-600 p-2 bg-emerald-50 rounded-lg">trending_up</span> Cognitive Strengths
                        </h3>
                        <ul className="space-y-4 relative z-10">
                           {strengths.map((str, i) => (
                              <li key={i} className="flex items-start gap-3 text-sm text-gray-700 font-medium bg- p-3 rounded-xl border border-">
                                 <span className="material-symbols-outlined text-emerald-500 text-[18px] mt-0.5">check_circle</span>
                                 {str}
                              </li>
                           ))}
                        </ul>
                     </div>

                     {/* Weaknesses */}
                     <div className="bg-white rounded-[2rem] p-8 md:p-10 border border-rose-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg- rounded-full blur-3xl group-hover:bg- transition-colors"></div>
                        <h3 className="text-xl font-headline font-bold text-rose-800 mb-6 flex items-center gap-3">
                           <span className="material-symbols-outlined text-rose-600 p-2 bg-rose-50 rounded-lg">warning</span> Areas for Optimization
                        </h3>
                        <ul className="space-y-4 relative z-10">
                           {weaknesses.map((wk, i) => (
                              <li key={i} className="flex items-start gap-3 text-sm text-gray-700 font-medium bg- p-3 rounded-xl border border-">
                                 <span className="material-symbols-outlined text-rose-400 text-[18px] mt-0.5">error_outline</span>
                                 {wk}
                              </li>
                           ))}
                        </ul>
                     </div>
                  </div>

                  {/* Next Steps Section */}
                  <div className="md:col-span-12 mt-4 mb-16">
                    <div className="bg-on-surface rounded-[2rem] p-8 md:p-12 relative overflow-hidden shadow-2xl">
                       <div className="absolute top-0 right-0 w-1/2 h-full opacity-100 pointer-events-none">
                          <img alt="Brain neural network Visualization" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBNXbhuxwGxgILcmYHEUXYD6dWVp5OPZGB3tXqirzKpY3m7aGYEleKoUhlHFsl9RI9bH5zmdQdouSQnd_1OZhhTP10bPCbMoHUoul4Siqy5lzKoehKtdmseYxxDzT3iOvftqDhr1pj35tY_4oEJc_Wo2S1bBUrh3qvSGm2WPcimI0J5uUE1kWq5pW0EsFdN_h92q_WRvLYrZ0ZYLv733tki9DypwGPtIacw5cdCvmeZxvph6VsQyxMDkSYV24-AU6Kt3Q_cP0KRPDg"/>
                       </div>
                       <div className="relative z-10 max-w-xl">
                          <h2 className="text-white font-headline text-3xl font-bold mb-6">Automated Action Plan</h2>
                          <div className="space-y-6 mb-10">
                             <div className="flex gap-4 items-center bg-white/5 p-4 rounded-xl border border-white/10">
                                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-primary/30">1</div>
                                <div>
                                   <p className="text-white font-bold mb-1">Consistency Check</p>
                                   <p className="text-slate-300 text-xs">Return later and complete all 5 tests again to establish a confirmed baseline.</p>
                                </div>
                             </div>
                             <div className="flex gap-4 items-center bg-white/5 p-4 rounded-xl border border-white/10">
                                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-primary/30">2</div>
                                <div>
                                   <p className="text-white font-bold mb-1">Medical Review</p>
                                   <p className="text-slate-300 text-xs">Share this generated AI diagnostic report with your assigned practitioner.</p>
                                </div>
                             </div>
                          </div>
                          <div className="flex flex-wrap gap-4">
                             <button onClick={() => navigate("/dashboard")} className="bg-primary hover:bg-blue-600 text-white px-8 py-4 rounded-xl font-bold tracking-wide transition-all transform hover:-translate-y-1 hover:shadow-lg shadow-primary/50">Return to Dashboard</button>
                             <button onClick={() => window.print()} className="bg-transparent text-white border-2 border-white/20  px-8 py-4 rounded-xl font-bold hover:bg-white transition-all">Export Report</button>
                          </div>
                       </div>
                    </div>
                  </div>

                </div>
              </div>
            </main>
          </div>
        </div>
    );
};

export default Summary;