const express = require("express");
const app = express();
const path = require("path");
const hbs = require("hbs");
const multer = require("multer"); 
const router = express.Router();
const { AdminCollection, StudentCollection, FeedbackCollection,MenuItem, WardenCollection , NotificationCollection , AttendanceCollection , RebateForm , RebateCollection} = require("./mongodb");
const templatePath = path.join(__dirname, '../templates');
const session = require('express-session');
// const MenuItem = require('../models/menuItem'); // Import the MenuItem model

// Middleware
app.use(express.json());
app.set("view engine", "hbs");
app.set("views", templatePath);
app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));
app.use(express.static('images'));
app.use(express.static('js'));



// Register custom helpers
hbs.registerHelper("eq", function (a, b) {
    return a === b;
});

hbs.registerHelper("not", function (a) {
    return !a;
});

hbs.registerHelper("findItem", function (items, day) {
    return items.some(item => item.day === day);
});

hbs.registerHelper('calculateRebate', function(absentDays) {
    const rebatePerDay = 190; // Define rebate per day
    return absentDays * rebatePerDay;
});


// Session setup
// Session setup with cookie options
if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is required");
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false, // Ensure session is not created unless needed
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1-day session
}));

app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// Update your storage configuration
// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, "C:\\Users\\SRIKRUTHA\\Downloads\\SE(F) (5) (1)\\public\\uploads");

//     },
//     filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
// });
const fs = require("fs");
const uploadsDir = path.join(__dirname, "public", "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "public", "uploads"));
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    },
});

const upload = multer({ storage });



// Rest of your code remains unchanged


// Routes
app.get("/", (req, res) => {
    res.render("home");
});

app.get("/login", (req, res) => {
    res.render("login");
});

app.get("/login1", (req, res) => {
    res.render("login1");
});

app.get("/login2", (req, res) => {
    res.render("login2");
});

app.get("/adminhome", (req, res) => {
    res.render("adminhome");
});

app.get("/studenthome", (req, res) => {
    res.render("studenthome");
});

app.get("/wardenhome", (req, res) => {
    res.render("wardenhome");
});

app.get("/adminsearch", (req, res) => {
    res.render("adminsearch");
});

// app.get("/adminform", (req, res) => {
//     res.render("adminform");
// });

// app.get("/studentform", (req, res) => {
//     res.render("studentform");
// });

app.get("/adminrebate", (req, res) => {
    res.render("adminrebate");
});

// app.get("/studentrebate", (req, res) => {
//     res.render("studentrebate");
// });


// Admin Login Route
app.post("/login", async (req, res) => {
    try {
        const user = await AdminCollection.findOne({ username: req.body.username });
        
        if (user && user.password === req.body.password) {
            res.render("adminhome");
        } else {
            res.send("Invalid username or password for Admin");
        }
    } catch (error) {
        console.error(error);
        res.send("An error occurred during Admin login.");
    }
});

// Student Login Route
app.post("/login1", async (req, res) => {
    try {
        const user = await StudentCollection.findOne({ username: req.body.username });
        
        if (user && user.password === req.body.password) {
            req.session.studentId = user._id;
            req.session.username = user.username;
            res.render("studenthome", { studentId: user._id });
        } else {
            res.send("Invalid username or password for Student");
        }
    } catch (error) {
        console.error(error);
        res.send("An error occurred during Student login.");
    }
});


app.post("/login2", async (req, res) => {
    try {
        const user = await WardenCollection.findOne({ username: req.body.username });
        
        if (user && user.password === req.body.password) {
            res.render("wardenhome");
        } else {
            res.send("Invalid username or password for Warden");
        }
    } catch (error) {
        console.error(error);
        res.send("An error occurred during warden login.");
    }
});




// Feedback Submission
app.post("/submitfeedback", async (req, res) => {
    const { feedback } = req.body;
    const studentId = req.session.studentId;

    if (!studentId) {
        return res.status(401).send("Unauthorized: No student ID found");
    }

    try {
        const newFeedback = new FeedbackCollection({ studentId, feedback });
        await newFeedback.save();
        res.redirect("/studentfeedback");
    } catch (error) {
        console.error("Error saving feedback:", error);
        res.status(500).send("Error submitting feedback");
    }
});

// Fetching Student Feedback
// Fetching Student Feedback
app.get("/studentfeedback", async (req, res) => {
    const studentId = req.session.studentId;

    if (!studentId) {
        return res.status(401).send("Unauthorized: No student ID found");
    }

    try {
        // Fetch feedbacks for the specific student
        const feedbacks = await FeedbackCollection.find({ studentId });

        // Format the date and sort feedbacks from latest to earliest
        const formattedFeedbacks = feedbacks
            .map(feedback => ({
                ...feedback.toObject(),
                date: feedback.date.toLocaleString('en-US')  // Format the date
            }))
            .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort feedbacks

        res.render("studentfeedback", { feedbacks: formattedFeedbacks, studentId });
    } catch (error) {
        console.error("Error fetching feedbacks:", error);
        res.status(500).send("Error fetching feedbacks");
    }
});


// Admin View All Feedbacks
// Admin View All Feedbacks
app.get("/adminfeedback", async (req, res) => {
    try {
        // Fetch all feedbacks and populate studentId
        const feedbacks = await FeedbackCollection.find().populate('studentId');

        // Format the date and sort feedbacks from latest to earliest
        const formattedFeedbacks = feedbacks
            .map(feedback => ({
                ...feedback.toObject(),
                date: feedback.date.toLocaleString('en-US')  // Format the date
            }))
            .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort feedbacks

        res.render("adminfeedback", { feedbacks: formattedFeedbacks });
    } catch (error) {
        console.error(error);
        res.status(500).send("Error fetching feedbacks");
    }
});


app.get("/wardenfeedback", async (req, res) => {
    try {
        // Fetch all feedbacks and populate studentId
        const feedbacks = await FeedbackCollection.find().populate('studentId');

        // Format the date and sort feedbacks from latest to earliest
        const formattedFeedbacks = feedbacks
            .map(feedback => ({
                ...feedback.toObject(),
                date: feedback.date.toLocaleString('en-US')  // Format the date
            }))
            .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort feedbacks

        res.render("wardenfeedback", { feedbacks: formattedFeedbacks });
    } catch (error) {
        console.error(error);
        res.status(500).send("Error fetching feedbacks");
    }
});





// Admin Menu Management Route
app.get("/adminmenu", async (req, res) => {
    try {
        const menuItems = await MenuItem.find(); // Fetch all menu items for admin
        res.render("adminmenu", { menuItems }); // Render the admin menu management view
    } catch (error) {
        console.error("Error fetching menu items:", error);
        res.status(500).send("Error fetching menu items");
    }
});

// Add a new MenuItem
app.post("/adminmenu", async (req, res) => {
    const { name, description, mealType, day } = req.body;
    try {
        const newMenuItem = new MenuItem({ name, description, mealType, day });
        await newMenuItem.save(); // Save the new menu item
        res.redirect("/adminmenu"); // Redirect to the admin menu management page
    } catch (error) {
        console.error("Error adding menu item:", error);
        res.status(500).send("Error adding menu item");
    }
});

// Edit a MenuItem (GET route to show the edit form)
app.get("/adminmenu/:id/edit", async (req, res) => {
    const { id } = req.params;
    try {
        const menuItem = await MenuItem.findById(id); // Find the menu item by ID
        if (!menuItem) {
            return res.status(404).send("Menu item not found");
        }
        res.render("editmenu", { menuItem }); // Render an edit view
    } catch (error) {
        console.error("Error fetching menu item for editing:", error);
        res.status(500).send("Error fetching menu item for editing");
    }
});

// Update a MenuItem (POST route to handle form submission)
app.post("/adminmenu/:id", async (req, res) => {
    const { id } = req.params;
    const { name, description, mealType, day } = req.body;
    try {
        await MenuItem.findByIdAndUpdate(id, { name, description, mealType, day }); // Update the menu item
        res.redirect("/adminmenu"); // Redirect to the admin menu management page
    } catch (error) {
        console.error("Error updating menu item:", error);
        res.status(500).send("Error updating menu item");
    }
});


// Delete a MenuItem
app.post("/adminmenu/:id/delete", async (req, res) => {
    const { id } = req.params;
    try {
        await MenuItem.findByIdAndDelete(id); // Delete the menu item
        res.redirect("/adminmenu"); // Redirect to the admin menu management page
    } catch (error) {
        console.error("Error deleting menu item:", error);
        res.status(500).send("Error deleting menu item");
    }
});


// Route to view the menu for students
app.get("/studentmenu", async (req, res) => {
    try {
        const menuItems = await MenuItem.find(); // Fetch all menu items
        res.render("studentmenu", { menuItems }); // Render the student menu view
    } catch (error) {
        console.error("Error fetching menu items:", error);
        res.status(500).send("Error fetching menu items");
    }
});


// Admin View and Add Notifications
app.get("/adminnotification", async (req, res) => {
    try {
        const notifications = await NotificationCollection.find().sort({ date: -1 });
        const formattedNotifications = notifications
            .map(notification => ({
                ...notification.toObject(),
                date: notification.date.toLocaleString('en-US')  // Format the date
            }))
            .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort notifications by date (newest first)

        res.render("adminnotification", { notifications: formattedNotifications });
    } catch (error) {
        console.error("Error fetching notifications:", error);
        res.status(500).send("Error fetching notifications");
    }
});

app.post("/adminnotification", async (req, res) => {
    const { title, content } = req.body;
    try {
        const newNotification = new NotificationCollection({ title, content });
        await newNotification.save();
        res.redirect("/adminnotification");
    } catch (error) {
        console.error("Error adding notification:", error);
        res.status(500).send("Error adding notification");
    }
});

// Student View Notifications
app.get("/studentnotification", async (req, res) => {
    try {
        const notifications = await NotificationCollection.find().sort({ date: -1 });
        const formattedNotifications = notifications
            .map(notification => ({
                ...notification.toObject(),
                date: notification.date.toLocaleString('en-US')  // Format the date
            }))
            .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort notifications by date (newest first)

        res.render("studentnotification", { notifications: formattedNotifications });
    } catch (error) {
        console.error("Error fetching notifications:", error);
        res.status(500).send("Error fetching notifications");
    }
});

        

app.post("/admin/mark", async (req, res) => {
    const { username, date, meal } = req.body;
    const update = { [meal]: true };

    try {
        await AttendanceCollection.updateOne(
            { username, date },
            { $set: update },
            { upsert: true }
        );
        res.status(200).json({ success: true, message: "Attendance marked successfully" });
    } catch (error) {
        console.error("Error marking attendance:", error);
        res.status(500).json({ success: false, message: "Error marking attendance" });
    }
});


app.post("/admin/mark-absent", async (req, res) => {
    const { username, date } = req.body;

    try {
        // Mark all meals as absent and set absent flag to true
        await AttendanceCollection.updateOne(
            { username, date },
            { $set: { absent: true, breakfast: false, lunch: false, dinner: false } },
            { upsert: true }
        );

        res.status(200).json({ success: true, message: "Day marked as absent and all meals marked as absent" });
    } catch (error) {
        console.error("Error marking all meals as absent:", error);
        res.status(500).json({ success: false, message: "Error marking attendance as absent" });
    }
})

app.get("/admin/attendance/:username", async (req, res) => {
    try {
        const attendance = await AttendanceCollection.find({ username: req.params.username })
            .sort({ date: -1 })
            .lean();
        res.status(200).json({ attendance });
    } catch (error) {
        console.error("Error fetching attendance:", error);
        res.status(500).json({ message: "Error fetching attendance" });
    }
});

app.post("/admincalendar", (req, res) => {
    const { username } = req.body;
    res.redirect(`/admin/calendar/${username}`);
});

// Calendar route
app.get("/admin/calendar/:username", (req, res) => {
    const username = req.params.username;
    res.render('admincalendar', { username });
});


app.get("/studentcalendar", async (req, res) => {
    const username = req.session.username; // Assume username is stored in session

    if (!username) {
        return res.redirect('/login'); // Redirect to login if not authenticated
    }

    try {
        const attendance = await AttendanceCollection.find({ username }).sort({ date: -1 }).lean();
        res.render("studentcalendar", { username, attendance }); // Pass data to the view
    } catch (error) {
        console.error("Error fetching attendance:", error);
        res.status(500).send("Error fetching attendance");
    }
});

app.get("/student/attendance/:username", async (req, res) => {
    try {
        const attendance = await AttendanceCollection.find({ username: req.params.username })
            .sort({ date: -1 })
            .lean();
        res.status(200).json({ attendance });
    } catch (error) {
        console.error("Error fetching attendance:", error);
        res.status(500).json({ message: "Error fetching attendance" });
    }
});

// POST route for form submission
app.post("/submitform", upload.single("outpass"), async (req, res) => {
    const { name, fromDate, toDate } = req.body;
    const studentId = req.session.studentId;

    if (!studentId) return res.status(401).send("Unauthorized: No student ID found");

    const daysDiff = Math.ceil((new Date(toDate) - new Date(fromDate)) / (1000 * 60 * 60 * 24));
    if (daysDiff < 3) return res.status(400).send("Error: Minimum 3 days required.");

    if (!req.file) return res.status(400).send("Error: Outpass file upload required.");

    try {
        const newForm = new RebateForm({
            studentId,
            name,
            fromDate,
            toDate,
            outpass: req.file.filename,
            status: "Pending",
            dateSubmitted: new Date()
        });

        await newForm.save();
        console.log("Form submitted successfully.");

        // Redirect to prevent form resubmission
        res.redirect("/studentform");
    } catch (error) {
        console.error("Error submitting form:", error);
        res.status(500).send("Error submitting form");
    }
});

// GET route to display the form
app.get("/studentform", async (req, res) => {
    const studentId = req.session.studentId;

    if (!studentId) {
        console.log("No student ID found in session.");
        return res.redirect("/login1");
    }

    try {
        console.log("Fetching forms for Student ID:", studentId);

        const forms = await RebateForm.find({ studentId }).sort({ dateSubmitted: -1 }).lean();

        // Format the dates
        forms.forEach(form => {
            form.fromDate = new Date(form.fromDate).toLocaleDateString("en-IN", { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            form.toDate = new Date(form.toDate).toLocaleDateString("en-IN", { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        });

        console.log("Forms fetched:", forms);
        res.render("studentform", { forms });
    } catch (error) {
        console.error("Error fetching forms:", error);
        res.status(500).send("Error fetching forms");
    }
});
app.get("/adminform", async (req, res) => {
    try {
        const forms = await RebateForm.find().populate("studentId", "name").sort({ dateSubmitted: -1 }).lean();

        // Format the dates
        forms.forEach(form => {
            form.fromDate = new Date(form.fromDate).toLocaleDateString("en-IN", { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            form.toDate = new Date(form.toDate).toLocaleDateString("en-IN", { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        });

        res.render("adminform", { forms });
    } catch (error) {
        console.error("Error fetching forms:", error);
        res.status(500).send("Error fetching forms");
    }
});

app.post("/approveform/:id", async (req, res) => {
    try {
        await RebateForm.findByIdAndUpdate(req.params.id, { status: "Approved" });
        res.redirect("/adminform");
    } catch (error) {
        console.error("Error approving form:", error);
        res.status(500).send("Error approving form");
    }
});

app.get("/admin-student-list", async (req, res) => {
    try {
        const students = await StudentCollection.find({}, { username: 1 }); // Fetch only the username
        res.render("admin-student-list", { students });
    } catch (error) {
        console.error("Error fetching students:", error);
        res.status(500).send("Error fetching students");
    }
});

// Add route to handle rebate page for a student
app.get('/admin/rebate/:username', async (req, res) => {
    const { username } = req.params;

    try {
        // Find the student data
        const student = await StudentCollection.findOne({ username: username });

        if (!student) {
            return res.status(404).send("Student not found");
        }

        // Find the rebate form filled by the student
        const rebateForm = await RebateCollection.findOne({ studentId: student._id });

        if (!rebateForm) {
            return res.status(404).send("Rebate form not found for this student.");
        }

        // Find the attendance data for the student where absent is true
        const absentDaysData = await AttendanceCollection.find({
            username: username,
            absent: true
        });

        // Calculate the number of absent days
        const absentDays = absentDaysData.length;
        const rebateAmount = absentDays * 190;

        // Render the admin rebate page with the student and rebate data
        res.render('adminrebate', {
            student: student,
            absentDays: absentDays,
            rebateAmount: rebateAmount,
            rebateForm: rebateForm // Pass rebateForm to the template
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching student or rebate data");
    }
});


app.get('/studentrebate', async (req, res) => {
    const studentId = req.session.studentId; // Get studentId from session

    if (!studentId) {
        return res.status(401).send("Please log in to view your rebate details.");
    }

    try {
        // Find the student using the session studentId
        const student = await StudentCollection.findById(studentId);  // Query StudentCollection, not RebateCollection

        if (!student) {
            return res.status(404).send("Student not found");
        }

        // Find the attendance data for the student where absent is true
        const absentDaysData = await AttendanceCollection.find({
            username: student.username, // Use the student's username here
            absent: true
        });

        // Calculate the number of absent days
        const absentDays = absentDaysData.length;

        // Calculate the rebate amount (₹190 per absent day)
        const rebateAmount = absentDays * 190;

        // Check if the student has already filled the bank details (if status is "Pending")
        const rebateForm = await RebateCollection.findOne({ studentId: student._id, status: "Pending" });

        // Render the student rebate page with the fetched data
        res.render('studentrebate', {
            student: student,           // Passing the student data
            absentDays: absentDays,     // Passing the absent days
            rebateAmount: rebateAmount, // Passing the rebate amount
            rebateForm: rebateForm      // If the student already filled the form
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching student or attendance data");
    }
});

app.post('/student/submit-rebate', async (req, res) => {
    const studentId = req.session.studentId; // Get studentId from session

    if (!studentId) {
        return res.status(401).send("Please log in to submit your rebate form.");
    }

    try {
        // Find student using the studentId from the session
        const student = await StudentCollection.findById(studentId);  // Query StudentCollection, not RebateCollection

        if (!student) {
            return res.status(404).send("Student not found");
        }

        // Find attendance data for the student
        const absentDaysData = await AttendanceCollection.find({
            username: student.username, // Use the student's username here
            absent: true
        });

        // Calculate the absent days
        const absentDays = absentDaysData.length;

        // Calculate the rebate amount (₹190 per absent day)
        const rebateAmount = absentDays * 190;

        // Create a new rebate document in the RebateCollection
        const rebateForm = new RebateCollection({
            studentId: student._id,
            username: student.username,
            absentDays: absentDays,
            rebateAmount: rebateAmount,
            accountNumber: req.body.accountNumber,
            ifscCode: req.body.ifscCode,
            bankName: req.body.bankName,
            status: "Pending"
        });

        // Save the rebate form data
        await rebateForm.save();

        // Redirect the student to their rebate page (or success page)
        res.redirect('/studentrebate');
    } catch (err) {
        console.error(err);
        res.status(500).send("Error submitting rebate form");
    }
});

app.get('/student/rebate/edit', async (req, res) => {
    const studentId = req.session.studentId;

    if (!studentId) {
        return res.status(401).send("Please log in to edit your rebate details.");
    }

    try {
        // Find the existing rebate form
        const rebateForm = await RebateCollection.findOne({ studentId });

        if (!rebateForm) {
            return res.status(404).send("Rebate form not found.");
        }

        // Render the edit form with existing details
        res.render('editrebate', { rebateForm });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error loading edit form.");
    }
});

app.post('/student/rebate/edit', async (req, res) => {
    const studentId = req.session.studentId;

    if (!studentId) {
        return res.status(401).send("Please log in to update your rebate details.");
    }

    try {
        // Update the rebate form with new bank details
        await RebateCollection.updateOne(
            { studentId },
            {
                $set: {
                    accountNumber: req.body.accountNumber,
                    ifscCode: req.body.ifscCode,
                    bankName: req.body.bankName
                }
            }
        );

        // Redirect back to the rebate page
        res.redirect('/studentrebate');
    } catch (err) {
        console.error(err);
        res.status(500).send("Error updating rebate details.");
    }
});



app.post('/process-credit-card-payment', (req, res) => {
    const { 'card-number': cardNumber, 'cardholder-name': cardholderName, cvv, 'expiry-date': expiryDate } = req.body;
    
    // Here, you'd process the credit card payment (e.g., via a payment gateway)
    console.log(`Processing Credit Card Payment:
        Card Number: ${cardNumber}
        Cardholder Name: ${cardholderName}
        CVV: ${cvv}
        Expiry Date: ${expiryDate}`);

    // For now, just return a success message
    res.send('Credit Card Payment processed successfully.');
});

app.post('/process-debit-card-payment', (req, res) => {
    const { 'debit-card-number': cardNumber, 'debit-cardholder-name': cardholderName, 'debit-cvv': cvv, 'debit-expiry-date': expiryDate } = req.body;
    
    // Process debit card payment here
    console.log(`Processing Debit Card Payment:
        Card Number: ${cardNumber}
        Cardholder Name: ${cardholderName}
        CVV: ${cvv}
        Expiry Date: ${expiryDate}`);

    res.send('Debit Card Payment processed successfully.');
});

app.post('/process-upi-payment', (req, res) => {
    const { 'upi-id': upiId, 'upi-pin': upiPin } = req.body;
    
    // Process UPI payment here
    console.log(`Processing UPI Payment:
        UPI ID: ${upiId}
        UPI PIN: ${upiPin}`);

    res.send('UPI Payment processed successfully.');
});

// Payment processing for Credit Card
// Payment processing for Credit Card
// app.post('/process-credit-card-payment', async (req, res) => {
//     try {
//         const { cardNumber, cardholderName, cvv, expiryDate } = req.body;
//         const username = req.params.username; // Correctly destructure username

//         // Fetch student data by username
//         const student = await StudentCollection.findOne({ username: username });

//         if (!student) {
//             return res.status(404).send("Student not found");
//         }

//         // Find the rebate form for the student
//         const rebate = await RebateCollection.findOne({ studentId: student._id });

//         if (!rebate) {
//             return res.status(404).send("Rebate form not found for this student.");
//         }

//         // Update the rebate status to "Paid"
//         rebate.status = "Paid";
//         await rebate.save();

//         // Redirect to a success page or back to admin rebate page
//         res.redirect(`/admin/rebate/${username}`);
//     } catch (err) {
//         console.error(err);
//         res.status(500).send("Error processing credit card payment.");
//     }
// });

// // Payment processing for Debit Card
// app.post('/process-debit-card-payment', async (req, res) => {
//     try {
//         const { debitCardNumber, debitCardholderName, debitCvv, debitExpiryDate } = req.body;
//         const username = req.params.username; // Correctly destructure username

//         // Fetch student data by username
//         const student = await StudentCollection.findOne({ username: username });
//         const rebate = await RebateCollection.findOne({ studentId: student._id });

//         if (!rebate) {
//             return res.status(404).send("Rebate form not found for this student.");
//         }

//         // Update the rebate status to "Paid"
//         rebate.status = "Paid";
//         await rebate.save();

//         // Redirect to a success page or back to admin rebate page
//         res.redirect(`/admin/rebate/${username}`);
//     } catch (err) {
//         console.error(err);
//         res.status(500).send("Error processing debit card payment.");
//     }
// });

// // Payment processing for UPI
// app.post('/process-upi-payment', async (req, res) => {
//     try {
//         const { upiId, upiPin } = req.body;
//         const username = req.params.username; // Correctly destructure username

//         // Fetch student data by username
//         const student = await StudentCollection.findOne({ username: username });
//         const rebate = await RebateCollection.findOne({ studentId: student._id });

//         if (!rebate) {
//             return res.status(404).send("Rebate form not found for this student.");
//         }

//         // Update the rebate status to "Paid"
//         rebate.status = "Paid";
//         await rebate.save();

//         // Redirect to a success page or back to admin rebate page
//         res.redirect(`/admin/rebate/${username}`);
//     } catch (err) {
//         console.error(err);
//         res.status(500).send("Error processing UPI payment.");
//     }
// });

// Route to display the payment page for a student
app.get('/payment-page/:username', async (req, res) => {
    const { username } = req.params;

    try {
        // Fetch student data by username
        const student = await StudentCollection.findOne({ username: username });
        if (!student) return res.status(404).send("Student not found");

        // Find the rebate form associated with this student
        const rebateForm = await RebateCollection.findOne({ studentId: student._id });
        if (!rebateForm) return res.status(404).send("Rebate form not found for this student.");

        // Fetch attendance data to calculate the absent days
        const absentDaysData = await AttendanceCollection.find({
            username: username,
            absent: true
        });
        const absentDays = absentDaysData.length;
        const rebateAmount = absentDays * 190;

        // Render the payment page with the student data
        res.render('paymentpage', {
            student: student,
            absentDays: absentDays,
            rebateAmount: rebateAmount,
            rebateForm: rebateForm // Send rebate form data to the payment page
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching student or rebate data");
    }
});

// Server Setup
app.listen(3000, () => {
    console.log("Server is running on port 3000");
});