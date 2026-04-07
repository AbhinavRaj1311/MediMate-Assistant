import { useState } from "react";

const MedicationForm = ({ onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    medicineName: "",
    dosage: "",
    instructions: "",
    frequency: "daily",
    time: "09:00",
    startDate: "",
    endDate: "",
  });

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...formData,
      time: formData.time
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    const success = await onSubmit(payload);
    if (success) {
      setFormData({
        medicineName: "",
        dosage: "",
        instructions: "",
        frequency: "daily",
        time: "09:00",
        startDate: "",
        endDate: "",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        name="medicineName"
        value={formData.medicineName}
        onChange={handleChange}
        placeholder="Medication name"
        required
        className="input-field"
      />
      <input
        name="dosage"
        value={formData.dosage}
        onChange={handleChange}
        placeholder="Dosage (e.g., 500mg)"
        required
        className="input-field"
      />
      <select
        name="frequency"
        value={formData.frequency}
        onChange={handleChange}
        className="input-field"
      >
        <option value="daily">Daily</option>
        <option value="weekly">Weekly</option>
        <option value="every-8-hours">Every 8 Hours</option>
        <option value="every-12-hours">Every 12 Hours</option>
      </select>
      <input
        type="text"
        name="time"
        value={formData.time}
        onChange={handleChange}
        required
        placeholder="Times (comma-separated, e.g. 09:00,21:00)"
        className="input-field"
      />
      <input
        type="date"
        name="startDate"
        value={formData.startDate}
        onChange={handleChange}
        className="input-field"
      />
      <input
        type="date"
        name="endDate"
        value={formData.endDate}
        onChange={handleChange}
        className="input-field"
      />
      <textarea
        name="instructions"
        value={formData.instructions}
        onChange={handleChange}
        placeholder="Instructions"
        rows="3"
        className="input-field"
      />
      <button type="submit" disabled={loading} className="primary-btn">
        {loading ? "Saving..." : "Add Medication"}
      </button>
    </form>
  );
};

export default MedicationForm;
