import Doubt from "../models/doubt.model.js";
import wrapAsyncMiddleware from "../midleware/wrapAsync.middleware.js";
import ContactUs from "../models/contactus.model.js"
// Doubt Create
export const createDoubt = wrapAsyncMiddleware(async (req, res) => {
  const { message } = req.body;
  const userId = req.user.id;

  const newDoubt = await Doubt.create({ message, userId });
  res.status(201).json({ success: true, doubt: newDoubt });
});

// Doubt Update
export const updateDoubt = wrapAsyncMiddleware(async (req, res) => {
  const { message } = req.body;
  const { doubtId } = req.params;  // ✅ params se lo
  const userId = req.user.id;

  if (!message || message.trim() === "") {
    return res.status(400).json({ success: false, message: "Message is required" });
  }

  // Update only if the doubt belongs to this user
  const doubt = await Doubt.findOneAndUpdate(
    { _id: doubtId, userId },
    { message },
    { new: true, runValidators: true }
  );

  if (!doubt) {
    return res.status(404).json({
      success: false,
      message: "Doubt not found or you are not authorized",
    });
  }

  res.status(200).json({
    success: true,
    message: "Doubt updated successfully",
    doubt,
  });
});

// Doubt Delete
export const deleteDoubt = wrapAsyncMiddleware(async (req, res) => {
  const { doubtId } = req.params; 
  const userId = req.user.id;

  // Update only if the doubt belongs to this user
  const doubt = await Doubt.findOneAndDelete(
    { _id: doubtId, userId },
  );
  if (!doubt) {
    return res.status(404).json({
      success: false,
      message: "Doubt not found or you are not authorized",
    });
  }
  res.status(200).json({
    success: true,
    message: "Doubt deleted successfully",
    doubt,
  });
});

// GET All Doubt
export const getAllDoubts = wrapAsyncMiddleware(async (req, res) => {
  const doubts = await Doubt.find()
    .populate("userId", "name")
    .sort({ createdAt: 1 }); // ascending (old → new)

  res.json({ success: true, doubt: doubts });
});

//Queries Taking
export const ContactUsForm = wrapAsyncMiddleware(async (req, res) => {
  const { name, email, subject, message } = req.body || {};

  if (!name || !email || !subject || !message) {
    return res.status(400).json({
      success: false,
      message: "Enter all details..",
    });
  }

  const newContact = new ContactUs({ name, email, subject, message });
  await newContact.save();

  return res.status(201).json({
    success: true,
    message: "Your contact request has been submitted successfully",
    user: newContact,
  });
});
