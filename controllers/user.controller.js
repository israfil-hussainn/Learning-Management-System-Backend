import wrapAsyncMiddleware from "../midleware/wrapAsync.middleware.js";
import User from "../models/user.model.js";
import Doubt from "../models/doubt.model.js";
import Comment from "../models/comment.model.js";
import Review from "../models/review.model.js";
import Order from "../models/payment.model.js";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
import cloudinary from "cloudinary";
import fs from "fs/promises";
import Course from "../models/course.model.js";
import {
  EmailVerificationMessage,
  ForgotPasswordMessage,
  SignupCompleteMessage,
} from "../utils/messgae.js";

//cookie Options
const cookieOption = {
  maxAge: 48 * 60 * 60 * 1000,
  httpOnly: true,
  // If you're on http://localhost, secure cookies won't be stored/sent.
  // Keep it secure on production (https).
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
};

//================SIGNUP OR CREATE USER================//
export const createUser = wrapAsyncMiddleware(async (req, res) => {
  const { name, email, password } = req.body || {};

  //this is for pop up message to fill the field
  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid name",
    });
  }
  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Enter valid email address",
    });
  }
  if (!password) {
    return res.status(400).json({
      success: false,
      message: "Enter strong password",
    });
  }

  //to check already restered or not
  const uniqeEmail = await User.findOne({ email });
  if (uniqeEmail) {
    return res.status(401).json({
      success: false,
      message: "This email is already registered",
    });
  }

  // Save user (but require email verification before login)
  const newUser = new User({ name, email, password, isEmailVerified: false });

  const verificationToken = newUser.generateEmailVerificationToken();
  await newUser.save();

  const verifyUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;
  EmailVerificationMessage(newUser.name, newUser.email, verifyUrl);

  // set password as undefined
  newUser.password = undefined;

  return res.status(201).json({
    success: true,
    message: "Verification email sent. Please verify your email to login.",
    user: newUser,
    verificationRequired: true,
  });
});

//=======================FOR LOGIN========================//
export const Login = wrapAsyncMiddleware(async (req, res) => {
  const { email, password } = req.body || {};
  //check password and email is filled or not
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Enter Email and Password for login",
    });
  }

  //find user from their email
  const checklogin = await User.findOne({ email }).select("+password");

  //check email register or nt
  if (!checklogin) {
    return res.status(400).json({
      success: false,
      message: "Account not found",
    });
  }

  //match password with hashed password
  const isMatch = await checklogin.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Check password again",
    });
  }

  if (checklogin.isEmailVerified === false) {
    return res.status(403).json({
      success: false,
      message: "Please verify your email before logging in.",
    });
  }

  const token = checklogin.jwtToken();

  // set password as undefine
  checklogin.password = undefined;

  res.cookie("token", token, cookieOption);

  res.status(200).json({
    success: true,
    message: "logged in Successfuly",
    user: checklogin,
    token
  });
});

//=========FOR LOGIN AND SIGNUP WITH GOOGLE=============//
export const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: "Token missing" });
    }

    // ✅ Verify the ID token
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { name, email, picture, sub } = payload;

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name,
        email,
        googleId: sub,
        avatar: { secure_url: picture },
        isEmailVerified: true,
      });
    }

    // Google accounts are considered verified
    if (user.isEmailVerified === false) {
      user.isEmailVerified = true;
      user.emailVerificationToken = undefined;
      user.emailVerificationExpiry = undefined;
      await user.save({ validateBeforeSave: false });
    }

    const jwtToken = user.jwtToken();
    res.cookie("token", jwtToken, cookieOption);

    user.password = undefined;
    res.status(200).json({
      success: true,
      message: "Google login successful",
      user,
      token: jwtToken,
    });
  } catch (error) {
    console.error("Google Login Error:", error);
    res.status(400).json({ success: false, message: "Invalid Google token" });
  }
};


//=================SHOWING USER DETAILS====================//
export const userDetails = wrapAsyncMiddleware(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.status(200).json({
    success: true,
    message: "User details",
    data: user,
  });
});

//=================ADD PROFILE DETAILS===================//
export const addProfile = wrapAsyncMiddleware(async (req, res) => {
  const {
    name,
    country,
    mobileNumber,
    gender,
    teacherBio,
    teacherExperience,
    teacherSubjects,
  } = req.body;

  // 1️⃣ Get the current user first to check their role
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  // 2️⃣ Create an object with fields allowed to update
  const updateData = {
    name,
    country,
    mobileNumber,
    gender,
  };

  // 3️⃣ Only allow teacher fields if role === 'Teacher'
  if (user.role === "Teacher") {
    if (teacherBio) updateData.teacherBio = teacherBio;
    if (teacherExperience) updateData.teacherExperience = teacherExperience;
    if (teacherSubjects) updateData.teacherSubjects = teacherSubjects;
  } else {
    // If a non-teacher tries to send teacher fields, block it
    if (teacherBio || teacherExperience || teacherSubjects) {
      return res.status(403).json({
        success: false,
        message: "Only teachers can update teacher-specific fields",
      });
    }
  }

  // 4️⃣ Update user using findByIdAndUpdate
  const Details = await User.findByIdAndUpdate(req.user.id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!Details) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  // 5️⃣ Handle profile image upload (optional)
   if (req.file) {
    try {
      const result = await cloudinary.v2.uploader.upload(req.file.path, {
        folder: "lms/userProfile",
        width: 400,
        height: 400,
        gravity: "faces",
        crop: "fill",
        quality: "auto",
      });

      Details.avatar.public_id = result.public_id;
      Details.avatar.secure_url = result.secure_url;
      await Details.save();

      await fs.rm(req.file.path);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message || "File not uploaded! Please try Again",
      });
    }
  }

  return res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: Details,
  });
});

//====================LOGOUT USER====================//
export const Logout = wrapAsyncMiddleware((req, res) => {
  const cookieOption = {
    expires: new Date(0),
    httpOnly: true,
    sameSite: "strict",
    maxAge: 0,
  };
  res.cookie("token", null, cookieOption);
  res.status(200).json({
    success: true,
    message: "Logout Successfully",
  });
});

//======================DELETE USER======================//
export const DeleteUser = wrapAsyncMiddleware(async (req, res) => {
  const id = req.user.id;
  const { password } = req.body || {};

  if (!password) {
    return res.status(400).json({
      success: false,
      message: "Password is required",
    });
  }

  // Step 1: Find user and validate password
  const user = await User.findById(id).select("+password");
  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID or user does not exist",
    });
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return res.status(400).json({
      success: false,
      message: "Invalid password",
    });
  }

  // Step 2: Delete user
  await User.findByIdAndDelete(id);

  // Step 3: Cascade delete related data
  await Promise.all([
    Order.deleteMany({ userId: id }),
    Review.deleteMany({ userId: id }),
    Comment.deleteMany({ userId: id }),
    Doubt.deleteMany({ userId: id }),
  ]);

  // Step 4: Clear cookie
  const cookieOption = {
    expires: new Date(0),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  };
  res.cookie("token", null, cookieOption);

  res.status(200).json({
    success: true,
    message: "User and all related data deleted successfully",
  });
});

//=====================Email Verification===================//
export const verifyEmail = wrapAsyncMiddleware(async (req, res) => {
  const { token } = req.params || {};

  if (!token) {
    return res.status(400).json({ success: false, message: "Token is required" });
  }

  const emailVerificationToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken,
    emailVerificationExpiry: { $gt: Date.now() },
  });

  if (!user) {
    return res
      .status(400)
      .json({ success: false, message: "Token is invalid or expired" });
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpiry = undefined;
  await user.save({ validateBeforeSave: false });

  // optional welcome email
  SignupCompleteMessage(user.name, user.email);

  // Auto-login: return JWT so frontend can store it
  const jwtToken = user.jwtToken();
  res.cookie("token", jwtToken, cookieOption);

  user.password = undefined;

  return res.status(200).json({
    success: true,
    message: "Email verified successfully",
    user,
    token: jwtToken,
  });
});

export const resendVerificationEmail = wrapAsyncMiddleware(async (req, res) => {
  const { email } = req.body || {};

  if (!email) {
    return res.status(400).json({ success: false, message: "Email is required" });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(400).json({ success: false, message: "Email not registered" });
  }

  if (user.isEmailVerified !== false) {
    return res.status(200).json({ success: true, message: "Email already verified" });
  }

  const verificationToken = user.generateEmailVerificationToken();
  await user.save({ validateBeforeSave: false });

  const verifyUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;
  EmailVerificationMessage(user.name, user.email, verifyUrl);

  return res.status(200).json({
    success: true,
    message: "Verification email resent",
  });
});

//=====================Forgot Password===================//
export const forgotPassword = wrapAsyncMiddleware(async (req, res) => {
  const { email } = req.body || {};

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required",
    });
  }

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Email not registered",
    });
  }

  const resetToken = await user.generatePasswordResetToken();

  await user.save({ validateBeforeSave: false });

  const resetPasswordUrl = `${process.env.FRONTEND_URL}/reset-password-verification/${resetToken}`;

  ForgotPasswordMessage(user.name, email, resetPasswordUrl);

  const payload = {
    success: true,
    message: "Password reset link sent to your email.",
  };

  if (process.env.NODE_ENV !== "production") {
    payload.resetPasswordUrl = resetPasswordUrl;
  }

  return res.status(200).json(payload);
});

//=====================Reset Password===================//
export const resetPassword = wrapAsyncMiddleware(async (req, res) => {
  const { resetToken } = req.params || {};
  const { password } = req.body || {};

  if (!password) {
    return res.status(400).json({
      success: false,
      message: "Password is required for reset your password",
    });
  }

  const forgotPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");


  const user = await User.findOne({
    forgotPasswordToken,
    forgotPasswordExpiry: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Token is Invalid or expired Session Ended",
    });
  }

  user.password = password;

  user.forgotPasswordExpiry = undefined;
  user.forgotPasswordToken = undefined;

  await user.save();

  return res.status(201).json({
    success: true,
    message: "Password Changed Successfully",
    data: user,
  });
});

//=====================Change Password===================//
export const changePassword = wrapAsyncMiddleware(async (req, res, next) => {
  const { oldPassword, newPassword } = req.body;
  const { id } = req.user || {};

  if (!oldPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "Old password and new password is required",
    });
  }

  const user = await User.findById(id).select("+password");

  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Invalid user id or user does not exist",
    });
  }

  const isPasswordValid = await user.comparePassword(oldPassword);

  if (!isPasswordValid) {
    return res.status(400).json({
      success: false,
      message: "Invalid old password",
    });
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
    data: user,
  });
});

//================CHANGE EMAIL================//
export const changeEmail = wrapAsyncMiddleware(async (req, res) => {
  const { password, email } = req.body || {};

  // Fetch user from database
  const user = await User.findById(req.user.id).select("+password");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Please log in first",
    });
  }

  if (!password || !email) {
    return res.status(401).json({
      success: false,
      message: "Password and New Email Required",
    });
  }

  if (req.user.email === email) {
    return res.status(401).json({
      success: false,
      message: "Enter new Email",
    });
  }

  // Check if password is correct
  const isPasswordCorrect = await user.comparePassword(password);
  if (!isPasswordCorrect) {
    return res.status(400).json({
      success: false,
      message: "Password is wrong",
    });
  }

  // Update email
  user.email = email;
  await user.save();

  return res.status(200).json({
    success: true,
    message: "Email changed successfully",
    data: user,
  });
});

//================Create Official Account================//
export const officialAccount = wrapAsyncMiddleware(async (req, res) => {
  const { name, email, password, role } = req.body || {};

  if (!name || !email || !password || !role) {
    return res.status(500).json({
      success: false,
      message: "Fill these all` Details",
    });
  }

  //to check already restered or not
  const uniqeEmail = await User.findOne({ email });
  if (uniqeEmail) {
    return res.status(400).json({
      success: false,
      message: "This email is already registered",
    });
  }

  //to save in database
  const newOfficial = new User({ name, email, password, role });
  await newOfficial.save();

  SignupCompleteMessage(newOfficial.name, newOfficial.email);

  return res.status(201).json({
    success: true,
    message: "Now you are Succesfully registered",
  });
});

//================Count user with roles================//
export const getUserRoleCounts = async (req, res) => {
  const studentCount = await User.countDocuments({ role: "Student" });
  const teacherCount = await User.countDocuments({ role: "Teacher" });
  const adminCount = await User.countDocuments({ role: "Admin" });
  const orders = await Order.find({ status: "SUCCESS" });
  const courseCount = await Course.countDocuments();
  const PaidCourseCount = await Course.countDocuments({
    courseType: "Premium",
  });
  const FreeCourseCount = await Course.countDocuments({ courseType: "Free" });

  return res.status(201).json({
    success: true,
    data: {
      studentCount,
      teacherCount,
      adminCount,
      courseCount,
      PaidCourseCount,
      FreeCourseCount,
      ordersLength: orders.length,
    },
  });
};

//================Get user By email id================//
export const getUserByEmail = wrapAsyncMiddleware(async (req, res) => {
  const { email } = req.query;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required",
    });
  }

  // 1️⃣ Find user by email
  const user = await User.findOne({ email: new RegExp(`^${email}$`, "i") })

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  // 2️⃣ Find SUCCESS orders only, and select specific fields
  const orders = await Order.find({
    user: user._id,
    status: "SUCCESS",
  })
    .select("createdAt amount currency status")
    .populate("course", "courseName") 
    .lean(); 

  // 3️⃣ Extract course names only
  const courseNames = orders
    .map((order) => order.course?.courseName)
    .filter(Boolean);

  // 4️⃣ Response
  res.status(200).json({
    success: true,
    user,
    totalCoursesBought: courseNames.length,
    courseNames,
    orders, // optional, full order data (createdAt, amount, etc.)
  });
});

//================Get Teachers All Details================//
export const getTeacherDetails = wrapAsyncMiddleware(async (req,res)=>{
  const teacherCount = await User.find({ role: "Teacher" });

   return res.status(201).json({
    success: true,
    data: {
      teacherCount,
      Count : teacherCount.length
    },
  });
})