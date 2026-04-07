const User = require("../models/User");
const Chat = require("../models/Chat");
const Appointment = require("../models/Appointment");
const Medication = require("../models/Medication");
const ActivityLog = require("../models/ActivityLog");
const Notification = require("../models/Notification");
const { createNotification } = require("../services/notificationService");
const { logActivity } = require("../services/activityLogService");

const buildDateRangeQuery = (startDate, endDate) => {
  if (!startDate && !endDate) {
    return null;
  }

  const range = {};

  if (startDate) {
    range.$gte = new Date(startDate);
  }

  if (endDate) {
    range.$lte = new Date(endDate);
  }

  return range;
};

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

const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalPatients,
      totalDoctors,
      pendingDoctors,
      totalAppointments,
      totalChats,
      totalMedications,
      totalNotifications,
      recentChats,
      recentLogs,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "patient" }),
      User.countDocuments({ role: "doctor" }),
      User.countDocuments({ role: "doctor", doctorStatus: "pending" }),
      Appointment.countDocuments(),
      Chat.countDocuments(),
      Medication.countDocuments(),
      Notification.countDocuments(),
      Chat.find().sort({ createdAt: -1 }).limit(8).populate("userId", "name email role"),
      ActivityLog.find()
        .sort({ createdAt: -1 })
        .limit(20)
        .populate("actor", "name email role")
        .populate("targetUser", "name email role"),
    ]);

    const normalizedRecentChats = recentChats.map((chatDoc) => {
      const chat = chatDoc.toObject();
      return {
        ...chat,
        user: chat.user || chat.userId || null,
      };
    });

    res.status(200).json({
      totals: {
        users: totalUsers,
        patients: totalPatients,
        doctors: totalDoctors,
        pendingDoctors,
        appointments: totalAppointments,
        chats: totalChats,
        medications: totalMedications,
        notifications: totalNotifications,
      },
      recentChats: normalizedRecentChats,
      activityLogs: recentLogs,
    });
  } catch (error) {
    next(error);
  }
};

const getAllPatients = async (req, res, next) => {
  try {
    const { search = "" } = req.query;
    const filter = { role: "patient" };

    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const patients = await User.find(filter)
      .select("name email age gender role createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json(patients);
  } catch (error) {
    next(error);
  }
};

const getAllDoctors = async (req, res, next) => {
  try {
    const doctors = await User.find({ role: "doctor" })
      .select("name email specialization experience doctorStatus createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json(doctors);
  } catch (error) {
    next(error);
  }
};

const approveDoctor = async (req, res, next) => {
  try {
    const doctor = await User.findById(req.params.id);

    if (!doctor || doctor.role !== "doctor") {
      res.status(404);
      throw new Error("Doctor not found");
    }

    const { status = "approved" } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      res.status(400);
      throw new Error("status must be approved or rejected");
    }

    doctor.doctorStatus = status;
    await doctor.save();

    await createNotification({
      user: doctor._id,
      type: "system",
      title: "Doctor Approval Update",
      message:
        status === "approved"
          ? "Your doctor account has been approved. You can now log in."
          : "Your doctor account was rejected. Please contact super admin.",
      metadata: { doctorId: doctor._id, status },
    });

    await logActivity({
      actor: req.user._id,
      action: `doctor_${status}`,
      targetUser: doctor._id,
      metadata: { email: doctor.email },
    });

    res.status(200).json({
      message: `Doctor ${status}`,
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

const getPatientDetails = async (req, res, next) => {
  try {
    const patient = await User.findById(req.params.id).select("-password");

    if (!patient) {
      res.status(404);
      throw new Error("Patient not found");
    }

    const [chats, appointments, medications] = await Promise.all([
      Chat.find({ $or: [{ userId: patient._id }, { user: patient._id }] }).sort({ createdAt: -1 }).limit(300),
      Appointment.find({ user: patient._id }).sort({ date: -1 }).populate("doctor", "name email"),
      Medication.find({ user: patient._id }).sort({ createdAt: -1 }),
    ]);

    res.status(200).json({ patient, chats, appointments, medications });
  } catch (error) {
    next(error);
  }
};

const deleteAnyUser = async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);

    if (!target) {
      res.status(404);
      throw new Error("User not found");
    }

    if (String(target._id) === String(req.user._id)) {
      res.status(400);
      throw new Error("Super admin cannot delete self");
    }

    if (target.role === "super_admin") {
      res.status(403);
      throw new Error("Cannot delete another super admin");
    }

    await Promise.all([
      Chat.deleteMany({ $or: [{ userId: target._id }, { user: target._id }] }),
      Appointment.deleteMany({ $or: [{ user: target._id }, { doctor: target._id }] }),
      Medication.deleteMany({ user: target._id }),
      Notification.deleteMany({ user: target._id }),
      ActivityLog.deleteMany({ $or: [{ actor: target._id }, { targetUser: target._id }] }),
    ]);

    await target.deleteOne();

    await logActivity({
      actor: req.user._id,
      action: "user_deleted_by_admin",
      targetUser: target._id,
      metadata: { email: target.email, role: target.role },
    });

    res.status(200).json({ message: "User and related data deleted" });
  } catch (error) {
    next(error);
  }
};

const updateAnyUser = async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);

    if (!target) {
      res.status(404);
      throw new Error("User not found");
    }

    const allowed = [
      "name",
      "email",
      "age",
      "gender",
      "specialization",
      "experience",
      "doctorStatus",
      "role",
    ];

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        target[key] = req.body[key];
      }
    }

    await target.save();

    await logActivity({
      actor: req.user._id,
      action: "user_updated_by_admin",
      targetUser: target._id,
      metadata: { updatedFields: Object.keys(req.body) },
    });

    res.status(200).json({
      message: "User updated",
      user: {
        id: target._id,
        name: target.name,
        email: target.email,
        role: target.role,
        age: target.age,
        gender: target.gender,
        specialization: target.specialization,
        experience: target.experience,
        doctorStatus: target.doctorStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAllChats = async (req, res, next) => {
  try {
    const { user, startDate, endDate } = req.query;
    const filter = {};

    if (user) {
      filter.$or = [{ userId: user }, { user }];
    }

    const dateFilter = buildDateRangeQuery(startDate, endDate);
    if (dateFilter) {
      filter.createdAt = dateFilter;
    }

    const chats = await Chat.find(filter)
      .sort({ createdAt: -1 })
      .populate("userId", "name email role");

    const symptomKeywords = [
      "fever",
      "headache",
      "cough",
      "cold",
      "diabetes",
      "pressure",
      "pain",
      "anxiety",
      "sleep",
      "stress",
      "asthma",
    ];

    const symptomAnalysis = symptomKeywords.reduce((acc, keyword) => {
      const count = chats.filter((chat) => chat.message.toLowerCase().includes(keyword)).length;
      if (count > 0) {
        acc[keyword] = count;
      }
      return acc;
    }, {});

    const normalizedChats = chats.map((chatDoc) => {
      const chat = chatDoc.toObject();
      return {
        ...chat,
        user: chat.user || chat.userId || null,
      };
    });

    res.status(200).json({ count: normalizedChats.length, symptomAnalysis, chats: normalizedChats });
  } catch (error) {
    next(error);
  }
};

const getAllAppointments = async (req, res, next) => {
  try {
    const { status, user, doctor } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (user) {
      filter.user = user;
    }

    if (doctor) {
      filter.doctor = doctor;
    }

    const appointments = await Appointment.find(filter)
      .sort({ date: 1 })
      .populate("user", "name email role")
      .populate("doctor", "name email specialization");

    res.status(200).json(appointments);
  } catch (error) {
    next(error);
  }
};

const updateAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("user", "name email")
      .populate("doctor", "name email");

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    const { date, reason, notes, status, doctorId } = req.body;

    if (status && !["pending", "approved", "rejected"].includes(status)) {
      res.status(400);
      throw new Error("Invalid appointment status");
    }

    if (doctorId) {
      const doctor = await User.findById(doctorId);
      if (!doctor || doctor.role !== "doctor" || doctor.doctorStatus !== "approved") {
        res.status(400);
        throw new Error("doctorId must belong to an approved doctor");
      }
      appointment.doctor = doctor._id;
    }

    appointment.date = date ?? appointment.date;
    appointment.reason = reason ?? appointment.reason;
    appointment.notes = notes ?? appointment.notes;
    appointment.status = status ?? appointment.status;

    await appointment.save();

    await createNotification({
      user: appointment.user._id,
      type: "appointment",
      title: "Appointment Updated",
      message: `Your appointment status is now ${appointment.status}.`,
      metadata: { appointmentId: appointment._id, status: appointment.status },
    });

    await logActivity({
      actor: req.user._id,
      action: "appointment_updated_by_admin",
      targetUser: appointment.user._id,
      metadata: { appointmentId: appointment._id, status: appointment.status },
    });

    res.status(200).json({ message: "Appointment updated", appointment });
  } catch (error) {
    next(error);
  }
};

const deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    await appointment.deleteOne();

    await logActivity({
      actor: req.user._id,
      action: "appointment_deleted_by_admin",
      targetUser: appointment.user,
      metadata: { appointmentId: appointment._id },
    });

    res.status(200).json({ message: "Appointment deleted" });
  } catch (error) {
    next(error);
  }
};

const getAllMedications = async (req, res, next) => {
  try {
    const { user } = req.query;
    const filter = {};

    if (user) {
      filter.user = user;
    }

    const medications = await Medication.find(filter)
      .sort({ createdAt: -1 })
      .populate("user", "name email role");

    res.status(200).json(medications);
  } catch (error) {
    next(error);
  }
};

const createMedication = async (req, res, next) => {
  try {
    const {
      userId,
      medicineName,
      name,
      dosage,
      time,
      times,
      frequency,
      startDate,
      endDate,
      instructions,
    } = req.body;

    const normalizedName = (medicineName || name || "").trim();

    const normalizedTimes = normalizeTimes(time || times);

    if (!userId || !normalizedName || !dosage || normalizedTimes.length === 0 || !frequency) {
      res.status(400);
      throw new Error("userId, medicineName, dosage, time, and frequency are required");
    }

    const patient = await User.findById(userId);

    if (!patient) {
      res.status(404);
      throw new Error("Target patient not found");
    }

    const medication = await Medication.create({
      user: userId,
      medicineName: normalizedName,
      dosage,
      time: normalizedTimes,
      frequency,
      startDate: startDate || new Date(),
      endDate: endDate || null,
      instructions: instructions || "",
    });

    await logActivity({
      actor: req.user._id,
      action: "medication_created_by_admin",
      targetUser: patient._id,
      metadata: { medicationId: medication._id, medicineName: medication.medicineName },
    });

    res.status(201).json({ message: "Medication created", medication });
  } catch (error) {
    next(error);
  }
};

const updateMedication = async (req, res, next) => {
  try {
    const medication = await Medication.findById(req.params.id);

    if (!medication) {
      res.status(404);
      throw new Error("Medication not found");
    }

    const normalizedTimes = normalizeTimes(req.body.time || req.body.times);

    medication.medicineName = req.body.medicineName ?? req.body.name ?? medication.medicineName;
    medication.dosage = req.body.dosage ?? medication.dosage;
    medication.frequency = req.body.frequency ?? medication.frequency;
    medication.instructions = req.body.instructions ?? medication.instructions;
    medication.time = normalizedTimes.length > 0 ? normalizedTimes : medication.time;
    medication.startDate = req.body.startDate ?? medication.startDate;
    medication.endDate = req.body.endDate ?? medication.endDate;
    medication.isActive = req.body.isActive ?? medication.isActive;

    await medication.save();

    await logActivity({
      actor: req.user._id,
      action: "medication_updated_by_admin",
      targetUser: medication.user,
      metadata: { medicationId: medication._id },
    });

    res.status(200).json({ message: "Medication updated", medication });
  } catch (error) {
    next(error);
  }
};

const deleteMedication = async (req, res, next) => {
  try {
    const medication = await Medication.findById(req.params.id);

    if (!medication) {
      res.status(404);
      throw new Error("Medication not found");
    }

    await medication.deleteOne();

    await logActivity({
      actor: req.user._id,
      action: "medication_deleted_by_admin",
      targetUser: medication.user,
      metadata: { medicationId: medication._id },
    });

    res.status(200).json({ message: "Medication deleted" });
  } catch (error) {
    next(error);
  }
};

const getActivityLogs = async (req, res, next) => {
  try {
    const logs = await ActivityLog.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("actor", "name email role")
      .populate("targetUser", "name email role");

    res.status(200).json(logs);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllPatients,
  getAllDoctors,
  approveDoctor,
  getPatientDetails,
  deleteAnyUser,
  updateAnyUser,
  getAllChats,
  getAllAppointments,
  updateAppointment,
  deleteAppointment,
  getAllMedications,
  createMedication,
  updateMedication,
  deleteMedication,
  getActivityLogs,
};
