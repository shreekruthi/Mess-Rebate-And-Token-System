const mongoose = require("mongoose");

// Common MongoDB Atlas URI for all collections
const dbUri = "mongodb+srv://shreekruthiredd07:Kruthi%4012345@messrebatecluster.cezeiye.mongodb.net/?retryWrites=true&w=majority&appName=MessRebateCluster";


// Shared connection
const sharedConnection = mongoose.createConnection(dbUri);


sharedConnection.on("connected", () => {
  console.log("Connected to MongoDB Atlas (messRebateDB)");
});
sharedConnection.on("error", (err) => {
  console.error("MongoDB Atlas connection error:", err);
});

// --- Schemas and Models ---

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const AdminCollection = sharedConnection.model("AdminCollection", adminSchema, "admins1");

const wardenSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const WardenCollection = sharedConnection.model("WardenCollection", wardenSchema, "wardens1");

const studentSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const StudentCollection = sharedConnection.model("StudentCollection", studentSchema, "students1");

const feedbackSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "StudentCollection", required: true },
  feedback: { type: String, required: true },
  date: { type: Date, default: Date.now }
});
const FeedbackCollection = sharedConnection.model("FeedbackCollection", feedbackSchema, "feedbacks1");

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  mealType: { type: String, enum: ['Breakfast', 'Lunch', 'Dinner'], required: true },
  day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], required: true }
});
const MenuItem = sharedConnection.model("MenuItem", menuItemSchema, "menu1");

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  date: { type: Date, default: Date.now }
});
const NotificationCollection = sharedConnection.model("NotificationCollection", notificationSchema, "notifications1");

const attendanceSchema = new mongoose.Schema({
  username: { type: String, required: true },
  date: { type: String, required: true },
  breakfast: { type: Boolean, default: false },
  lunch: { type: Boolean, default: false },
  dinner: { type: Boolean, default: false },
  absent: { type: Boolean, default: false }
});
const AttendanceCollection = sharedConnection.model("Attendance", attendanceSchema, "attendances1");

const rebateFormSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudentCollection', required: true },
  name: { type: String, required: true },
  fromDate: { type: Date, required: true },
  toDate: { type: Date, required: true },
  outpass: { type: String, required: true },
  dateSubmitted: { type: Date, default: Date.now },
  status: { type: String, default: "Pending" }
});
const RebateForm = sharedConnection.model("RebateForm", rebateFormSchema, "rebateform1");

const rebateSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudentCollection', required: true },
  absentDays: { type: Number, required: true },
  rebateAmount: { type: Number, required: true },
  accountNumber: { type: String, required: true },
  ifscCode: { type: String, required: true },
  bankName: { type: String, required: true },
  status: { type: String, default: "Pending" },
  dateSubmitted: { type: Date, default: Date.now }
});
const RebateCollection = sharedConnection.model("RebateCollection", rebateSchema, "rebates1");

module.exports = {
  AdminCollection,
  StudentCollection,
  FeedbackCollection,
  MenuItem,
  WardenCollection,
  NotificationCollection,
  AttendanceCollection,
  RebateForm,
  RebateCollection
};
