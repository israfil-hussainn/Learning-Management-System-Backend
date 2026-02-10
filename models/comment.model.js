import { Schema, model, mongoose } from "mongoose";

const commentSchema = new Schema(
  {
    comment: { 
      type: String, 
      required: true,
      maxlength:250,
    },

    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },

    courseId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Course" 
    },

    subjectId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Subject" 
    },

    lectureId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Lecture" 
    },
  },
  { timestamps: true }
);

const Comment = model("Comment", commentSchema);

export default Comment;
