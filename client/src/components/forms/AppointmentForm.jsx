import { useState } from "react";

const AppointmentForm = ({ onSubmit, loading, doctors = [] }) => {
  const [formData, setFormData] = useState({
    doctorId: "",
    date: "",
    reason: "",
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
      setFormData({ doctorId: "", date: "", reason: "", notes: "" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <select
        name="doctorId"
        value={formData.doctorId}
        onChange={handleChange}
        required
        className="input-field"
      >
        <option value="">Select Doctor</option>
        {doctors.map((doctor) => (
          <option key={doctor._id} value={doctor._id}>
            {doctor.name} ({doctor.specialization || "General"})
          </option>
        ))}
      </select>
      <input
        type="datetime-local"
        name="date"
        value={formData.date}
        onChange={handleChange}
        required
        className="input-field"
      />
      <textarea
        name="reason"
        value={formData.reason}
        onChange={handleChange}
        placeholder="Reason"
        rows="3"
        required
        className="input-field"
      />
      <textarea
        name="notes"
        value={formData.notes}
        onChange={handleChange}
        placeholder="Optional notes"
        rows="2"
        className="input-field"
      />
      <button type="submit" disabled={loading} className="primary-btn">
        {loading ? "Booking..." : "Book Appointment"}
      </button>
    </form>
  );
};

export default AppointmentForm;
