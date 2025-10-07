// SubjectInput.js
import React from "react";
import "./App.css";

const SubjectInput = ({ subject, credit, grade, handleChange }) => {
  return (
    <div className="subject-input">
      <label className="subject-label">
        {subject} <span className="credit">(Credit: {credit})</span>
      </label>
      <input
        type="number"
        value={grade}
        onChange={(e) => handleChange(subject, e.target.value)}
        min="0"
        max="10"
        className="grade-input"
      />
    </div>
  );
};

export default SubjectInput;
