require("dotenv").config();
const app = require("../src/app");
const connectDB = require("../src/config/db");

// Establish database connection when the Vercel function instantiates
let dbInitialized = false;

const initDb = async () => {
  if (!dbInitialized) {
    await connectDB();
    dbInitialized = true;
  }
};

// Export app properly for Vercel Node runtime
module.exports = async (req, res) => {
  await initDb();
  return app(req, res);
};
