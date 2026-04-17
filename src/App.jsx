import React from "react";
import MemoryTest from "./MemoryTest";

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./Home";
import Dashboard from "./Dashboard";
import ReactionTest from "./ReactionTest";
import Summary from "./Summary";
import AttentionTest from "./AttentionTest";
import PatternTest from "./PatternTest";
import MemorySequenceGame from "./MemorySequenceGame";
import PatientForm from "./PatientForm";
import Help from "./Help";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/patient-form" element={<PatientForm />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/memory" element={<MemoryTest />} />
        <Route path="/reaction" element={<ReactionTest />} />
        <Route path="/attention" element={<AttentionTest />} />
        <Route path="/pattern" element={<PatternTest />} />
        <Route path="/sequence" element={<MemorySequenceGame />} />
        <Route path="/summary" element={<Summary />} />
        <Route path="/help" element={<Help />} />
      </Routes>
    </Router>
  );
}

export default App;