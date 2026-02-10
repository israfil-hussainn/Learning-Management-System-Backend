import { Schema, model, mongoose } from "mongoose";

const lectureSchema = new Schema(
  {
    subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
    lectures: [
      {
        title: { type: String, required: true },
        video: { public_id: String, secure_url: String },
        classNote: { public_id: String, secure_url: String },
        homeWork: { public_id: String, secure_url: String },
        uploadedBy: {
          id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
          name: String,
          email: String,
        },
      },
    ],
  },
  { timestamps: true }
);

const Lecture = model("Lecture", lectureSchema);
export default Lecture;
