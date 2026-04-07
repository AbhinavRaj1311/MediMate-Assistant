const Appointment = require("../models/Appointment");
const User = require("../models/User");
const { createNotification } = require("../services/notificationService");
const { logActivity } = require("../services/activityLogService");

const getDefaultDoctor = async () => {
  return User.findOne({ role: "doctor", doctorStatus: "approved" }).sort({ createdAt: 1 });
};

const normalizeTime = (value) => {
  if (!value || typeof value !== "string") {
    return null;
  }

  const match = value.trim().match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  if (!match) {
    return null;
  }

  return `${match[1].padStart(2, "0")}:${match[2]}`;
};

const formatTimeFromDate = (dateValue) => {
  const dateObj = new Date(dateValue);

  if (Number.isNaN(dateObj.getTime())) {
    return "09:00";
  }

  const hours = String(dateObj.getHours()).padStart(2, "0");
  const minutes = String(dateObj.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
};

const toAppointmentDate = ({ requestedDate, requestedTime }) => {
  if (!requestedDate || typeof requestedDate !== "string") {
    return null;
  }

  const normalizedDate = requestedDate.trim();
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  if (!datePattern.test(normalizedDate)) {
    return null;
  }

  const safeTime = normalizeTime(requestedTime) || "09:00";
  const appointmentDate = new Date(`${normalizedDate}T${safeTime}:00`);

  if (Number.isNaN(appointmentDate.getTime())) {
    return null;
  }

  return appointmentDate;
};

const createAppointmentRecord = async ({
  patientId,
  doctorId,
  date,
  appointmentTime,
  reason,
  notes = "",
  source = "manual",
}) => {
  const selectedDoctor = doctorId ? await User.findById(doctorId) : await getDefaultDoctor();

  if (!selectedDoctor || selectedDoctor.role !== "doctor" || selectedDoctor.doctorStatus !== "approved") {
    throw new Error("No approved doctor is currently available for appointments");
  }

  const appointment = await Appointment.create({
    user: patientId,
    doctor: selectedDoctor._id,
    date,
    time: normalizeTime(appointmentTime) || formatTimeFromDate(date),
    reason,
    notes,
    status: "pending",
    source,
  });

  await createNotification({
    user: selectedDoctor._id,
    type: "appointment",
    title: "New Appointment Request",
    message: "A patient has requested a new appointment.",
    metadata: {
      appointmentId: appointment._id,
      patientId,
    },
  });

  return appointment;
};

const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, appointmentDate, time, reason, notes } = req.body;
    const targetDate = date || appointmentDate;

    if (!targetDate || !reason) {
      res.status(400);
      throw new Error("date and reason are required");
    }

    const appointment = await createAppointmentRecord({
      patientId: req.user._id,
      doctorId,
      date: targetDate,
      appointmentTime: time,
      reason,
      notes: notes || "",
      source: "manual",
    });

    await logActivity({
      actor: req.user._id,
      action: "appointment_requested",
      targetUser: req.user._id,
      metadata: { appointmentId: appointment._id },
    });

    res.status(201).json({
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

const getApprovedDoctors = async (req, res, next) => {
  try {
    const doctors = await User.find({ role: "doctor", doctorStatus: "approved" })
      .select("name email specialization experience")
      .sort({ name: 1 });

    res.status(200).json(doctors);
  } catch (error) {
    next(error);
  }
};

const getAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ user: req.user._id })
      .sort({ date: 1 })
      .populate("doctor", "name email specialization");
    res.status(200).json(appointments);
  } catch (error) {
    next(error);
  }
};

const updateAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    const { date, appointmentDate, time, reason, notes } = req.body;

    if (appointment.status !== "pending") {
      res.status(400);
      throw new Error("Only pending appointments can be modified by patients");
    }

    appointment.date = date ?? appointmentDate ?? appointment.date;
    appointment.time = normalizeTime(time) ?? appointment.time;
    appointment.reason = reason ?? appointment.reason;
    appointment.notes = notes ?? appointment.notes;

    await appointment.save();

    res.status(200).json({
      message: "Appointment updated",
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

const deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    res.status(200).json({ message: "Appointment deleted" });
  } catch (error) {
    next(error);
  }
};

const createAppointmentFromChat = async ({ userId, message, requestedDate, requestedTime, confirmationMessage }) => {
  const targetDate = toAppointmentDate({ requestedDate, requestedTime });

  if (!targetDate) {
    throw new Error("Unable to parse appointment date/time from AI response");
  }

  const appointment = await createAppointmentRecord({
    patientId: userId,
    date: targetDate,
    appointmentTime: requestedTime,
    reason: "Requested via chatbot",
    notes: confirmationMessage || message,
    source: "chatbot",
  });

  return appointment;
};

module.exports = {
  createAppointment,
  getApprovedDoctors,
  getAppointments,
  updateAppointment,
  deleteAppointment,
  createAppointmentFromChat,
};
