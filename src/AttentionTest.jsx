import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AttentionTest() {
  const [grid, setGrid] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const navigate = useNavigate();

  const generateGrid = () => {
    const letters = [];
    const pool = "BCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let i = 0; i < 15; i++) {
      letters.push({ id: `rand-${i}`, char: pool[Math.floor(Math.random() * pool.length)] });
    }
    // Insert "A" at a random position
    const aIndex = Math.floor(Math.random() * 16);
    letters.splice(aIndex, 0, { id: 'target-a', char: 'A' });
    setGrid(letters);
  };

  useEffect(() => {
    let timer;
    if (isPlaying && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (isPlaying && timeLeft === 0) {
      setGameOver(true);
      setIsPlaying(false);
      localStorage.setItem("attentionScore", score);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, timeLeft, score]);

  const startGame = () => {
    setScore(0);
    setTimeLeft(15);
    setGameOver(false);
    setIsPlaying(true);
    generateGrid();
  };

  const handleLetterClick = (char) => {
    if (!isPlaying) return;
    if (char === 'A') {
      setScore(prev => prev + 1);
    } else {
      setScore(prev => (prev > 0 ? prev - 1 : 0));
    }
    generateGrid();
  };

  const getRiskLevel = () => {
    if (score >= 10) return "Low Risk";
    if (score >= 5) return "Medium Risk";
    return "High Risk";
  };

  const getSuggestion = () => {
    if (score >= 10) return "Great focus and attention to detail!";
    if (score >= 5) return "Average attention span, try practicing focus exercises.";
    return "Consider taking more frequent breaks and practicing attention exercises.";
  };

  return (
    <div className="bg-white font-body text-gray-900 min-h-screen">
      {/* TopNavBar */}
      <header className="fixed top-0 w-full z-50 glass-nav shadow-sm flex justify-between items-center px-8 py-4">
        <div className="text-xl font-bold tracking-tighter text-blue-700 font-headline cursor-pointer" onClick={() => navigate("/")}>NeuroSense AI</div>
        <nav className="hidden md:flex gap-8 items-center">
          <button onClick={() => navigate("/")} className="font-headline text-sm font-medium tracking-tight text-gray-900 hover:text-blue-600 transition-colors">Home</button>
          <button onClick={() => navigate("/dashboard")} className="font-headline text-sm font-medium tracking-tight text-gray-900 hover:text-blue-600 transition-colors">Dashboard</button>
          <button onClick={() => navigate("/help")} className="font-headline text-sm font-medium tracking-tight text-gray-900 hover:text-blue-600 transition-colors">Help</button>
        </nav>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/")} className="text-sm font-medium text-primary hover:underline">Role Switcher</button>
          <span className="material-symbols-outlined text-on-surface-variant text-2xl cursor-pointer">account_circle</span>
        </div>
      </header>

      <div className="flex pt-16 min-h-screen">
        {/* SideNavBar */}
        <aside className="h-screen w-64 bg-white hidden lg:flex flex-col pt-20 pb-8 px-4 fixed left-0">
          <div className="mb-8 px-2">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>biotech</span>
              <h3 className="text-lg font-bold text-blue-700 font-headline">Test Flow</h3>
            </div>
            <p className="text-xs text-on-surface-variant font-medium">Attention Assessment</p>
          </div>
          <nav className="flex flex-col gap-2 flex-grow">
            <button className="flex items-center gap-3 px-4 py-3 bg-white text-blue-700 rounded-l-xl shadow-sm font-semibold transition-all duration-300">
              <span className="material-symbols-outlined">psychology</span>
              <span>Cognitive Test</span>
            </button>
            <button className="flex items-center gap-3 px-4 py-3 text-gray-900 hover:bg-slate-100 hover:pl-6 transition-all duration-300">
              <span className="material-symbols-outlined">query_stats</span>
              <span>Analysis</span>
            </button>
          </nav>
          <button onClick={() => navigate("/dashboard")} className="mt-auto w-full py-3 bg-primary text-white rounded-xl font-semibold shadow-md hover:opacity-100 transition-opacity">
            Exit Session
          </button>
        </aside>

        {/* Main Content Canvas */}
        <main className="flex-grow lg:ml-64 p-6 md:p-12 flex flex-col items-center">
            {/* Cognitive Test Progress Shell */}
            <div className="w-full max-w-4xl bg-white p-1 rounded-full mb-12 relative mt-4">
                <div className="bg-primary h-2 rounded-full relative overflow-hidden transition-all duration-500 mt-0" style={{ width: gameOver ? '100%' : (isPlaying ? '50%' : '10%') }}>
                    <div className="pulse-line w-full absolute top-0 left-0"></div>
                </div>
                <div className="absolute -top-8 left-0 w-full flex justify-between text-xs font-bold text-on-surface-variant uppercase tracking-widest">
                    <span>Session Progress: {gameOver ? '100%' : (isPlaying ? '50%' : '10%')}</span>
                </div>
            </div>

            {/* Focus Container */}
            <section className="w-full max-w-4xl flex justify-center">
                <div className="w-full max-w-2xl bg-white p-8 md:p-12 rounded-[2rem] shadow-sm border border-outline-variant/15 text-center">
                  
                  {!isPlaying && !gameOver ? (
                    <div>
                      <span className="inline-block px-3 py-1 bg-tertiary-fixed text-on-tertiary-fixed-variant text-[10px] font-bold uppercase tracking-wider rounded-full mb-6">Instructions</span>
                      <h1 className="font-headline text-3xl md:text-3xl font-extrabold text-gray-900 leading-tight mb-8">
                          Find and Click "A"
                      </h1>
                      <p className="text-slate-600 mb-8 max-w-lg mx-auto">
                        A grid of letters will appear. Quickly find and tap on the letter "A". Correct clicks increase your score, but wrong ones deduct points. You have 15 seconds.
                      </p>
                      <button onClick={startGame} className="w-full py-4 bg-primary text-white font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-transform">
                          Start Test
                      </button>
                    </div>
                  ) : isPlaying ? (
                    <div>
                      <div className="flex justify-between items-center mb-6">
                        <span className="inline-block px-3 py-1 bg-primary-fixed text-on-primary-fixed-variant text-[10px] font-bold uppercase tracking-wider rounded-full">Score: {score}</span>
                        <div className="flex items-center gap-2 text-primary font-bold">
                          <span className="material-symbols-outlined text-sm animate-spin">timer</span>
                          <span>{timeLeft}s</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 mb-8">
                        {grid.map((item, idx) => (
                           <button 
                             key={`${item.id}-${idx}`}
                             onClick={() => handleLetterClick(item.char)}
                             className="h-16 text-2xl font-bold bg-white border border-outline-variant rounded-xl hover:bg-slate-100 hover:border-primary transition-all shadow-sm active:scale-95"
                           >
                             {item.char}
                           </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <span className="inline-block px-3 py-1 bg-white text-on-surface-variant text-[10px] font-bold uppercase tracking-wider rounded-full mb-4">Results</span>
                      <h2 className="font-headline text-4xl font-extrabold text-gray-900 mb-2">
                        Your Score: <span className="text-primary">{score}</span>
                      </h2>
                      
                      <div className={`mt-6 p-6 rounded-2xl ${score >= 10 ? 'bg-emerald-50 border border-emerald-100' : score >= 5 ? 'bg-amber-50 border border-amber-100' : 'bg-rose-50 border border-rose-100'}`}>
                        <h3 className={`text-lg font-bold mb-2 ${score >= 10 ? 'text-emerald-700' : score >= 5 ? 'text-amber-700' : 'text-rose-700'}`}>
                          Risk Level: {getRiskLevel()}
                        </h3>
                        <p className={`text-sm ${score >= 10 ? 'text-emerald-600' : score >= 5 ? 'text-amber-600' : 'text-rose-600'}`}>
                          {getSuggestion()}
                        </p>
                      </div>

                      <div className="mt-8 flex gap-4">
                        <button onClick={startGame} className="flex-1 py-4 bg-white text-gray-900 font-bold rounded-xl hover:bg-white-variant transition-colors">
                            Try Again
                        </button>
                        <button onClick={() => navigate("/dashboard")} className="flex-1 py-4 bg-primary text-white font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-transform">
                            Continue
                        </button>
                      </div>
                    </div>
                  )}

                </div>
            </section>
        </main>
      </div>
    </div>
  );
}
