const User = require("../models/User");
const PatientRequest = require("../models/PatientRequest");
const { createNotification } = require("../services/notificationService");

const getApprovedDoctor = async (doctorId) => {
  if (doctorId) {
    const selected = await User.findById(doctorId);
    if (!selected || selected.role !== "doctor" || selected.doctorStatus !== "approved") {
      throw new Error("doctorId must belong to an approved doctor");
    }
    return selected;
  }

  const fallback = await User.findOne({ role: "doctor", doctorStatus: "approved" }).sort({ createdAt: 1 });
  if (!fallback) {
    throw new Error("No approved doctor available for request assignment");
  }

  return fallback;
};

const createRecordRequest = async (req, res, next) => {
  try {
    const { condition, notes = "", visitDate, doctorId } = req.body;

    if (!condition || !visitDate) {
      res.status(400);
      throw new Error("condition and visitDate are required");
    }

    const assignedDoctor = await getApprovedDoctor(doctorId);

    const request = await PatientRequest.create({
      userId: req.user._id,
      type: "record",
      data: {
        condition,
        notes,
        visitDate,
      },
      doctorId: assignedDoctor._id,
    });

    await createNotification({
      user: assignedDoctor._id,
      type: "system",
      title: "New Patient Record Request",
      message: `${req.user.name} requested a patient record update.`,
      metadata: { requestId: request._id, type: "record" },
    });

    res.status(201).json({
      message: "Patient record request submitted",
      request,
    });
  } catch (error) {
    next(error);
  }
};

const createMedicationRequest = async (req, res, next) => {
  try {
    const {
      medicineName,
      dosage,
      frequency,
      time,
      instructions = "",
      startDate,
      endDate,
      doctorId,
    } = req.body;

    const normalizedTimes = Array.isArray(time)
      ? time.map((value) => String(value).trim()).filter(Boolean)
      : String(time || "")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean);

    if (!medicineName || !dosage || !frequency || normalizedTimes.length === 0) {
      res.status(400);
      throw new Error("medicineName, dosage, frequency, and time are required");
    }

    const assignedDoctor = await getApprovedDoctor(doctorId);

    const request = await PatientRequest.create({
      userId: req.user._id,
      type: "medication",
      data: {
        medicineName,
        dosage,
        frequency,
        time: normalizedTimes,
        instructions,
        startDate: startDate || new Date(),
        endDate: endDate || null,
      },
      doctorId: assignedDoctor._id,
    });

    await createNotification({
      user: assignedDoctor._id,
      type: "system",
      title: "New Medication Request",
      message: `${req.user.name} requested medication approval.`,
      metadata: { requestId: request._id, type: "medication" },
    });

    res.status(201).json({
      message: "Medication request submitted",
      request,
    });
  } catch (error) {
    next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await PatientRequest.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate("doctorId", "name email specialization")
      .populate("reviewedBy", "name email role");

    res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRecordRequest,
  createMedicationRequest,
  getMyRequests,
};
