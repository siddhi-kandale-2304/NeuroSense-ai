import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

export default function MemorySequenceGame() {
  const [sequence, setSequence] = useState([]);
  const [userStep, setUserStep] = useState(0);
  const [score, setScore] = useState(0);
  const [activeSquare, setActiveSquare] = useState(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAIMove, setIsAIMove] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    if (gameOver) {
      localStorage.setItem("sequenceScore", score);
    }
  }, [gameOver, score]);

  const playSequence = async (seq) => {
    setIsAIMove(true);
    setUserStep(0);
    await sleep(600);
    
    for (let i = 0; i < seq.length; i++) {
      setActiveSquare(seq[i]);
      await sleep(400);
      setActiveSquare(null);
      await sleep(200);
    }
    
    setIsAIMove(false);
  };

  const startGame = () => {
    setScore(0);
    setGameOver(false);
    setIsPlaying(true);
    
    const firstMove = Math.floor(Math.random() * 9);
    setSequence([firstMove]);
    playSequence([firstMove]);
  };

  const handleSquareClick = async (index) => {
    if (isAIMove || gameOver || !isPlaying) return;

    // Visual feedback for the click
    setActiveSquare(index);
    setTimeout(() => setActiveSquare(null), 200);

    if (index === sequence[userStep]) {
      if (userStep + 1 === sequence.length) {
        // Round passed
        setScore(prev => prev + 1);
        setIsAIMove(true); // Lock user input
        
        const nextMove = Math.floor(Math.random() * 9);
        const newSeq = [...sequence, nextMove];
        setSequence(newSeq);
        
        await sleep(800);
        playSequence(newSeq);
      } else {
        setUserStep(prev => prev + 1);
      }
    } else {
      // Wrong move
      setIsPlaying(false);
      setGameOver(true);
    }
  };

  const getRiskLevel = () => {
    if (score >= 6) return "Low Risk";
    if (score >= 3) return "Medium Risk";
    return "High Risk";
  };

  const getSuggestion = () => {
    if (score >= 6) return "Outstanding working memory capacity!";
    if (score >= 3) return "Average spatial memory. Keep practicing focus games.";
    return "Consider practicing daily memory retention exercises.";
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
            <p className="text-xs text-on-surface-variant font-medium">Spatial Memory</p>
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
            {/* Focus Container */}
            <section className="w-full max-w-4xl flex justify-center mt-8">
                <div className="w-full max-w-2xl bg-white p-8 md:p-12 rounded-[2rem] shadow-sm border border-outline-variant/15 text-center">
                  
                  {!isPlaying && !gameOver ? (
                    <div>
                      <span className="inline-block px-3 py-1 bg-tertiary-fixed text-on-tertiary-fixed-variant text-[10px] font-bold uppercase tracking-wider rounded-full mb-6">Instructions</span>
                      <h1 className="font-headline text-3xl md:text-3xl font-extrabold text-gray-900 leading-tight mb-8">
                          Memory Sequence Game
                      </h1>
                      <p className="text-slate-600 mb-8 max-w-lg mx-auto">
                        Watch carefully as the tiles light up in a random pattern. When it's your turn, repeat the sequence in the exact order. Each correct round adds one more tile to remember!
                      </p>
                      <button onClick={startGame} className="w-full py-4 bg-primary text-white font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-transform">
                          Start Game
                      </button>
                    </div>
                  ) : isPlaying ? (
                    <div>
                      <div className="flex justify-between items-center mb-6">
                        <span className="inline-block px-4 py-1 bg-primary-fixed text-on-primary-fixed-variant text-[12px] font-bold tracking-wider rounded-full">Score: {score}</span>
                        <div className={`px-4 py-1 rounded-full text-sm font-bold tracking-wider ${isAIMove ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                           {isAIMove ? 'Watch carefully...' : 'Your turn!'}
                        </div>
                      </div>
                      
                      <div className="flex justify-center mb-8">
                        <div className="grid grid-cols-3 gap-3 w-64 h-64 md:w-80 md:h-80">
                          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => (
                             <button 
                               key={index}
                               onClick={() => handleSquareClick(index)}
                               disabled={isAIMove}
                               className={`rounded-2xl transition-all shadow-sm ${
                                  activeSquare === index 
                                    ? 'bg-primary scale-95 shadow-inner' 
                                    : 'bg-white border border-outline-variant hover:bg-slate-100'
                               }`}
                             >
                             </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <span className="inline-block px-3 py-1 bg-white text-on-surface-variant text-[10px] font-bold uppercase tracking-wider rounded-full mb-4">Game Over</span>
                      <h2 className="font-headline text-4xl font-extrabold text-gray-900 mb-2">
                        Total Score: <span className="text-primary">{score}</span>
                      </h2>
                      
                      <div className={`mt-6 p-6 rounded-2xl ${score >= 6 ? 'bg-emerald-50 border border-emerald-100' : score >= 3 ? 'bg-amber-50 border border-amber-100' : 'bg-rose-50 border border-rose-100'}`}>
                        <h3 className={`text-lg font-bold mb-2 ${score >= 6 ? 'text-emerald-700' : score >= 3 ? 'text-amber-700' : 'text-rose-700'}`}>
                          Risk Level: {getRiskLevel()}
                        </h3>
                        <p className={`text-sm ${score >= 6 ? 'text-emerald-600' : score >= 3 ? 'text-amber-600' : 'text-rose-600'}`}>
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
