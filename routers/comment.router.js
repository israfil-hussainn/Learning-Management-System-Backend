import { Router } from "express";
import { isLoggedIn } from "../midleware/isLoggedIn.js";
import { addComment, deleteComment, getAllComment, updateComment } from "../controllers/comment.controller.js";
const router = Router();

//for add comment
router.post("/:courseId/:subjectId/:lectureId/add-comment",isLoggedIn,addComment)

//for update comment
router.put("/:courseId/:subjectId/:lectureId/:commentId/update-comment",isLoggedIn,updateComment)

//for delete coment
router.delete("/:courseId/:subjectId/:lectureId/:commentId/delete-comment",isLoggedIn,deleteComment)

//for get all review
router.get("/:courseId/:subjectId/:lectureId/get-all-comment",isLoggedIn,getAllComment)

export default router
