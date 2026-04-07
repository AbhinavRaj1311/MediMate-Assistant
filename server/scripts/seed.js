require("dotenv").config();

const connectDB = require("../src/config/db");
const User = require("../src/models/User");
const Chat = require("../src/models/Chat");
const Appointment = require("../src/models/Appointment");
const Medication = require("../src/models/Medication");

const seedData = async () => {
  try {
    await connectDB();

    await User.deleteMany({
      email: { $in: ["john@health.com", "sara@health.com", "allen@health.com"] },
    });

    const createdUsers = await User.create([
      {
        role: "doctor",
        doctorStatus: "approved",
        specialization: "General Medicine",
        experience: 8,
        name: "Dr. Allen",
        email: "allen@health.com",
        password: "Password123",
      },
      {
        name: "John Carter",
        email: "john@health.com",
        password: "Password123",
        patientRecords: [
          {
            condition: "Type 2 Diabetes",
            notes: "Maintain low sugar diet and walk daily.",
            doctor: "Dr. Allen",
            visitDate: new Date("2026-03-12"),
          },
        ],
      },
      {
        name: "Sara Lee",
        email: "sara@health.com",
        password: "Password123",
        patientRecords: [
          {
            condition: "Hypertension",
            notes: "Track blood pressure twice a day.",
            doctor: "Dr. Thomas",
            visitDate: new Date("2026-03-19"),
          },
        ],
      },
    ]);

    const doctor = createdUsers.find((user) => user.role === "doctor");
    const john = createdUsers.find((user) => user.email === "john@health.com");

    await Appointment.insertMany([
      {
        user: john._id,
        doctor: doctor._id,
        date: new Date("2026-04-18T11:00:00.000Z"),
        status: "pending",
        reason: "Routine diabetes follow-up",
        notes: "Initial follow-up booking",
      },
    ]);

    await Medication.insertMany([
      {
        user: john._id,
        medicineName: "Metformin",
        dosage: "500mg",
        instructions: "Take after breakfast",
        frequency: "daily",
        time: ["09:00", "21:00"],
        startDate: new Date(),
        endDate: null,
      },
    ]);

    await Chat.insertMany([
      {
        userId: john._id,
        user: john._id,
        message: "I have mild headache since morning",
        response:
          "Try hydration and rest. If headache worsens or continues for long, please consult your doctor.",
        source: "rule-based",
      },
    ]);

    console.log("Seed data inserted successfully.");
    console.log("Sample login: john@health.com / Password123");
    console.log("Sample doctor: allen@health.com / Password123");
    process.exit(0);
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    process.exit(1);
  }
};

seedData();
