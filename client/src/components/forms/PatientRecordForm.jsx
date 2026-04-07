import { useState } from "react";

const PatientRecordForm = ({ onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    condition: "",
    doctor: "",
    visitDate: "",
    notes: "",
  });

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const success = await onSubmit(formData);
    if (success) {
      setFormData({ condition: "", doctor: "", visitDate: "", notes: "" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        name="condition"
        value={formData.condition}
        onChange={handleChange}
        placeholder="Condition (e.g., Hypertension)"
        required
        className="input-field"
      />
      <input
        name="doctor"
        value={formData.doctor}
        onChange={handleChange}
        placeholder="Doctor"
        className="input-field"
      />
      <input
        type="date"
        name="visitDate"
        value={formData.visitDate}
        onChange={handleChange}
        required
        className="input-field"
      />
      <textarea
        name="notes"
        value={formData.notes}
        onChange={handleChange}
        placeholder="Notes"
        rows="3"
        className="input-field"
      />
      <button type="submit" disabled={loading} className="primary-btn">
        {loading ? "Saving..." : "Add Record"}
      </button>
    </form>
  );
};

export default PatientRecordForm;
