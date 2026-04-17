import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const WORD_POOL = [
  "apple", "chair", "river", "cloud", "piano",
  "tiger", "bread", "stone", "ghost", "mirror"
];

function getRandomWords() {
  return [...WORD_POOL].sort(() => Math.random() - 0.5).slice(0, 5);
}

export default function MemoryTest() {
  const [words, setWords] = useState([]);
  const [showWords, setShowWords] = useState(true);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const selected = getRandomWords();
    setWords(selected);

    const timer = setTimeout(() => {
      setShowWords(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = () => {
    const userWords = input.toLowerCase().split(/[\s,]+/);
    const correct = words.filter((w) =>
      userWords.includes(w.toLowerCase())
    );

    const finalScore = correct.length;
    setScore(finalScore);

    // ✅ Save score
    localStorage.setItem("memoryScore", finalScore);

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
        patients[targetIndex].memoryScore = finalScore;
      }

      localStorage.setItem("patients", JSON.stringify(patients));

      console.log("Updated Patients:", patients);
    } catch (e) {
      console.log("Error updating patient");
    }
  };

  const getRiskLevel = () => {
    if (score >= 4) return "Low Risk";
    if (score >= 2) return "Medium Risk";
    return "High Risk";
  };

  const getSuggestion = () => {
    if (score >= 4) return "Keep maintaining your mental fitness!";
    if (score >= 2) return "Try daily brain exercises and improve sleep.";
    return "Consider consulting a professional.";
  };

  return (
    <div className="bg-white min-h-screen flex flex-col items-center justify-center p-6">

      <h1 className="text-3xl font-bold mb-8">Memory Test</h1>

      {showWords ? (
        <div className="text-center">
          <p className="mb-4 text-lg">Remember these words:</p>
          <p className="text-2xl font-bold text-blue-600">
            {words.join(", ")}
          </p>
        </div>
      ) : score === null ? (
        <div className="w-full max-w-md text-center">
          <input
            type="text"
            placeholder="Enter words"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full p-3 border rounded mb-4"
          />

          <button
            onClick={handleSubmit}
            className="px-6 py-3 bg-blue-600 text-white rounded"
          >
            Submit
          </button>
        </div>
      ) : (
        <div className="text-center">
          <h2 className="text-2xl font-bold">Score: {score}/5</h2>
          <p className="mt-2">{getRiskLevel()}</p>
          <p className="mt-2">{getSuggestion()}</p>

          <div className="mt-6 flex gap-4 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-gray-300 rounded"
            >
              Try Again
            </button>

            <button
              onClick={() => navigate("/dashboard")}
              className="px-6 py-3 bg-blue-600 text-white rounded"
            >
              Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}