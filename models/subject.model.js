import { Schema, model, mongoose } from "mongoose";

const subjectSchema = new Schema(
  {
    name: { type: String, required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" }, // optional
  },
  { timestamps: true }
);

const Subject = model("Subject", subjectSchema);
export default Subject;
