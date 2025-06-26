// seed.js
const {
  AdminCollection,
  StudentCollection,
  WardenCollection,
  FeedbackCollection,
  MenuItem,
  NotificationCollection,
  AttendanceCollection,
  RebateForm,
  RebateCollection
} = require('./mongodb'); // adjust if your path differs

async function insertInitialData() {
  try {
    const student = await StudentCollection.create({
      username: "iit2023188",
      password: "123"
    });

    await AdminCollection.create({ username: "admin1", password: "123" });
    await WardenCollection.create({ username: "warden1", password: "123" });

    await FeedbackCollection.create({
      studentId: student._id,
      feedback: "Food quality is good"
    });

    await MenuItem.create({
      name: "Puri Bhaji",
      description: "Deep-fried bread with potato curry",
      mealType: "Breakfast",
      day: "Wednesday"
    });

    await NotificationCollection.create({
      title: "Power Cut",
      content: "There will be a power cut tomorrow from 10am to 1pm."
    });

    await AttendanceCollection.create({
      username: "student1",
      date: "2025-06-26",
      breakfast: true,
      lunch: false,
      dinner: true,
      absent: false
    });

    await RebateForm.create({
      studentId: student._id,
      name: "Student One",
      fromDate: new Date("2025-06-20"),
      toDate: new Date("2025-06-25"),
      outpass: "OUT123"
    });

    await RebateCollection.create({
      studentId: student._id,
      absentDays: 5,
      rebateAmount: 950,
      accountNumber: "1234567890",
      ifscCode: "SBIN000001",
      bankName: "SBI"
    });

    console.log("✅ Sample data inserted. Collections are now created.");
    process.exit();
  } catch (error) {
    console.error("❌ Error inserting data:", error);
    process.exit(1);
  }
}

insertInitialData();
