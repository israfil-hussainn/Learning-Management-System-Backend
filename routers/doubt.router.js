import { Router } from "express";
import { ContactUsForm, createDoubt, deleteDoubt, getAllDoubts, updateDoubt } from "../controllers/doubt.controller.js";
import { isLoggedIn } from "../midleware/isLoggedIn.js";
const router = Router();

router.post("/",isLoggedIn, createDoubt);
router.put("/:doubtId", isLoggedIn, updateDoubt);
router.delete("/:doubtId", isLoggedIn, deleteDoubt);
router.get("/",isLoggedIn, getAllDoubts);
router.post("/contact-us", ContactUsForm)

export default router
