const User = require("../models/User");

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

const getPatientRecords = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("patientRecords");
    res.status(200).json(user.patientRecords);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  getPatientRecords,
};
