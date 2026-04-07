const User = require("../models/User");

const addRecord = async (req, res, next) => {
  try {
    const { patientId, condition, notes = "", visitDate } = req.body;

    if (!patientId || !condition || !visitDate) {
      res.status(400);
      throw new Error("patientId, condition, and visitDate are required");
    }

    const patient = await User.findById(patientId);

    if (!patient || patient.role !== "patient") {
      res.status(404);
      throw new Error("Patient not found");
    }

    patient.patientRecords.push({
      condition,
      notes,
      doctor: req.user.name,
      visitDate,
    });

    await patient.save();

    res.status(201).json({
      message: "Patient record added",
      records: patient.patientRecords,
    });
  } catch (error) {
    next(error);
  }
};

const updateRecord = async (req, res, next) => {
  try {
    const { patientId, condition, notes, visitDate } = req.body;

    if (!patientId) {
      res.status(400);
      throw new Error("patientId is required");
    }

    const patient = await User.findById(patientId);

    if (!patient || patient.role !== "patient") {
      res.status(404);
      throw new Error("Patient not found");
    }

    const record = patient.patientRecords.id(req.params.recordId);

    if (!record) {
      res.status(404);
      throw new Error("Patient record not found");
    }

    record.condition = condition ?? record.condition;
    record.notes = notes ?? record.notes;
    record.visitDate = visitDate ?? record.visitDate;
    record.doctor = req.user.name;

    await patient.save();

    res.status(200).json({
      message: "Patient record updated",
      records: patient.patientRecords,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addRecord,
  updateRecord,
};
