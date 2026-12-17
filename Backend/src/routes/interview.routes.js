import express from "express";
import { authMiddleware } from "../middleware/login.middleware.js";
import {
    generateInterviewReportController,
    getInterviewReportByController,
    getInterviewReportByIdController
} from "../controller/interview.controller.js";
import upload from "../middleware/file.middleware.js";



const router = express.Router();


/**
 * @route POST /interview
 * @desc  Generate interview report
 * @access Private
 */

router.post("/", authMiddleware, upload.single("resume"), generateInterviewReportController)

/**
 * @route GET /interview/reports/:interviewId
 * @desc  Get interview questions and answers by interviewId
 * @access Private
 */
router.get("/reports/:interviewId", authMiddleware, getInterviewReportByIdController)

/**
 * @route GET /interview/reports/:interview
 * @desc  Get interview questions and answers by interviewId
 * @access Private
 */
router.get("/:id",authMiddleware,getInterviewReportByIdController);
export default router;