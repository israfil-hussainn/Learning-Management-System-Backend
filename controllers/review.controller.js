import wrapAsyncMiddleware from "../midleware/wrapAsync.middleware.js";
import Review from "../models/review.model.js";
import Course from "../models/course.model.js";

//==========ADD REVIEW==========//
export const createReview = wrapAsyncMiddleware(async (req, res) => {
  const { review, stars } = req.body;
  const userId = req.user.id;
  const { courseId } = req.params;

  // 🔸 Step 1: Check required fields
  if (!review || !stars) {
    return res.status(400).json({
      success: false,
      message: "Both message and star rating are required",
    });
  }

  // 🔸 Step 2: Validate star range
  if (stars !== undefined && (stars < 1 || stars > 5)) {
    return res.status(400).json({
      success: false,
      message: "Stars must be a number between 1 and 5",
    });
  }

    if (!review || review.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "Review message is required",
    });
  }
  // 🔸 Step 3: Ensure course exists
  const course = await Course.findById(courseId);
  if (!course) {
    return res.status(404).json({
      success: false,
      message: "Course not found",
    });
  }

  // 🔸 Step 5: Create review
  const newReview = await Review.create({ review, stars, userId, courseId });

  res.status(201).json({
    success: true,
    message: "Review added successfully",
    data: newReview,
  });
});

//==========DELETE REVIEW==========//
export const deleteReview = wrapAsyncMiddleware(async (req, res) => {
  const userId = req.user.id;
  const { courseId, reviewId } = req.params;


  // Ensure course exists
  const course = await Course.findById(courseId);
  if (!course) {
    return res.status(404).json({
      success: false,
      message: "Course not found",
    });
  }

  // Find review and ensure user owns it
  const review = await Review.findById(reviewId);
  if (!review) {
    return res.status(404).json({
      success: false,
      message: "Review not found",
    });
  }

  if (review.userId.toString() !== userId && req.user.role !== "Admin") {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to delete this review",
    });
  }

  await review.deleteOne()

  res.status(200).json({
    success: true,
    message: "Review deleted successfully",
  });
});

//==========SHOW ALL REVIEW==========//
export const getAllReviews = wrapAsyncMiddleware(async (req, res) => {
  const { courseId } = req.params;

  // Ensure course exists
  const course = await Course.findById(courseId);
  if (!course) {
    return res.status(404).json({
      success: false,
      message: "Course not found",
    });
  }

  // Get all reviews for this course and populate user info
  const reviews = await Review.find({ courseId })
    .populate("userId", "name email") // select only name and email
    .sort({ createdAt: -1 }); // newest first

  res.status(200).json({
    success: true,
    message: "Reviews retrieved successfully",
    data: reviews,
  });
});
