import Course from "../models/course.model.js";
import wrapAsyncMiddleware from "../midleware/wrapAsync.middleware.js";
import cloudinary from "cloudinary";
import fs from "fs/promises";
import Order from "../models/payment.model.js";
import Subject from "../models/subject.model.js";
import Lecture from "../models/lecture.model.js";
import Comment from "../models/comment.model.js"
import Review from "../models/review.model.js"
import mongoose from "mongoose";

const normalizeStringArray = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value
      .flat()
      .map((v) => String(v).trim())
      .filter(Boolean);
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    // JSON array string
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed)
          ? parsed.map((v) => String(v).trim()).filter(Boolean)
          : [];
      } catch {
        // fallback for loose arrays
        const inner = trimmed.slice(1, -1).trim();
        if (!inner) return [];
        return inner
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .map((s) => s.replace(/^['"]|['"]$/g, ""))
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    // newline-separated or comma-separated
    return trimmed
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  return [];
};

const normalizeIdArray = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) return value.flat().map(String);

  if (typeof value === "string") {
    const trimmed = value.trim();

    // JSON array string (supports normal JSON and loose formats)
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed.map(String) : [];
      } catch {
        // fallback for non-JSON arrays like: ['id1','id2']
        const inner = trimmed.slice(1, -1).trim();
        if (!inner) return [];
        return inner
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .map((s) => s.replace(/^['"]|['"]$/g, ""))
          .filter(Boolean);
      }
    }

    // comma-separated
    return trimmed
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  return [];
};

//==================VIEW COURSE===================//
export const viewCourse = wrapAsyncMiddleware(async (req, res) => {
  const {
    q,
    type,
    minPrice,
    maxPrice,
    page = 1,
    limit = 12,
    sort = "-createdAt",
  } = req.query || {};

  const escapeRegex = (value) =>
    String(value).replace(/[.*+?^${}()|[\]\\]/g, (match) => "\\" + match);


  const filter = {};

  const query = String(q || "").trim();
  if (query) {
    const regex = new RegExp(escapeRegex(query), "i");
    filter.$or = [{ courseName: regex }, { description: regex }];
  }

  const normalizedType = String(type || "").trim();
  if (normalizedType === "Free" || normalizedType === "Premium") {
    filter.courseType = normalizedType;
  }

  const minString = String(minPrice ?? "").trim();
  const maxString = String(maxPrice ?? "").trim();
  const min = minString === "" ? Number.NaN : Number(minString);
  const max = maxString === "" ? Number.NaN : Number(maxString);

  if (!Number.isNaN(min) || !Number.isNaN(max)) {
    filter.coursePrice = {};
    if (!Number.isNaN(min)) filter.coursePrice.$gte = min;
    if (!Number.isNaN(max)) filter.coursePrice.$lte = max;
  }

  const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
  const limitNumber = Math.min(Math.max(parseInt(limit, 10) || 12, 1), 50);

  const allowedSortFields = new Set(["createdAt", "coursePrice", "courseName"]);
  const sortRaw = String(sort || "-createdAt").trim();
  const sortDir = sortRaw.startsWith("-") ? -1 : 1;
  const sortField =
    (sortRaw.startsWith("-") ? sortRaw.slice(1) : sortRaw) || "createdAt";
  const sortSpec = allowedSortFields.has(sortField)
    ? { [sortField]: sortDir }
    : { createdAt: -1 };

  const total = await Course.countDocuments(filter);
  const totalPages = total === 0 ? 0 : Math.ceil(total / limitNumber);

  const courses = await Course.find(filter)
    .sort(sortSpec)
    .skip((pageNumber - 1) * limitNumber)
    .limit(limitNumber);

  return res.status(200).json({
    success: true,
    message: courses.length ? "Course listed Successfully" : "No courses found",
    courses,
    meta: {
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages,
      q: query || undefined,
      type: normalizedType || undefined,
      minPrice: Number.isNaN(min) ? undefined : min,
      maxPrice: Number.isNaN(max) ? undefined : max,
      sort: sortRaw || undefined,
    },
  });
});

//===============VIEW SINGLE COURSE===============//
export const ViewSingleCourse = wrapAsyncMiddleware(async (req, res) => {
  const { courseId } = req.params;

  // Populate subjects array
  const listSingleCourse = await Course.findById(courseId)
    .populate("subjects", "name")
    .populate("instructors", "name email avatar teacherExperience teacherSubjects teacherBio role");

  if (!listSingleCourse) {
    return res.status(404).json({
      success: false,
      message: "Course not Found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Course List Successfully",
    course: listSingleCourse,
  });
});

//==================ADD COURSES=================//
export const createCourse = wrapAsyncMiddleware(async (req, res) => {
  const {
    courseName,
    coursePrice,
    courseValidity,
    courseType,
    startDate,
    endDate,
    description,
  } = req.body || {};

  const learningOutcomesRaw =
    req.body?.learningOutcomes ?? req.body?.["learningOutcomes[]"];
  const courseIncludesRaw =
    req.body?.courseIncludes ?? req.body?.["courseIncludes[]"];

  const instructorIdsRaw =
    req.body?.instructorIds ??
    req.body?.instructors ??
    req.body?.["instructorIds[]"] ??
    req.body?.["instructors[]"];

  if (!courseName || !courseValidity || !startDate || !endDate) {
    return res.status(400).json({
      success: false,
      message: "Enter all required details to create course",
    });
  }

  if (coursePrice && coursePrice < 0) {
  return res.status(400).json({ success: false, message: "Price cannot be negative" });
}

  if (courseType !== "Free" && !coursePrice) {
    return res.status(400).json({
      success: false,
      message: "Enter course price or mark it as Free",
    });
  }

  const instructors = normalizeIdArray(instructorIdsRaw).filter((id) =>
    mongoose.Types.ObjectId.isValid(id)
  );

  if (instructors.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Please select at least one teacher for this course",
    });
  }

  const newCourse = new Course({
    courseName,
    coursePrice: courseType === "Free" ? 0 : coursePrice,
    courseValidity,
    courseType,
    startDate,
    endDate,
    instructors,
    description: String(description || "").trim(),
    learningOutcomes: normalizeStringArray(learningOutcomesRaw),
    courseIncludes: normalizeStringArray(courseIncludesRaw),
    avatar: {
      public_id: "default_id",
      secure_url:
        "https://www.hedra.com/assets/images/hero/hero-1.webp",
    },
    createdBy: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
    },
  });

  if (req.file) {

    try {
      const result = await cloudinary.v2.uploader.upload(req.file.path, {
        folder: "lms/courseThumbnail",
        width: 1280,
        height: 720,
        gravity: "faces",
        crop: "fill",
        quality: "auto",
      });

      newCourse.avatar.public_id = result.public_id;
      newCourse.avatar.secure_url = result.secure_url;

      await fs.rm(req.file.path);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message || "Thumbnail not uploaded",
      });
    }
  }

  await newCourse.save();

  res.status(201).json({
    success: true,
    message: "Course created successfully",
    data: newCourse,
  });
});

//=================UPDATE COURSE===================//
export const updateCourse = wrapAsyncMiddleware(async (req, res) => {
  const { courseId } = req.params;
  const {
    courseName,
    coursePrice,
    courseValidity,
    startDate,
    endDate,
    courseType,
    description,
  } = req.body || {};

  const learningOutcomesRaw =
    req.body?.learningOutcomes ?? req.body?.["learningOutcomes[]"];
  const courseIncludesRaw =
    req.body?.courseIncludes ?? req.body?.["courseIncludes[]"];

  const instructorIdsRaw =
    req.body?.instructorIds ??
    req.body?.instructors ??
    req.body?.["instructorIds[]"] ??
    req.body?.["instructors[]"];

  let course = await Course.findById(courseId);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: "Course not found",
    });
  }

  // Update fields if provided
  if (courseName) course.courseName = courseName;
  if (coursePrice) course.coursePrice = coursePrice;
  if (courseValidity) course.courseValidity = courseValidity;
  if (startDate) course.startDate = startDate;
  if (endDate) course.endDate = endDate;
  if (courseType) course.courseType = courseType;
  if (description !== undefined) {
    course.description = String(description || "").trim();
  }

  if (learningOutcomesRaw !== undefined) {
    course.learningOutcomes = normalizeStringArray(learningOutcomesRaw);
  }

  if (courseIncludesRaw !== undefined) {
    course.courseIncludes = normalizeStringArray(courseIncludesRaw);
  }

  if (instructorIdsRaw !== undefined) {
    const instructors = normalizeIdArray(instructorIdsRaw).filter((id) =>
      mongoose.Types.ObjectId.isValid(id)
    );

    if (instructors.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one teacher for this course",
      });
    }

    course.instructors = instructors;
  }

  // If new image uploaded
  if (req.file) {
    if (course.avatar?.public_id) {
  await cloudinary.v2.uploader.destroy(course.avatar.public_id);
}
    try {
      const result = await cloudinary.v2.uploader.upload(req.file.path, {
        folder: "lms/courseThumbnail",
        width: 1280,
        height: 720,
        gravity: "faces",
        crop: "fill",
        quality: "auto",
      });

      if (result) {
        // Optional: Purana image delete bhi kar sakte ho yaha
        course.avatar.public_id = result.public_id;
        course.avatar.secure_url = result.secure_url;
        await fs.rm(req.file.path); // remove local temp file
      }
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  await course.save();

  res.status(200).json({
    success: true,
    message: "Course updated successfully",
    data: course,
  });
});

//=================DELETE COURSE================//
export const deleteCourse = wrapAsyncMiddleware(async (req, res) => {
  const { courseId } = req.params;

  if (!courseId) {
    return res.status(400).json({
      success: false,
      message: "courseId is required",
    });
  }

  // Step 1: Find the course
  const course = await Course.findById(courseId);
  if (!course) {
    return res.status(404).json({
      success: false,
      message: "Course not found",
    });
  }

  // Step 2: Find all subjects of this course
  const subjects = await Subject.find({ course: courseId });

  // Step 3: Find all lectures under these subjects
  const subjectIds = subjects.map((sub) => sub._id);
  const lectures = await Lecture.find({ subject: { $in: subjectIds } });
  const lectureIds = lectures.map((lec) => lec._id);

  // Step 4: Delete related data in parallel
  await Promise.all([
    Comment.deleteMany({ courseId }), // delete comments of this course
    Review.deleteMany({ courseId }),  // delete reviews
    Order.deleteMany({ courseId }),   // delete orders
    Lecture.deleteMany({ subject: { $in: subjectIds } }), // delete lectures
    Subject.deleteMany({ course: courseId }),             // delete subjects
    Course.findByIdAndDelete(courseId),                  // delete course itself
  ]);

  res.status(200).json({
    success: true,
    message: "Course and all related data deleted successfully",
  });
});

//=================ADD SUBJECT=================//
export const AddSubject = wrapAsyncMiddleware(async (req, res) => {
  const courseId = req.params.courseId;
  const { name } = req.body;

  if (!name || !courseId) {
    return res.status(400).json({
      success: false,
      message: "Subject name and courseId are required",
    });
  }

  // Check same course Doesnt Exists
  const exists = await Subject.findOne({ name, course: courseId });
  if (exists) {
    return res.status(400).json({
      success: false,
      message: "Subject with this name already exists in this course",
    });
  }

  // Create Subject
  const newSubject = await Subject.create({
    name,
    course: courseId,
  });

  // Push Subject to Course
  await Course.findByIdAndUpdate(courseId, {
    $push: { subjects: newSubject._id },
  });

  res.status(201).json({
    success: true,
    message: "Subject added successfully",
    data: newSubject,
  });
});

//=================UPDATE SUBJECT=================//
export const UpdateSubject = wrapAsyncMiddleware(async (req, res) => {
  const { courseId, subjectId } = req.params;
  const { name } = req.body;

  // Validate input
  if (!courseId || !subjectId) {
    return res.status(400).json({
      success: false,
      message: "courseId and subjectId are required",
    });
  }

  // Check if subject exists
  const subject = await Subject.findById(subjectId);
  if (!subject) {
    return res.status(404).json({
      success: false,
      message: "Subject not found",
    });
  }

  // Ensure the subject belongs to the correct course
  if (subject.course.toString() !== courseId) {
    return res.status(400).json({
      success: false,
      message: "This subject does not belong to the specified course",
    });
  }

  // Check for duplicate name (only if name is changing)
  if (name && name !== subject.name) {
    const duplicate = await Subject.findOne({ name, course: courseId });
    if (duplicate) {
      return res.status(400).json({
        success: false,
        message: "Subject with this name already exists in this course",
      });
    }
  }

  // Perform update
  const updatedSubject = await Subject.findByIdAndUpdate(
    subjectId,
    { name },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: "Subject updated successfully",
    data: updatedSubject,
  });
});

//================DELETE SUBJECT=================//
export const DeleteSubject = wrapAsyncMiddleware(async (req, res) => {
  const { courseId, subjectId } = req.params;

  // Validate input
  if (!courseId || !subjectId) {
    return res.status(400).json({
      success: false,
      message: "courseId and subjectId are required",
    });
  }

  // Check if subject exists
  const subject = await Subject.findById(subjectId);
  if (!subject) {
    return res.status(404).json({
      success: false,
      message: "Subject not found",
    });
  }

  // Ensure the subject belongs to the correct course
  if (subject.course.toString() !== courseId) {
    return res.status(400).json({
      success: false,
      message: "This subject does not belong to the specified course",
    });
  }

  // Perform update
  const deleteSubject = await Subject.findByIdAndDelete(
    subjectId,
  );

  res.status(200).json({
    success: true,
    message: "Subject Deleted successfully",
    data: deleteSubject,
  });
});

//============ADD LECTURE IN COURSE SUBJECT============//
export const addLectures = wrapAsyncMiddleware(async (req, res) => {
  const {courseId, subjectId } = req.params;
  const { title } = req.body;

  if (!title || !req.files?.lecture) {
    return res.status(400).json({
      success: false,
      message: "Title and lecture video are required",
    });
  }

  const course = await Course.findById(courseId);
  if (!course) {
    return res.status(404).json({ success: false, message: "Course not found" });
  }

  const subject = await Subject.findById(subjectId);
  if (!subject) {
    return res.status(404).json({ success: false, message: "Subject not found" });
  }

  const newLectureItem = { title };

  // 📽️ Upload lecture video
  const lectureFile = req.files.lecture[0];
  const lectureResult = await cloudinary.v2.uploader.upload(
    lectureFile.path,
    { folder: "lms/lectureVideo", resource_type: "video" }
  );
  newLectureItem.video = { public_id: lectureResult.public_id, secure_url: lectureResult.secure_url };
  await fs.rm(lectureFile.path);


// 📘 Upload class notes (PDF)
  if (req.files.classNote && req.files.classNote.length > 0) {
  const classNotes = req.files.classNote[0];
  const lectureNotes = await cloudinary.v2.uploader.upload(classNotes.path, {
    folder: "lms/classNote",
    resource_type: "raw",
  });
  newLectureItem.classNote = {
    public_id: lectureNotes.public_id,
    secure_url: lectureNotes.secure_url,
  };
  await fs.rm(classNotes.path);
}


// 🏠 Upload homework (PDF)
if (req.files.homeWork && req.files.homeWork.length > 0) {
  const homeWorks = req.files.homeWork[0];
  const lectureHomework = await cloudinary.v2.uploader.upload(homeWorks.path, {
    folder: "lms/homeWork",
    resource_type: "raw",
  });
  newLectureItem.homeWork = {
    public_id: lectureHomework.public_id,
    secure_url: lectureHomework.secure_url,
  };
  await fs.rm(homeWorks.path);
}

  // UploadedBy
  newLectureItem.uploadedBy = {
    id: req.user.id,
    name: req.user.name,
    email: req.user.email,
  };

  // Create or update lecture document
  const lectureDoc = await Lecture.findOneAndUpdate(
    { subject: subjectId },
    { $push: { lectures: newLectureItem } },
    { new: true, upsert: true }
  );

  res.status(201).json({
    success: true,
    message: "Lecture added successfully",
    data: newLectureItem,
  });
});


//============UPDATE LECTURE IN COURSE SUBJECT============//
export const updateLectures = wrapAsyncMiddleware(async (req, res) => {
  const { subjectId, lectureId } = req.params;
  const { title } = req.body;

  if (!mongoose.Types.ObjectId.isValid(subjectId) || !mongoose.Types.ObjectId.isValid(lectureId)) {
    return res.status(400).json({ success: false, message: "Invalid subjectId or lectureId" });
  }

  const lectureDoc = await Lecture.findOne({ subject: subjectId });
  if (!lectureDoc) {
    return res.status(404).json({ success: false, message: "Lecture document not found" });
  }

  // Find the lecture to update
  const lectureIndex = lectureDoc.lectures.findIndex(l => l._id.toString() === lectureId);
  if (lectureIndex === -1) {
    return res.status(404).json({ success: false, message: "Lecture not found" });
  }

  const oldLecture = lectureDoc.lectures[lectureIndex];

  // Start with old lecture
  const updatedLecture = { ...oldLecture.toObject() };

  // Update title if provided
  if (title) updatedLecture.title = title;

  // Upload new lecture video if provided
  if (req.files?.lecture) {
    const lectureFile = req.files.lecture[0];
    const lectureResult = await cloudinary.v2.uploader.upload(
      lectureFile.path,
      { folder: "lms/lectureVideo", resource_type: "video" }
    );
    updatedLecture.video = { public_id: lectureResult.public_id, secure_url: lectureResult.secure_url };
    await fs.rm(lectureFile.path);

    // Delete old video
    if (oldLecture.video?.public_id) {
      await cloudinary.v2.uploader.destroy(oldLecture.video.public_id, { resource_type: "video" });
    }
  }

  // Optional uploads: classNote, homeWork
  const optionalFiles = ["classNote", "homeWork"];
  for (const fileType of optionalFiles) {
    if (req.files?.[fileType]) {
      const result = await cloudinary.v2.uploader.upload(
        req.files[fileType][0].path,
        { folder: `lms/${fileType}` }
      );
      updatedLecture[fileType] = { public_id: result.public_id, secure_url: result.secure_url };
      await fs.rm(req.files[fileType][0].path);

      // Delete old file
      if (oldLecture[fileType]?.public_id) {
        await cloudinary.v2.uploader.destroy(oldLecture[fileType].public_id);
      }
    }
  }

  // UploadedBy
  updatedLecture.uploadedBy = {
    id: req.user.id,
    name: req.user.name,
    email: req.user.email,
  };

  // Replace the old lecture
  lectureDoc.lectures[lectureIndex] = updatedLecture;
  await lectureDoc.save();

  res.status(200).json({
    success: true,
    message: "Lecture updated successfully",
    data: updatedLecture,
  });
});

//============DELETE LECTURE IN COURSE SUBJECT============//
export const deleteLecture = wrapAsyncMiddleware(async (req, res) => {
  const { subjectId, lectureId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(subjectId) || !mongoose.Types.ObjectId.isValid(lectureId)) {
    return res.status(400).json({ success: false, message: "Invalid subjectId or lectureId" });
  }

  // Find the lecture document for the subject
  const lectureDoc = await Lecture.findOne({ subject: subjectId });
  if (!lectureDoc) {
    return res.status(404).json({ success: false, message: "Lecture document not found" });
  }

  // Find the lecture to delete
  const lectureIndex = lectureDoc.lectures.findIndex(l => l._id.toString() === lectureId);
  if (lectureIndex === -1) {
    return res.status(404).json({ success: false, message: "Lecture not found" });
  }

  const lectureToDelete = lectureDoc.lectures[lectureIndex];

  // Delete associated files from Cloudinary
  if (lectureToDelete.video?.public_id) {
    await cloudinary.v2.uploader.destroy(lectureToDelete.video.public_id, { resource_type: "video" });
  }
  if (lectureToDelete.classNote?.public_id) {
    await cloudinary.v2.uploader.destroy(lectureToDelete.classNote.public_id);
  }
  if (lectureToDelete.homeWork?.public_id) {
    await cloudinary.v2.uploader.destroy(lectureToDelete.homeWork.public_id);
  }

  // Remove the lecture from the lectures array
  lectureDoc.lectures.splice(lectureIndex, 1);
  await lectureDoc.save();

  res.status(200).json({
    success: true,
    message: "Lecture deleted successfully",
  });
});

 //================FIND LECTURE================//
export const getCourseWithSubjectsAndLectures = wrapAsyncMiddleware(async (req, res) => {
  const { courseId } = req.params;

  // Step 0: Get course title
  const course = await Course.findById(courseId).select("courseName");
  if (!course) {
    return res.status(404).json({
      success: false,
      message: "Course not found",
    });
  }
  //Find subjects of this course
  const subjects = await Subject.find({ course: courseId });

  //For Single subject, find its lectures
  const subjectsWithLectures = await Promise.all(
    subjects.map(async (subject) => {
      const lectures = await Lecture.find({ subject: subject._id });
      return { ...subject.toObject(), lectures };
    })
  );

  //Collect all lectures
  const allLectures = subjectsWithLectures.flatMap(subject => subject.lectures);

  res.status(200).json({
    success: true,
    courseId,
    courseName: course.courseName,
    subjects: subjectsWithLectures,
    lecturesInfo: allLectures, // now correctly defined
  });
});

//===============Users Course================//
export const UserCourse = wrapAsyncMiddleware(async (req, res) => {
  const id = req.user.id;

  if (!id) {
    return res
      .status(400)
      .json({ success: false, message: "First You Logged In" });
  }

  const userCourse = await Order.find({ user: id, status: "SUCCESS" }).populate(
    "course"
  );

  res.status(200).json({
    success: true,
    message: "User Course fetched Successfully",
    courses: userCourse.map((o) => o.course),
  });
});

