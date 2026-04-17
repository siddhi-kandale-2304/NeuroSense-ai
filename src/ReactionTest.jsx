import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function ReactionTest() {
  const navigate = useNavigate();

  const [waiting, setWaiting] = useState(true);
  const [startTime, setStartTime] = useState(null);
  const [reactionTime, setReactionTime] = useState(null);
  const [resetId, setResetId] = useState(0);

  useEffect(() => {
    let timer;

    if (waiting) {
      timer = setTimeout(() => {
        setWaiting(false);
        setStartTime(Date.now());
      }, Math.random() * 3000 + 2000);
    }

    return () => clearTimeout(timer);
  }, [waiting, resetId]);

  const handleClick = () => {
    if (!waiting && startTime) {
      const time = Date.now() - startTime;
      setReactionTime(time);

      // ✅ Store individual score
      localStorage.setItem("reactionTime", time);

      // 🔥 UPDATE CORRECT PATIENT
      try {
        const patients = JSON.parse(localStorage.getItem("patients")) || [];
        const patientInfo = JSON.parse(localStorage.getItem("patientInfo"));

        if (patients.length > 0) {
          let targetIndex = patients.length - 1; // fallback
          if (patientInfo && patientInfo.name) {
            const existingIndex = patients.findIndex(
              p => p.name.toLowerCase() === patientInfo.name.toLowerCase()
            );
            if (existingIndex !== -1) {
              targetIndex = existingIndex;
            }
          }
          patients[targetIndex].reactionTime = time;
        }

        localStorage.setItem("patients", JSON.stringify(patients));

        console.log("Updated Patients:", patients);
      } catch (e) {
        console.log("Error updating reaction data");
      }
    }
  };

  const handleTryAgain = () => {
    setWaiting(true);
    setStartTime(null);
    setReactionTime(null);
    setResetId((prev) => prev + 1);
  };

  return (
    <div className="bg-white min-h-screen text-gray-900">

      {/* Top Nav */}
      <header className="fixed top-0 w-full z-50 shadow-sm flex justify-between items-center px-8 py-4 bg-white border-b">
        <div
          className="text-xl font-bold text-blue-700 cursor-pointer"
          onClick={() => navigate("/")}
        >
          NeuroSense AI
        </div>

        <nav className="hidden md:flex gap-8 items-center text-gray-700 font-medium">
          <button onClick={() => navigate("/")}>Home</button>
          <button onClick={() => navigate("/dashboard")}>Dashboard</button>
        </nav>
      </header>

      <div className="flex pt-20 min-h-screen">

        {/* Sidebar */}
        <aside className="h-screen w-64 hidden lg:flex flex-col pt-10 px-4 bg-gray-50 border-r">
          <button
            onClick={() => navigate("/dashboard")}
            className="mt-auto w-full py-3 bg-blue-600 text-white rounded-xl font-semibold"
          >
            Exit Session
          </button>
        </aside>

        {/* Main */}
        <main className="flex-grow lg:ml-64 p-6 flex flex-col items-center">

          <h1 className="text-3xl font-bold mb-10">
            Reaction Time Test
          </h1>

          <div className="w-full max-w-xl text-center bg-white shadow-md rounded-2xl p-8">

            {reactionTime === null ? (
              <div>

                <p className="mb-6 text-lg font-medium">
                  {waiting ? "Wait for green..." : "CLICK NOW!"}
                </p>

                <button
                  onClick={handleClick}
                  className={`w-full py-24 text-2xl font-bold rounded-xl text-white transition ${
                    waiting
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-green-500 hover:bg-green-600"
                  }`}
                >
                  {waiting ? "Wait..." : "Click Me!"}
                </button>

              </div>
            ) : (
              <div>

                <h2 className="text-3xl font-bold">
                  Time: <span className="text-blue-600">{reactionTime} ms</span>
                </h2>

                <p className="mt-4 text-lg">
                  {reactionTime < 300
                    ? "Excellent response! Your reflexes are sharp."
                    : reactionTime < 600
                    ? "Average response. You are within normal range."
                    : "Slower response. Try improving focus."}
                </p>

                <div className="mt-8 flex gap-4 justify-center">
                  <button
                    onClick={handleTryAgain}
                    className="px-6 py-3 bg-gray-300 rounded-lg font-medium hover:bg-gray-400"
                  >
                    Try Again
                  </button>

                  <button
                    onClick={() => navigate("/dashboard")}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                  >
                    Back to Dashboard
                  </button>
                </div>

              </div>
            )}

          </div>

        </main>
      </div>
    </div>
  );
}