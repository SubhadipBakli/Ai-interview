
import Interview from "../models/interview.model.js";
import { generateInterviewReport } from "../services/ai.service.js";
import { PDFParse } from "pdf-parse";
import mongoose from "mongoose";


// ==========================================
// 1. GENERATE INTERVIEW REPORT
// ==========================================

export const generateInterviewReportController = async (req, res) => {
    // console.log("FILE RECEIVED:", req.file);
    let parser;

    try {
        const resumeFile = req.file;

        if (!resumeFile) {
            return res.status(400).json({
                success: false,
                message: "Resume PDF is required"
            });
        }

        const { selfDescription, jobDescription } = req.body;

        if (!selfDescription || !jobDescription) {
            return res.status(400).json({
                success: false,
                message: "Self description and job description are required"
            });
        }

        if (resumeFile.mimetype !== "application/pdf") {
            return res.status(400).json({
                success: false,
                message: "Only PDF files are allowed"
            });
        }

        // Extract PDF text
        parser = new PDFParse({
            data: resumeFile.buffer
        });

        const pdfData = await parser.getText();
        const resumeText = pdfData.text;

        if (!resumeText?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Could not extract text from PDF"
            });
        }

        // Generate AI report
        const interviewReportByAI = await generateInterviewReport({
            resumeText,
            selfDescription,
            jobDescription
        });

        // Save report in MongoDB
        const interviewReport = await Interview.create({
            user: req.user._id,
            resumeText,
            selfDescription,
            jobDescription,
            ...interviewReportByAI
        });

        return res.status(201).json({
            success: true,
            message: "Interview report generated successfully",
            data: interviewReport
        });

    } catch (error) {
        console.error("INTERVIEW GENERATION ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to generate interview report"
        });

    } finally {
        if (parser) {
            await parser.destroy().catch(console.error);
        }
    }
};


// ==========================================
// 2. GET ALL INTERVIEW REPORTS OF USER
// ==========================================

export const getInterviewReportByController = async (req, res) => {

    try {

        const interviewReports = await Interview.find({
            user: req.user._id
        })
        .select("-resumeText")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Interview reports fetched successfully",
            total: interviewReports.length,
            data: interviewReports
        });

    } catch (error) {

        console.error("GET INTERVIEW REPORTS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch interview reports"
        });

    }

};


// ==========================================
// 3. GET SINGLE INTERVIEW REPORT BY ID
// ==========================================

export const getInterviewReportByIdController = async (req, res) => {

    try {

        const { id } = req.params;

        // Validate MongoDB ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview report ID"
            });
        }

        // Find report belonging to logged-in user
        const interviewReport = await Interview.findOne({
            _id: id,
            user: req.user._id
        });

        if (!interviewReport) {
            return res.status(404).json({
                success: false,
                message: "Interview report not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Interview report fetched successfully",
            data: interviewReport
        });

    } catch (error) {

        console.error("GET INTERVIEW REPORT BY ID ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch interview report"
        });

    }

};
