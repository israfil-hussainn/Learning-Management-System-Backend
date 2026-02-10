import { Schema, model, mongoose } from "mongoose";

const reviewSchema = new Schema(
  {
    review: { 
      type: String, 
      required: true,
    },

    stars: {
      type: Number,
      required: true,
      min: [1, "Minimum rating is 1 star"],
      max: [5, "Maximum rating is 5 stars"],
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
  },
  { timestamps: true }
);

const Review = model("Review", reviewSchema);

export default Review;
