const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const patientRecordSchema = new mongoose.Schema(
  {
    condition: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    doctor: {
      type: String,
      default: "",
      trim: true,
    },
    visitDate: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["patient", "doctor", "super_admin"],
      default: "patient",
    },
    specialization: {
      type: String,
      default: "",
      trim: true,
    },
    experience: {
      type: Number,
      min: 0,
      default: 0,
    },
    doctorStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: null,
    },
    age: {
      type: Number,
      min: 0,
      max: 150,
      default: null,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other", "prefer_not_to_say", null],
      default: null,
    },
    patientRecords: [patientRecordSchema],
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function matchPassword(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
