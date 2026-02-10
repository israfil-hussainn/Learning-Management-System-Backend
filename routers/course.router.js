import { Router } from "express";
import {
  addLectures,
  AddSubject,
  createCourse,
  deleteCourse,
  deleteLecture,
  DeleteSubject,
  getCourseWithSubjectsAndLectures,
  updateCourse,
  updateLectures,
  UpdateSubject,
  UserCourse,
  viewCourse,
  ViewSingleCourse,
} from "../controllers/course.controller.js";
import { isLoggedIn } from "../midleware/isLoggedIn.js";
import upload from "../utils/cloudinary.js";
import { authorizeRoles } from "../midleware/checkRole.js";

const router = Router();

//Get all course route
router.get("/viewCourse", isLoggedIn, viewCourse);

//Get single course route
router.post("/viewCourse/:courseId", isLoggedIn, ViewSingleCourse);

//Create a course
router.post(
  "/createCourse",
  isLoggedIn,
  authorizeRoles(),
  upload.single("avatar"),
  createCourse
);

//Update a course
router.put(
  "/updateCourse/:courseId",
  isLoggedIn,
  authorizeRoles(),
  upload.single("avatar"),
  updateCourse
);

//Delete a Course
router.delete(
  "/deleteCourse/:courseId",
  isLoggedIn,
  authorizeRoles(),
  deleteCourse
);

//for add subject
router.post(
  "/viewCourse/:courseId/add-subject",
  isLoggedIn,
  authorizeRoles(),
  AddSubject
);


//for update subject
router.put(
  "/viewCourse/:courseId/:subjectId/update-subject",
  isLoggedIn,
  authorizeRoles(),
  UpdateSubject
);

//for delete subject
router.delete(
  "/viewCourse/:courseId/:subjectId/delete-subject",
  isLoggedIn,
  authorizeRoles(),
  DeleteSubject
);

//for add lecture
router.post(
  "/viewCourse/:courseId/:subjectId/add-lecture",
  isLoggedIn,
  authorizeRoles(),
  upload.fields([
    { name: "lecture", maxCount: 1 },
    { name: "classNote", maxCount: 1 },
    { name: "homeWork", maxCount: 1 },
  ]),
  addLectures
);

//for Update lecture
router.put(
  "/viewCourse/:courseId/:subjectId/:lectureId/update-lecture",
  isLoggedIn,
  authorizeRoles(),
  upload.fields([
    { name: "lecture", maxCount: 1 },
    { name: "classNote", maxCount: 1 },
    { name: "homeWork", maxCount: 1 },
  ]),
  updateLectures
);

//for Delete lecture
router.delete(
  "/viewCourse/:courseId/:subjectId/:lectureId/delete-lecture",
  isLoggedIn,
  authorizeRoles(),
  deleteLecture
);

//fo get All the details of course and subjects and lectures
router.post("/:courseId", isLoggedIn, getCourseWithSubjectsAndLectures);

//Find Users Course
router.get("/userCourse", isLoggedIn, UserCourse);



export default router;
