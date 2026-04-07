const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Chat = require("../models/Chat");
const Medication = require("../models/Medication");
const PatientRequest = require("../models/PatientRequest");
const { createNotification } = require("../services/notificationService");
const { logActivity } = require("../services/activityLogService");

const normalizeTimes = (input) => {
  if (Array.isArray(input)) {
    return input.map((value) => String(value).trim()).filter(Boolean);
  }

  if (typeof input === "string") {
    return input
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
  }

  return [];
};

const registerDoctor = async (req, res, next) => {
  try {
    const { name, email, password, specialization, experience } = req.body;

    if (!name || !email || !password || !specialization || experience === undefined) {
      res.status(400);
      throw new Error("name, email, password, specialization, and experience are required");
    }

    const existing = await User.findOne({ email });

    if (existing) {
      res.status(400);
      throw new Error("User already exists with this email");
    }

    const doctor = await User.create({
      name,
      email,
      password,
      role: "doctor",
      specialization,
      experience,
      doctorStatus: "pending",
    });

    await logActivity({
      actor: doctor._id,
      action: "doctor_registered_pending_approval",
      targetUser: doctor._id,
      metadata: { specialization: doctor.specialization },
    });

    res.status(201).json({
      message: "Doctor registration submitted. Await super admin approval.",
      doctor: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        specialization: doctor.specialization,
        experience: doctor.experience,
        doctorStatus: doctor.doctorStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAssignedPatients = async (req, res, next) => {
  try {
    const query = req.user.role === "super_admin" ? {} : { doctor: req.user._id };

    const appointments = await Appointment.find(query)
      .populate("user", "name email age gender")
      .sort({ date: -1 });

    const seen = new Set();
    const patients = [];

    for (const appointment of appointments) {
      if (!appointment.user || seen.has(String(appointment.user._id))) {
        continue;
      }

      seen.add(String(appointment.user._id));
      patients.push(appointment.user);
    }

    res.status(200).json(patients);
  } catch (error) {
    next(error);
  }
};

const getPatientDetailsForDoctor = async (req, res, next) => {
  try {
    if (req.user.role !== "super_admin") {
      const assignment = await Appointment.findOne({
        doctor: req.user._id,
        user: req.params.id,
      });

      if (!assignment) {
        res.status(403);
        throw new Error("Patient is not assigned to this doctor");
      }
    }

    const patient = await User.findById(req.params.id).select("-password");

    if (!patient) {
      res.status(404);
      throw new Error("Patient not found");
    }

    const [chats, appointments, medications] = await Promise.all([
      Chat.find({ $or: [{ userId: patient._id }, { user: patient._id }] }).sort({ createdAt: -1 }).limit(200),
      Appointment.find(
        req.user.role === "super_admin"
          ? { user: patient._id }
          : { user: patient._id, doctor: req.user._id }
      ).sort({ date: -1 }),
      Medication.find({ user: patient._id }).sort({ createdAt: -1 }),
    ]);

    res.status(200).json({
      patient,
      chats,
      appointments,
      medications,
    });
  } catch (error) {
    next(error);
  }
};

const getDoctorAppointments = async (req, res, next) => {
  try {
    const query = req.user.role === "super_admin" ? {} : { doctor: req.user._id };

    const appointments = await Appointment.find(query)
      .populate("user", "name email age gender")
      .sort({ date: 1 });

    res.status(200).json(appointments);
  } catch (error) {
    next(error);
  }
};

const approveAppointment = async (req, res, next) => {
  try {
    const query = req.user.role === "super_admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, doctor: req.user._id };

    const appointment = await Appointment.findOne(query).populate("user", "name email");

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found for this doctor");
    }

    const { status = "approved", notes } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      res.status(400);
      throw new Error("status must be approved or rejected");
    }

    appointment.status = status;
    appointment.notes = notes ?? appointment.notes;
    await appointment.save();

    await createNotification({
      user: appointment.user._id,
      type: "appointment",
      title: `Appointment ${status}`,
      message: `Your appointment has been ${status} by Dr. ${req.user.name}.`,
      metadata: {
        appointmentId: appointment._id,
        status,
      },
    });

    await logActivity({
      actor: req.user._id,
      action: `doctor_${status}_appointment`,
      targetUser: appointment.user._id,
      metadata: { appointmentId: appointment._id },
    });

    res.status(200).json({
      message: `Appointment ${status}`,
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

const updateAppointmentByDoctor = async (req, res, next) => {
  try {
    const query = req.user.role === "super_admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, doctor: req.user._id };

    const appointment = await Appointment.findOne(query).populate("user", "name email");

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found for this doctor");
    }

    const { date, notes, status } = req.body;

    appointment.date = date ?? appointment.date;
    appointment.notes = notes ?? appointment.notes;

    if (status) {
      if (!["pending", "approved", "rejected"].includes(status)) {
        res.status(400);
        throw new Error("Invalid appointment status");
      }
      appointment.status = status;
    }

    await appointment.save();

    await createNotification({
      user: appointment.user._id,
      type: "appointment",
      title: "Appointment Updated",
      message: `Your appointment was updated by Dr. ${req.user.name}.`,
      metadata: {
        appointmentId: appointment._id,
        date: appointment.date,
        status: appointment.status,
      },
    });

    await logActivity({
      actor: req.user._id,
      action: "doctor_updated_appointment",
      targetUser: appointment.user._id,
      metadata: { appointmentId: appointment._id },
    });

    res.status(200).json({
      message: "Appointment updated by doctor",
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

const getDoctorRequests = async (req, res, next) => {
  try {
    const query = req.user.role === "super_admin" ? {} : { doctorId: req.user._id };

    const requests = await PatientRequest.find(query)
      .sort({ createdAt: -1 })
      .populate("userId", "name email age gender")
      .populate("reviewedBy", "name email role");

    res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
};

const approvePatientRequest = async (req, res, next) => {
  try {
    const query = req.user.role === "super_admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, doctorId: req.user._id };

    const request = await PatientRequest.findOne(query).populate("userId", "name email role");

    if (!request) {
      res.status(404);
      throw new Error("Request not found for this doctor");
    }

    if (request.status !== "pending") {
      res.status(400);
      throw new Error("Only pending requests can be approved");
    }

    if (request.type === "record") {
      const patient = await User.findById(request.userId._id);
      patient.patientRecords.push({
        condition: request.data.condition,
        notes: request.data.notes || "",
        doctor: req.user.name,
        visitDate: request.data.visitDate,
      });
      await patient.save();
    }

    if (request.type === "medication") {
      const times = normalizeTimes(request.data.time);

      await Medication.create({
        user: request.userId._id,
        medicineName: request.data.medicineName,
        dosage: request.data.dosage,
        instructions: request.data.instructions || "",
        frequency: request.data.frequency,
        time: times,
        startDate: request.data.startDate || new Date(),
        endDate: request.data.endDate || null,
      });
    }

    request.status = "approved";
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    request.reviewNote = req.body.note || "";
    await request.save();

    await createNotification({
      user: request.userId._id,
      type: "system",
      title: "Request Approved",
      message: `Your ${request.type} request has been approved by Dr. ${req.user.name}.`,
      metadata: { requestId: request._id, type: request.type, status: "approved" },
    });

    await logActivity({
      actor: req.user._id,
      action: `doctor_approved_${request.type}_request`,
      targetUser: request.userId._id,
      metadata: { requestId: request._id },
    });

    res.status(200).json({
      message: "Request approved",
      request,
    });
  } catch (error) {
    next(error);
  }
};

const rejectPatientRequest = async (req, res, next) => {
  try {
    const query = req.user.role === "super_admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, doctorId: req.user._id };

    const request = await PatientRequest.findOne(query).populate("userId", "name email");

    if (!request) {
      res.status(404);
      throw new Error("Request not found for this doctor");
    }

    if (request.status !== "pending") {
      res.status(400);
      throw new Error("Only pending requests can be rejected");
    }

    request.status = "rejected";
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    request.reviewNote = req.body.note || "";
    await request.save();

    await createNotification({
      user: request.userId._id,
      type: "system",
      title: "Request Rejected",
      message: `Your ${request.type} request was rejected by Dr. ${req.user.name}.`,
      metadata: { requestId: request._id, type: request.type, status: "rejected" },
    });

    await logActivity({
      actor: req.user._id,
      action: `doctor_rejected_${request.type}_request`,
      targetUser: request.userId._id,
      metadata: { requestId: request._id },
    });

    res.status(200).json({
      message: "Request rejected",
      request,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerDoctor,
  getAssignedPatients,
  getPatientDetailsForDoctor,
  getDoctorAppointments,
  approveAppointment,
  updateAppointmentByDoctor,
  getDoctorRequests,
  approvePatientRequest,
  rejectPatientRequest,
};
