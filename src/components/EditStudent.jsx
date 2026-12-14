import { useState } from "react";
import { updateStudent } from "../services/api";

function EditStudent({ student, onStudentUpdated, onClose }) {
  const [formData, setFormData] = useState({
    name: student.name || "",
    rollNumber: student.rollNumber || "",
    email: student.email || "",
    marks: (student.marks || []).map((mark) => ({
      subject: mark.subject,
      score: mark.score
    }))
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
      setError("Enter a subject and a score between 0 and 100.");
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

      await updateStudent(student._id, studentData);
      await onStudentUpdated();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update student."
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
            <h2>Edit Student</h2>
            <p>Update student information and subject marks.</p>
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
              required
            />
          </label>

          <label>
            Roll Number
            <input
              name="rollNumber"
              value={formData.rollNumber}
              onChange={handleChange}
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

              <button
                type="button"
                className="remove-mark"
                onClick={() => removeMarkField(index)}
                aria-label="Remove subject"
              >
                ×
              </button>
            </div>
          ))}

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancel
            </button>

            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditStudent;
