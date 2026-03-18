import { Router } from 'express';
import {
  createUser,
  Login,
  userDetails,
  Logout,
  DeleteUser,
  forgotPassword,
  resetPassword,
  changePassword,
  addProfile,
  officialAccount,
  changeEmail,
  getUserRoleCounts,
  getUserByEmail,
  googleLogin,
  getTeacherDetails,
  verifyEmail,
  resendVerificationEmail,
} from '../controllers/user.controller.js';
import { isLoggedIn } from '../midleware/isLoggedIn.js';
import upload from "../utils/cloudinary.js"
import { authorizeRoles } from '../midleware/checkRole.js';


const router = Router();

//for signup
router.post('/signup', createUser);

// verify email
router.get("/verify-email/:token", verifyEmail);
router.post("/resend-verification", resendVerificationEmail);

//for Login
router.post("/login", Login)

//for Login and Signup with Google
router.post("/google", googleLogin);

//for showing user details
router.get("/details",isLoggedIn, userDetails)

//for add Something in user
router.put("/profile",isLoggedIn,upload.single("avatar"),addProfile)

//for logout
router.post("/logout",isLoggedIn, Logout)

//for Delete
router.delete("/deleteUser",isLoggedIn,DeleteUser)

//forgot Password
router.post("/reset",forgotPassword)

//reset Password token
router.post("/reset/:resetToken",resetPassword)

//change password
router.post("/change-password",isLoggedIn, changePassword)

//change Email
router.post("/change-email",isLoggedIn,changeEmail)

//for teacher and admin account creation
router.post("/create-account-official",isLoggedIn,authorizeRoles(),officialAccount)

//for student teacher admin count
router.get("/getuser",isLoggedIn,authorizeRoles(),getUserRoleCounts)

//for find user with email
router.get("/getUserByEmail", isLoggedIn, authorizeRoles(), getUserByEmail);

//for find teacher Details
router.get("/getTeacher",isLoggedIn,getTeacherDetails)

export default router;
