import { useState } from "react";
import { createStudent } from "../services/api";

function AddStudent({ onStudentAdded, onClose }) {
  const [formData, setFormData] = useState({
    name: "",
    rollNumber: "",
    email: "",
    marks: [{ subject: "", score: "" }]
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleMarkChange = (index, field, value) => {
    setFormData((previous) => ({
      ...previous,
      marks: previous.marks.map((mark, markIndex) =>
        markIndex === index ? { ...mark, [field]: value } : mark
      )
    }));
  };

  const addMarkField = () => {
    setFormData((previous) => ({
      ...previous,
      marks: [...previous.marks, { subject: "", score: "" }]
    }));
  };

  const removeMarkField = (index) => {
    setFormData((previous) => ({
      ...previous,
      marks: previous.marks.filter((_, markIndex) => markIndex !== index)
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const validMarks = formData.marks.every(
      (mark) =>
        mark.subject.trim() !== "" &&
        mark.score !== "" &&
        Number(mark.score) >= 0 &&
        Number(mark.score) <= 100
    );

    if (!validMarks) {
      setError("Enter a subject and a score between 0 and 100 for every mark.");
      return;
    }

    setLoading(true);

    try {
      const studentData = {
        ...formData,
        marks: formData.marks.map((mark) => ({
          subject: mark.subject.trim(),
          score: Number(mark.score)
        }))
      };

      await createStudent(studentData);
      await onStudentAdded();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add student. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="student-modal">
        <div className="modal-header">
          <div>
            <h2>Add New Student</h2>
            <p>Enter the student's information below.</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>
            Student Name
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter full name"
              required
            />
          </label>

          <label>
            Roll Number
            <input
              name="rollNumber"
              value={formData.rollNumber}
              onChange={handleChange}
              placeholder="e.g. STU104"
              required
            />
          </label>

          <label>
            Email Address
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="student@example.com"
              required
            />
          </label>

          <div className="marks-heading">
            <strong>Subject Marks</strong>
            <button type="button" className="text-button" onClick={addMarkField}>
              + Add subject
            </button>
          </div>

          {formData.marks.map((mark, index) => (
            <div className="mark-row" key={index}>
              <input
                value={mark.subject}
                onChange={(event) =>
                  handleMarkChange(index, "subject", event.target.value)
                }
                placeholder="Subject"
                aria-label={`Subject ${index + 1}`}
                required
              />

              <input
                type="number"
                min="0"
                max="100"
                value={mark.score}
                onChange={(event) =>
                  handleMarkChange(index, "score", event.target.value)
                }
                placeholder="Score"
                aria-label={`Score ${index + 1}`}
                required
              />

              {formData.marks.length > 1 && (
                <button
                  type="button"
                  className="remove-mark"
                  onClick={() => removeMarkField(index)}
                  aria-label="Remove subject"
                >
                  ×
                </button>
              )}
            </div>
          ))}

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? "Adding..." : "Add Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddStudent;

