const Medication = require("../models/Medication");
const MedicationAlert = require("../models/MedicationAlert");
const User = require("../models/User");
const { createNotification } = require("../services/notificationService");

const normalizeTimes = (input) => {
  if (Array.isArray(input)) {
    return input.map((time) => String(time).trim()).filter(Boolean);
  }

  if (typeof input === "string") {
    return input
      .split(",")
      .map((time) => time.trim())
      .filter(Boolean);
  }

  return [];
};

const nowTimeString = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
};

const createMedication = async (req, res, next) => {
  try {
    const {
      medicineName,
      name,
      dosage,
      instructions,
      frequency,
      time,
      times,
      timeOfDay,
      startDate,
      endDate,
      userId,
      patientId,
    } = req.body;

    const normalizedTimes = normalizeTimes(time || times || timeOfDay);
    const normalizedName = (medicineName || name || "").trim();

    if (!normalizedName || !dosage || !frequency || normalizedTimes.length === 0) {
      res.status(400);
      throw new Error("medicineName, dosage, frequency, and at least one time are required");
    }

    const targetUserId = userId || patientId;

    if (!targetUserId) {
      res.status(400);
      throw new Error("userId is required when doctor or super admin creates medication");
    }

    const patient = await User.findById(targetUserId);

    if (!patient || patient.role !== "patient") {
      res.status(404);
      throw new Error("Target patient not found");
    }

    const medication = await Medication.create({
      user: targetUserId,
      medicineName: normalizedName,
      dosage,
      instructions,
      frequency,
      time: normalizedTimes,
      startDate: startDate || new Date(),
      endDate: endDate || null,
    });

    await createNotification({
      user: targetUserId,
      type: "medication",
      title: "Medication Added",
      message: `Dr. ${req.user.name} added a medication to your profile.`,
      metadata: { medicationId: medication._id },
    });

    res.status(201).json({
      message: "Medication created successfully",
      medication,
    });
  } catch (error) {
    next(error);
  }
};

const getMedications = async (req, res, next) => {
  try {
    const medications = await Medication.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(medications);
  } catch (error) {
    next(error);
  }
};

const getDueReminders = async (req, res, next) => {
  try {
    const now = new Date();
    const currentTime = nowTimeString();
    const minuteStart = new Date(now);
    minuteStart.setSeconds(0, 0);
    const minuteEnd = new Date(minuteStart.getTime() + 60 * 1000);

    const dueMedications = await Medication.find({
      user: req.user._id,
      isActive: true,
      startDate: { $lte: now },
      $or: [{ endDate: null }, { endDate: { $gte: now } }],
      time: currentTime,
    });

    const reminders = [];

    for (const medication of dueMedications) {
      const existingAlert = await MedicationAlert.findOne({
        medication: medication._id,
        alertTime: currentTime,
        triggeredAt: { $gte: minuteStart, $lt: minuteEnd },
      });

      if (existingAlert) {
        continue;
      }

      const reminderText = `Reminder: Take ${medication.medicineName} (${medication.dosage}) now.`;
      console.log(`[Manual Reminder] ${req.user.email} -> ${reminderText}`);

      await MedicationAlert.create({
        user: req.user._id,
        medication: medication._id,
        alertTime: currentTime,
        message: reminderText,
        triggeredAt: now,
      });

      await createNotification({
        user: req.user._id,
        type: "medication",
        title: "Medication Reminder",
        message: reminderText,
        metadata: {
          medicationId: medication._id,
          alertTime: currentTime,
        },
      });

      reminders.push({
        medicationId: medication._id,
        reminder: reminderText,
        dueAt: now,
      });

      medication.lastReminderAt = now;
      await medication.save();
    }

    const recentAlerts = await MedicationAlert.find({ user: req.user._id })
      .sort({ triggeredAt: -1 })
      .limit(20)
      .populate("medication", "medicineName dosage");

    res.status(200).json({
      count: reminders.length,
      reminders,
      recentAlerts,
    });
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

    const { name, dosage, instructions, frequency, timeOfDay, isActive } = req.body;

    const normalizedTimes = normalizeTimes(req.body.time || req.body.times || timeOfDay);

    medication.medicineName = req.body.medicineName ?? name ?? medication.medicineName;
    medication.dosage = dosage ?? medication.dosage;
    medication.instructions = instructions ?? medication.instructions;
    medication.frequency = frequency ?? medication.frequency;
    medication.time = normalizedTimes.length > 0 ? normalizedTimes : medication.time;
    medication.startDate = req.body.startDate ?? medication.startDate;
    medication.endDate = req.body.endDate ?? medication.endDate;
    medication.isActive = isActive ?? medication.isActive;

    await medication.save();

    res.status(200).json({
      message: "Medication updated",
      medication,
    });
  } catch (error) {
    next(error);
  }
};

const deleteMedication = async (req, res, next) => {
  try {
    const medication = await Medication.findByIdAndDelete(req.params.id);

    if (!medication) {
      res.status(404);
      throw new Error("Medication not found");
    }

    res.status(200).json({ message: "Medication deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createMedication,
  getMedications,
  getDueReminders,
  updateMedication,
  deleteMedication,
};
