require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const { startMedicationScheduler } = require("./config/scheduler");
const { ensureSuperAdmin } = require("./config/superAdminSeeder");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await ensureSuperAdmin();
  startMedicationScheduler();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
