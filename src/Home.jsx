import { useNavigate } from "react-router-dom";
import { useState } from "react";

const Home = () => {
  const [activeNav, setActiveNav] = useState("Home");
  const navigate = useNavigate();

  const handleRoleSelect = (role) => {
    localStorage.setItem("role", role);
    if(role === 'patient') {
       navigate("/patient-form");
    } else {
       navigate("/dashboard");
    }
  };

  return (
    <div className="bg-white font-body text-gray-900 min-h-screen flex flex-col">

      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 glass-nav shadow-sm flex justify-between items-center px-8 py-4">
        <div className="flex items-center gap-8">
          <span className="text-xl font-bold tracking-tighter text-blue-700">
            NeuroSense AI
          </span>

          <div className="hidden md:flex gap-6 items-center">
            <button
              onClick={() => { setActiveNav("Home"); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`text-sm transition-colors ${activeNav === "Home" ? "text-blue-700 font-bold border-b-2 border-blue-600 pb-1" : "text-gray-600 hover:text-blue-600"}`}
            >
              Home
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className={`text-sm transition-colors text-gray-600 hover:text-blue-600`}
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate("/help")}
              className={`text-sm transition-colors text-gray-600 hover:text-blue-600`}
            >
              Help
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12 flex-grow">

        {/* HERO */}
        <section className="px-8 md:px-16 py-12 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-12 items-center">

          <div className="md:col-span-7 flex flex-col gap-6">

            <div className="inline-flex items-center px-4 py-2 bg-blue-100 rounded-full w-fit">
              <span className="text-blue-700 text-xs font-semibold tracking-wide">
                NEXT GEN NEUROLOGY
              </span>
            </div>

            {/* 🔥 FIXED TEXT COLOR */}
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight text-gray-900">
              Precision Neurology <br />
              <span className="text-blue-600">for Everyone.</span>
            </h1>

            <p className="text-lg text-gray-700 max-w-xl leading-relaxed">
              AI-powered cognitive tests and brain games designed to detect early signs of dementia through memory, attention, reflex, and pattern analysis.
            </p>

            <div className="flex flex-wrap gap-4 mt-4">
              <button
                onClick={() => handleRoleSelect("patient")}
                className="px-8 py-4 signature-gradient text-white rounded-xl font-semibold shadow-lg hover:opacity-100 transition-all flex items-center gap-2"
              >
                Start Cognitive Assessment
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>

              <button onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })} className="px-8 py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all">
                How it works
              </button>
            </div>
          </div>

          <div className="md:col-span-5 relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl relative z-10">
              <img
                alt="Medical Imaging"
                className="w-full h-[500px] object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCE2wqWr6rbGBb8cNdkpt_O79lAWcw3ZRLuYVYkOOJcbCDLrdpYippAj5eHAfn6hM0-9lE62rNtAovgTAs85eZ0DsguL5Vn49vP6HGrS5Qx24Hu6swcZgCcpFUhrgYI9yzZ6APXbOeBm6uD0PxAnIqz4NqlfVW3H2K6pquMTQW8QAEHYHaDRLtwTjuHbDvlxMbStb0KsMUs3VJetkJsKYR8xjGUw_fQgAKfPIa_J2dAj4yaynEUc4p81UGs3F1MOx_LKaDmZKAe6PE"
              />
            </div>
          </div>
        </section>

        {/* ROLE SECTION */}
        <section id="how-it-works" className="px-8 md:px-16 py-16">
          <div className="mb-12 text-center max-w-2xl mx-auto">
            
            {/* 🔥 FIXED TEXT COLOR */}
            <h2 className="text-3xl font-bold mb-4 text-gray-900">
              Tailored Experiences
            </h2>

            <p className="text-gray-600">
              Choose your gateway to the NeuroSense platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            {/* PATIENT */}
            <div className="group bg-white p-8 rounded-[2rem] shadow-sm hover:shadow-xl transition-all flex flex-col gap-6">
              <h3 className="text-xl font-bold text-gray-900">Patient</h3>
              <p className="text-gray-600 text-sm">
                Take cognitive tests and track your mental performance.
              </p>

              <button
                onClick={() => handleRoleSelect("patient")}
                className="w-full py-3 rounded-full border hover:bg-blue-600 hover:text-white transition-all font-semibold text-sm"
              >
                Select Patient Portal
              </button>
            </div>

            {/* DOCTOR */}
            <div className="group bg-white p-8 rounded-[2rem] shadow-sm hover:shadow-xl transition-all flex flex-col gap-6">
              <h3 className="text-xl font-bold text-gray-900">Doctor</h3>
              <p className="text-gray-600 text-sm">
                Analyze multiple patients and cognitive risk levels.
              </p>

              <button
                onClick={() => handleRoleSelect("doctor")}
                className="w-full py-3 rounded-full bg-purple-600 text-white font-semibold text-sm"
              >
                Login as Practitioner
              </button>
            </div>

            {/* CARETAKER */}
            <div className="group bg-white p-8 rounded-[2rem] shadow-sm hover:shadow-xl transition-all flex flex-col gap-6">
              <h3 className="text-xl font-bold text-gray-900">Caretaker</h3>
              <p className="text-gray-600 text-sm">
                Monitor patient health and receive alerts.
              </p>

              <button
                onClick={() => handleRoleSelect("caretaker")}
                className="w-full py-3 rounded-full border hover:bg-blue-600 hover:text-white transition-all font-semibold text-sm"
              >
                Access Care Portal
              </button>
            </div>

          </div>
        </section>

      </main>

      {/* DISCLAIMER */}
      <footer className="text-center text-sm text-gray-900 px-6 pb-6">
        This is an awareness tool and not a medical diagnosis. Please consult professionals for clinical decisions.
      </footer>

    </div>
  );
};

export default Home;