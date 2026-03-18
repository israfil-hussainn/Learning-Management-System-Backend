import { Schema, model } from "mongoose";
import bcrypt from "bcrypt";
import JWT from "jsonwebtoken";
import crypto from "crypto";

const userSchema = new Schema(
  {
    name: {
      type: String,
      minLength: 3,
      maxLength: 30,
      required: true,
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
      select: false,
      minLength: 8,
    },
    googleId: {
      type: String, 
    },
    avatar: {
      public_id: String,
      secure_url: String,
    },
    role: {
      type: String,
      enum: ["Student", "Teacher", "Admin"],
      default: "Student",
    },
    gender: String,
    country: String,
    mobileNumber: String,
    forgotPasswordToken: String,
    forgotPasswordExpiry: Date,

    // Email verification (for students/regular signup)
    isEmailVerified: {
      type: Boolean,
      default: true, // keep existing users working; new signups set this to false
    },
    emailVerificationToken: String,
    emailVerificationExpiry: Date,
    //For Teachers 
    teacherExperience: { type: Number },
    teacherBio: { type: String},
    teacherSubjects: {type: String},
  },
  { timestamps: true }
);

//
// Hash password before saving 
//
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

//
//  Compare passwords
//
userSchema.methods.comparePassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

//
//  Generate JWT token
//
userSchema.methods.jwtToken = function () {
  return JWT.sign(
    {
      id: this._id,
      email: this.email,
      name: this.name,
      role: this.role,
    },
    process.env.SECRET,
    { expiresIn: "48h" }
  );
};

//
//  Generate reset password token
//
userSchema.methods.generatePasswordResetToken = function () {
  const resetToken = crypto.randomBytes(20).toString("hex");

  this.forgotPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  this.forgotPasswordExpiry = Date.now() + 15 * 60 * 1000;

  return resetToken;
};

userSchema.methods.generateEmailVerificationToken = function () {
  const token = crypto.randomBytes(20).toString("hex");

  this.emailVerificationToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  this.emailVerificationExpiry = Date.now() + 30 * 60 * 1000;

  return token;
};

const User = model("User", userSchema);
export default User;
