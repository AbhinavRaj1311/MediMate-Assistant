const ActivityLog = require("../models/ActivityLog");

const logActivity = async ({ actor = null, action, targetUser = null, metadata = {} }) => {
  try {
    if (!action) {
      return;
    }

    await ActivityLog.create({
      actor,
      action,
      targetUser,
      metadata,
    });
  } catch (error) {
    console.error(`Failed to write activity log: ${error.message}`);
  }
};

module.exports = { logActivity };
