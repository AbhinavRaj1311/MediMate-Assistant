const User = require("../models/User");
const { logActivity } = require("../services/activityLogService");

const SUPER_ADMIN = {
  name: "Abhinav Raj",
  email: "abhinavraj13112005@gmail.com",
  password: "Abhinavraj@1234",
  role: "super_admin",
};

const ensureSuperAdmin = async () => {
  const existing = await User.findOne({ email: SUPER_ADMIN.email });

  if (existing) {
    if (existing.role !== "super_admin") {
      existing.role = "super_admin";
      await existing.save();
      await logActivity({
        actor: existing._id,
        action: "super_admin_role_corrected",
        targetUser: existing._id,
      });
      console.log("Existing super admin role corrected.");
    }

    return existing;
  }

  const created = await User.create(SUPER_ADMIN);
  await logActivity({
    actor: created._id,
    action: "super_admin_created",
    targetUser: created._id,
    metadata: { email: created.email },
  });

  console.log("Default super admin created.");
  return created;
};

module.exports = { ensureSuperAdmin };
