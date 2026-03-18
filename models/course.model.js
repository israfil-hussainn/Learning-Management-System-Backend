import { Schema, model, mongoose } from "mongoose";

const courseSchema = new Schema(
  {
    courseName: { type: String, required: [true, "Enter Course name"] },
    avatar: {
      public_id: { type: String },
      secure_url: { type: String },
    },
    coursePrice: { type: Number },
    courseType: {
      type: String,
      enum: ["Premium", "Free"],
      default: "Premium",
      required: true,
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    courseValidity: { type: Date, required: [true, "Enter course Validity"] },
    subjects: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
    ],
    instructors: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    // Course information (admin-managed)
    description: { type: String, default: "" },
    learningOutcomes: [{ type: String, trim: true }],
    courseIncludes: [{ type: String, trim: true }],
    createdBy: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      name: { type: String },
      email: { type: String },
    },
  },
  { timestamps: true }
);

courseSchema.pre("save", function (next) {
  if (this.courseType === "Free") {
    this.coursePrice = 0;
  }
  next();
});

const Course = model("Course", courseSchema);
export default Course;
