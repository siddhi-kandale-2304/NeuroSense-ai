import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const PatientForm = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "Male"
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.name.trim() !== "" && formData.age !== "") {

      // ✅ Save patientInfo (for dashboard display)
      localStorage.setItem("patientInfo", JSON.stringify(formData));

      // 🔥 FIXED DUPLICATE PATIENTS LOGIC
      const patients = JSON.parse(localStorage.getItem("patients")) || [];
      
      const existingIndex = patients.findIndex(
        p => p.name.toLowerCase() === formData.name.toLowerCase()
      );

      if (existingIndex !== -1) {
        // Update existing patient data
        patients[existingIndex] = {
           ...patients[existingIndex],
           age: formData.age,
           gender: formData.gender
        };
        console.log("Updated Existing Patient:", patients[existingIndex]);
      } else {
        // Create new patient
        const newPatient = {
          name: formData.name,
          age: formData.age,
          gender: formData.gender,
          memoryScore: null,
          reactionTime: null
        };
        patients.push(newPatient);
        console.log("Created Patient:", newPatient);
      }

      localStorage.setItem("patients", JSON.stringify(patients));

      navigate("/dashboard");
    }
  };

  return (
    <div className="bg-white min-h-screen flex flex-col justify-center items-center px-4">

      <nav className="fixed top-0 w-full flex justify-between items-center px-8 py-4 bg-white shadow-sm">
        <span className="text-xl font-bold text-blue-700 cursor-pointer" onClick={() => navigate("/")}>
          NeuroSense AI
        </span>
        <span className="text-xs text-gray-700 font-bold uppercase">
          Intake Form
        </span>
      </nav>

      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md mt-20">

        <h2 className="text-2xl font-bold text-center mb-6">
          Patient Profile
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full p-3 border rounded-lg"
          />

          <input
            type="number"
            name="age"
            placeholder="Age"
            value={formData.age}
            onChange={handleChange}
            required
            className="w-full p-3 border rounded-lg"
          />

          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg"
          >
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold"
          >
            Start Assessment →
          </button>

        </form>

      </div>
    </div>
  );
};

export default PatientForm;