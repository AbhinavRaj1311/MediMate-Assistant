const cron = require("node-cron");
const Medication = require("../models/Medication");
const MedicationAlert = require("../models/MedicationAlert");
const { createNotification } = require("../services/notificationService");

const getTimeString = (date) => {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
};

const addFrequency = (date, frequency) => {
  const nextDate = new Date(date);

  switch (frequency) {
    case "every-8-hours":
      nextDate.setHours(nextDate.getHours() + 8);
      break;
    case "every-12-hours":
      nextDate.setHours(nextDate.getHours() + 12);
      break;
    case "weekly":
      nextDate.setDate(nextDate.getDate() + 7);
      break;
    case "daily":
    default:
      nextDate.setDate(nextDate.getDate() + 1);
      break;
  }

  return nextDate;
};

const buildInitialReminderDate = (timeOfDay, frequency, startDate = new Date()) => {
  const [hours, minutes] = timeOfDay.split(":").map(Number);
  const base = new Date(startDate);
  base.setHours(hours, minutes, 0, 0);

  if (base <= new Date()) {
    return addFrequency(base, frequency);
  }

  return base;
};

const isMedicationDueNow = (medication, now) => {
  if (!medication.isActive) {
    return false;
  }

  if (medication.startDate && now < new Date(medication.startDate)) {
    return false;
  }

  if (medication.endDate && now > new Date(medication.endDate)) {
    return false;
  }

  const nowTime = getTimeString(now);
  const times = Array.isArray(medication.time) ? medication.time : [];

  if (times.length === 0 || !times.includes(nowTime)) {
    return false;
  }

  if (medication.frequency === "weekly") {
    const startDay = new Date(medication.startDate || now).getDay();
    return now.getDay() === startDay;
  }

  return true;
};

const checkAndSendMedicationReminders = async () => {
  try {
    const now = new Date();
    const minuteStart = new Date(now);
    minuteStart.setSeconds(0, 0);
    const minuteEnd = new Date(minuteStart.getTime() + 60 * 1000);

    const allMedications = await Medication.find({ isActive: true }).populate("user", "name email");
    const dueMedications = allMedications.filter((medication) => isMedicationDueNow(medication, now));

    if (dueMedications.length === 0) {
      return;
    }

    const nowTime = getTimeString(now);

    for (const medication of dueMedications) {
      const existingAlert = await MedicationAlert.findOne({
        medication: medication._id,
        alertTime: nowTime,
        triggeredAt: { $gte: minuteStart, $lt: minuteEnd },
      });

      if (existingAlert) {
        continue;
      }

      const message = `[Reminder] ${medication.user.name} (${medication.user.email}) should take ${medication.medicineName} (${medication.dosage}) now.`;
      console.log(message);

      await MedicationAlert.create({
        user: medication.user._id,
        medication: medication._id,
        alertTime: nowTime,
        message,
        triggeredAt: now,
      });

      await createNotification({
        user: medication.user._id,
        type: "medication",
        title: "Medication Reminder",
        message: `Time to take ${medication.medicineName} (${medication.dosage}).`,
        metadata: {
          medicationId: medication._id,
          alertTime: nowTime,
        },
      });

      medication.lastReminderAt = now;
      await medication.save();
    }
  } catch (error) {
    console.error(`Medication scheduler error: ${error.message}`);
  }
};

const startMedicationScheduler = () => {
  cron.schedule("* * * * *", checkAndSendMedicationReminders);
  console.log("Medication reminder scheduler started.");
};

module.exports = {
  addFrequency,
  buildInitialReminderDate,
  startMedicationScheduler,
  checkAndSendMedicationReminders,
};
