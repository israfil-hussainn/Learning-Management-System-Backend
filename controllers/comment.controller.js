import wrapAsyncMiddleware from "../midleware/wrapAsync.middleware.js";
import Comment from "../models/comment.model.js";

//==========ADD COMMENT==========//
export const addComment = wrapAsyncMiddleware(async (req, res) => {
  const { courseId, subjectId, lectureId } = req.params;
  const { comment } = req.body;
  const userId = req.user.id;

  // Validate required fields
  if (!courseId || !subjectId || !lectureId) {
    return res.status(400).json({
      success: false,
      message: "CourseId, SubjectId, and LectureId are required",
    });
  }

  if (!comment) {
    return res.status(400).json({
      success: false,
      message: "Comment cannot be empty",
    });
  }

  const newComment = await Comment.create({
    comment,
    userId,
    courseId,
    subjectId,
    lectureId,
  });

  res.status(201).json({
    success: true,
    message: "Comment added successfully",
    comment: newComment,
  });
});

//==========UPDATE COMMENT==========//
export const updateComment = wrapAsyncMiddleware(async (req, res) => {
  const { courseId, subjectId, lectureId, commentId } = req.params;
  const { comment } = req.body;
  const userId = req.user.id;

  // Validate required fields
  if (!courseId || !subjectId || !lectureId || !commentId) {
    return res.status(400).json({
      success: false,
      message: "CourseId, SubjectId, LectureId, and CommentId are required",
    });
  }

  if (!comment) {
    return res.status(400).json({
      success: false,
      message: "Comment cannot be empty",
    });
  }

  // Find the comment
  const existingComment = await Comment.findById(commentId);
  if (!existingComment) {
    return res.status(404).json({
      success: false,
      message: "Comment not found",
    });
  }

  // Check ownership
  if (existingComment.userId.toString() !== userId) {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to edit this comment",
    });
  }

  // Update and save
  existingComment.comment = comment;
  await existingComment.save();

  res.status(200).json({
    success: true,
    message: "Comment updated successfully",
    comment: existingComment,
  });
});

//==========DELETE COMMENT==========//
export const deleteComment = wrapAsyncMiddleware(async (req, res) => {
  const { courseId, subjectId, lectureId, commentId } = req.params;
  const userId = req.user.id;

  // Validate required fields
  if (!courseId || !subjectId || !lectureId || !commentId) {
    return res.status(400).json({
      success: false,
      message: "CourseId, SubjectId, LectureId, and CommentId are required",
    });
  }

  // Find the comment
  const existingComment = await Comment.findById(commentId);
  if (!existingComment) {
    return res.status(404).json({
      success: false,
      message: "Comment not found",
    });
  }

  // Check ownership
  if (existingComment.userId.toString() !== userId && req.user.role !== "Admin") {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to delete this comment",
    });
  }

  // Delete the comment
  await existingComment.deleteOne();

  res.status(200).json({
    success: true,
    message: "Comment deleted successfully",
  });
});

//==========GET ALL COMMENT==========//
export const getAllComment = wrapAsyncMiddleware(async (req, res) => {
  const { courseId, subjectId, lectureId } = req.params;

  // Validate required fields
  if (!courseId || !subjectId || !lectureId) {
    return res.status(400).json({
      success: false,
      message: "CourseId, SubjectId, and LectureId are required",
    });
  }

  // Fetch comments and include user info (name + email)
  const comments = await Comment.find({ courseId, subjectId, lectureId })
    .populate("userId", "name email") // only show user name and email
    .sort({ createdAt: -1 }); // newest first

  res.status(200).json({
    success: true,
    message: "Comments fetched successfully",
    total: comments.length,
    comments, 
  });
});

