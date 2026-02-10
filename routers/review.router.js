import { Router } from "express";
import { isLoggedIn } from "../midleware/isLoggedIn.js";
import { createReview, deleteReview, getAllReviews } from "../controllers/review.controller.js";
const router = Router();

//for add review
router.post("/:courseId/add-review",isLoggedIn,createReview)

//for delete review
router.delete("/:courseId/:reviewId/delete-review",isLoggedIn,deleteReview)

//for get all review
router.get("/:courseId/get-all-review",getAllReviews)

export default router
