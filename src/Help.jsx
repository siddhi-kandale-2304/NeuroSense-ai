import React from 'react';
import { useNavigate } from 'react-router-dom';

const Help = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-surface font-body text-on-surface min-h-screen p-8">
      <div className="max-w-4xl mx-auto bg-surface-container-lowest rounded-[2rem] p-8 md:p-12 shadow-sm border border-outline-variant/10 mt-12 md:mt-20">
        <h1 className="text-4xl font-headline font-extrabold tracking-tighter text-primary mb-8">Help & User Guide</h1>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl md:text-2xl font-headline font-bold text-on-surface mb-4">1. About NeuroSense AI</h2>
            <p className="text-slate-600 leading-relaxed text-sm md:text-base">
              NeuroSense AI is an early screening tool that evaluates cognitive health using simple tests like memory and reaction time.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-headline font-bold text-on-surface mb-4">2. How to Use (Patient)</h2>
            <ul className="list-disc list-inside text-slate-600 leading-relaxed space-y-2 text-sm md:text-base">
              <li>Step 1: Enter your details</li>
              <li>Step 2: Take cognitive tests (Memory, Reaction, etc.)</li>
              <li>Step 3: View your results in Dashboard</li>
              <li>Step 4: Check Summary for analysis</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-headline font-bold text-on-surface mb-4">3. Understanding Scores</h2>
            <ul className="list-disc list-inside text-slate-600 leading-relaxed space-y-2 text-sm md:text-base">
              <li><span className="font-semibold text-slate-800">Memory Score:</span> Based on recall accuracy</li>
              <li><span className="font-semibold text-slate-800">Reaction Time:</span> Faster = better cognitive processing</li>
              <li><span className="font-semibold text-slate-800">Risk Levels:</span>
                <ul className="list-none md:list-disc list-inside md:ml-6 mt-2 space-y-2">
                  <li><span className="text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded">Low Risk</span> → Normal cognitive behavior</li>
                  <li><span className="text-amber-600 font-bold bg-amber-50 px-2 py-1 rounded">Medium Risk</span> → Slight concern</li>
                  <li><span className="text-rose-600 font-bold bg-rose-50 px-2 py-1 rounded">High Risk</span> → Needs attention</li>
                </ul>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-headline font-bold text-on-surface mb-4">4. Doctor Dashboard</h2>
            <ul className="list-disc list-inside text-slate-600 leading-relaxed space-y-2 text-sm md:text-base">
              <li>View all patient records</li>
              <li>Analyze cognitive scores</li>
              <li>Monitor risk levels</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-headline font-bold text-on-surface mb-4">5. Caretaker Dashboard</h2>
            <ul className="list-disc list-inside text-slate-600 leading-relaxed space-y-2 text-sm md:text-base">
              <li>Select a patient</li>
              <li>View their report</li>
              <li>Monitor progress over time</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-headline font-bold text-on-surface mb-4">6. Navigation Help</h2>
            <ul className="list-disc list-inside text-slate-600 leading-relaxed space-y-2 text-sm md:text-base">
              <li><span className="font-semibold text-slate-800">Dashboard</span> → Overview of data</li>
              <li><span className="font-semibold text-slate-800">Tests</span> → Perform assessments</li>
              <li><span className="font-semibold text-slate-800">Summary</span> → AI-generated report</li>
            </ul>
          </section>

          <div className="pt-8 border-t border-outline-variant/10 text-center md:text-left">
            <button 
              onClick={() => navigate("/")} 
              className="px-8 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/30 hover:bg-blue-600 hover:-translate-y-0.5 transition-all text-sm tracking-wide"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;
