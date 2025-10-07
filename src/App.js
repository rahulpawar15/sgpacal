// App.js
import React, { useState } from "react";
import SubjectInput from "./SubjectInput";
import "./App.css";

function App() {
  const subjects = [
    { name: "Maths", credit: 4 },
    { name: "Full Stack Development", credit: 4 },
    { name: "MAOM", credit: 3 },
    { name: "Machine Learning", credit: 3 },
    { name: "Advanced Data Structures and Algorithms", credit: 4 },
    { name: "Research Methodology", credit: 2 },
  ];

  // Initial blank grades
  const initialGrades = subjects.reduce((acc, s) => {
    acc[s.name] = "";
    return acc;
  }, {});

  const [grades, setGrades] = useState(initialGrades);
  const [inputMode, setInputMode] = useState("points"); // "points" (0–10) or "marks" (0–100)
  const [sgpa, setSgpa] = useState(null);
  const [errors, setErrors] = useState({});
  const [totals, setTotals] = useState({ totalCredits: 0, totalWeightedPoints: 0 });
  const [breakdown, setBreakdown] = useState([]);

  const handleChange = (subject, value) => {
    setGrades((prev) => ({ ...prev, [subject]: value }));
    setErrors((prev) => ({ ...prev, [subject]: undefined }));
  };

  const calculateSGPA = () => {
    const maxVal = inputMode === "points" ? 10 : 100;
    const newErrors = {};

    // Input validation
    subjects.forEach((s) => {
      const raw = grades[s.name];
      if (raw === "" || raw === null || raw === undefined) return;
      const num = Number(raw);
      if (Number.isNaN(num) || num < 0 || num > maxVal) {
        newErrors[s.name] = `Enter a number between 0 and ${maxVal}`;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setSgpa(null);
      setTotals({ totalCredits: 0, totalWeightedPoints: 0 });
      setBreakdown([]);
      return;
    }

    // ✅ Core SGPA calculation
    const totalCredits = subjects.reduce((sum, s) => sum + s.credit, 0);

    const rows = subjects.map((s) => {
      const raw = parseFloat(grades[s.name]) || 0;
      const gp = inputMode === "points" ? raw : raw / 10; // convert marks → grade point
      const contribution = s.credit * gp; // Credits × GP
      return {
        subject: s.name,
        credit: s.credit,
        input: raw,
        gradePoint: gp,
        contribution,
      };
    });

    const totalWeightedPoints = rows.reduce((sum, r) => sum + r.contribution, 0);
    let sgpaCalc = totalCredits > 0 ? totalWeightedPoints / totalCredits : 0;

    if (sgpaCalc > 10) sgpaCalc = 10; // safeguard
    setSgpa(sgpaCalc.toFixed(2));
    setTotals({
      totalCredits,
      totalWeightedPoints: Number(totalWeightedPoints.toFixed(2)),
    });
    setBreakdown(rows);
    setErrors({});
  };

  const resetAll = () => {
    setGrades(initialGrades);
    setSgpa(null);
    setErrors({});
    setTotals({ totalCredits: 0, totalWeightedPoints: 0 });
    setBreakdown([]);
  };

  return (
    <div className="app-container">
      <h1 className="title"> SGPA Calculator</h1>

      <div className="form-card">
        {/* Mode toggle */}
        <div className="mode-row">
          <div
            className={`mode-btn ${inputMode === "points" ? "active" : ""}`}
            onClick={() => setInputMode("points")}
          >
            Grade Points (0 - 10)
          </div>
          <div
            className={`mode-btn ${inputMode === "marks" ? "active" : ""}`}
            onClick={() => setInputMode("marks")}
          >
            Marks (0 - 100)
          </div>
        </div>

        {/* Subject inputs */}
        <div className="subjects-list">
          {subjects.map((s) => (
            <SubjectInput
              key={s.name}
              subject={s.name}
              credit={s.credit}
              grade={grades[s.name]}
              handleChange={handleChange}
              inputMode={inputMode}
              error={errors[s.name]}
            />
          ))}
        </div>

        {/* Buttons */}
        <div className="buttons-row">
          <button className="calc-btn" onClick={calculateSGPA}>Calculate SGPA</button>
          <button className="reset-btn" onClick={resetAll}>Reset</button>
        </div>

        {/* Results */}
        {sgpa !== null && (
          <>
            <h2 className="result">
              Your SGPA (out of 10): <span>{sgpa} / 10</span>
            </h2>

            <div className="summary">
              <div>Total Credits: <strong>{totals.totalCredits}</strong></div>
              <div>
                Total Weighted Points: <strong>{totals.totalWeightedPoints}</strong> (max: {totals.totalCredits * 10})
              </div>
            </div>

            {/* Breakdown Table */}
            <div style={{ marginTop: 12, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.95rem" }}>
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Credit</th>
                    <th>{inputMode === "points" ? "Grade Point (0–10)" : "Marks (0–100)"}</th>
                    <th>GP Used (0–10)</th>
                    <th>Credit × GP</th>
                  </tr>
                </thead>
                <tbody>
                  {breakdown.map((r) => (
                    <tr key={r.subject}>
                      <td>{r.subject}</td>
                      <td style={{ textAlign: "right" }}>{r.credit}</td>
                      <td style={{ textAlign: "right" }}>{r.input}</td>
                      <td style={{ textAlign: "right" }}>{r.gradePoint.toFixed(2)}</td>
                      <td style={{ textAlign: "right" }}>{r.contribution.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td><strong>Totals</strong></td>
                    <td style={{ textAlign: "right" }}><strong>{totals.totalCredits}</strong></td>
                    <td></td>
                    <td></td>
                    <td style={{ textAlign: "right" }}><strong>{totals.totalWeightedPoints}</strong></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )}

        <p className="note">
          Tip: In Marks mode, marks are converted to grade points by dividing by 10 (e.g., 95 → 9.5).  
          SGPA is calculated as Σ(Credit × GP) ÷ Σ(Credit).
        </p>
      </div>
    </div>
  );
}

export default App;
