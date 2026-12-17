
import ai from "../config/gemini.js";
import { z } from "zod";

// ==========================================
// 1. ZOD SCHEMAS
// ==========================================

const technicalQuestionSchema = z.object({
    question: z.string(),
    intention: z.string(),
    answer: z.string()
});

const behavioralQuestionSchema = z.object({
    question: z.string(),
    intention: z.string(),
    answer: z.string()
});

const skillGapSchema = z.object({
    skill: z.string(),
    severity: z.enum(["low", "medium", "high"])
});

const preparationPlanSchema = z.object({
    topic: z.string(),
    description: z.string(),
    duration: z.string(),
    completed: z.boolean()
});

const interviewReportSchema = z.object({
    matchScore: z.number().min(0).max(100),

    technicalQuestions: z.array(technicalQuestionSchema),

    behavioralQuestions: z.array(behavioralQuestionSchema),

    skillGaps: z.array(skillGapSchema),

    preparationPlan: z.array(preparationPlanSchema)
});


// ==========================================
// 2. GEMINI JSON SCHEMA
// ==========================================

const responseSchema = {
    type: "OBJECT",

    properties: {
        matchScore: {
            type: "NUMBER"
        },

        technicalQuestions: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    question: { type: "STRING" },
                    intention: { type: "STRING" },
                    answer: { type: "STRING" }
                },
                required: ["question", "intention", "answer"]
            }
        },

        behavioralQuestions: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    question: { type: "STRING" },
                    intention: { type: "STRING" },
                    answer: { type: "STRING" }
                },
                required: ["question", "intention", "answer"]
            }
        },

        skillGaps: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    skill: { type: "STRING" },
                    severity: {
                        type: "STRING",
                        enum: ["low", "medium", "high"]
                    }
                },
                required: ["skill", "severity"]
            }
        },

        preparationPlan: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    topic: { type: "STRING" },
                    description: { type: "STRING" },
                    duration: { type: "STRING" },
                    completed: { type: "BOOLEAN" }
                },
                required: [
                    "topic",
                    "description",
                    "duration",
                    "completed"
                ]
            }
        }
    },

    required: [
        "matchScore",
        "technicalQuestions",
        "behavioralQuestions",
        "skillGaps",
        "preparationPlan"
    ]
};


// ==========================================
// 3. GENERATE INTERVIEW REPORT
// ==========================================

export const generateInterviewReport = async ({
    resumeText,
    selfDescription,
    jobDescription
}) => {

    try {

        // Validate input
        if (!resumeText || !selfDescription || !jobDescription) {
            throw new Error(
                "Resume, self description and job description are required"
            );
        }


        // AI Prompt
        const prompt = `
You are an expert AI interviewer and career advisor.

Analyze the candidate's resume and compare it with the job description.

CANDIDATE RESUME:
${resumeText}

CANDIDATE SELF DESCRIPTION:
${selfDescription}

JOB DESCRIPTION:
${jobDescription}


YOUR TASK:

1. Calculate a realistic match score between 0 and 100.
2. Generate exactly 5 technical interview questions.
3. Generate exactly 5 behavioral interview questions.
4. Identify 3 to 5 skill gaps.
5. Create exactly 5 preparation plan tasks.
6. Provide clear and understandable answers.
7. Questions must be relevant to the candidate's resume and job description.
8. Never invent qualifications or experience.
9. If the candidate is a fresher, make questions appropriate for a fresher.


IMPORTANT JSON RULES:

Return one JSON object only.

technicalQuestions MUST be an array of OBJECTS.
Each object MUST contain:
- question (string)
- intention (string)
- answer (string)

behavioralQuestions MUST be an array of OBJECTS.
Each object MUST contain:
- question (string)
- intention (string)
- answer (string)

skillGaps MUST be an array of OBJECTS.
Each object MUST contain:
- skill (string)
- severity (low, medium or high)

preparationPlan MUST be an array of OBJECTS.
Each object MUST contain:
- topic (string)
- description (string)
- duration (string)
- completed (boolean)

matchScore MUST be a number between 0 and 100.

NEVER return strings instead of objects.
NEVER return a flattened array.
NEVER omit any required property.
NEVER rename properties.
NEVER wrap the result inside another object.
NEVER return Markdown or explanations.
`;


        // ==========================================
        // 4. CALL GEMINI API
        // ==========================================

        const response = await ai.models.generateContent({

            model: "gemini-3.1-flash-lite",

            contents: prompt,

            config: {
                responseMimeType: "application/json",

                responseJsonSchema: responseSchema,

                temperature: 0.2
            }

        });


        // ==========================================
        // 5. EXTRACT GEMINI RESPONSE
        // ==========================================

        const rawText = response.text;

        // console.log("========== GEMINI RAW RESPONSE ==========");
        // console.log(rawText);
        // console.log("=========================================");


        if (!rawText) {
            throw new Error("Gemini returned an empty response");
        }


        // ==========================================
        // 6. PARSE JSON
        // ==========================================

        let parsedResponse;

        try {

            parsedResponse = JSON.parse(rawText);

        } catch (error) {

            console.error("JSON PARSE ERROR:", error);

            throw new Error("Gemini returned invalid JSON");

        }


        // ==========================================
        // 7. VALIDATE USING ZOD
        // ==========================================

        const validation = interviewReportSchema.safeParse(
            parsedResponse
        );


        if (!validation.success) {

            console.error(
                "ZOD VALIDATION ERROR:",
                validation.error.format()
            );

            console.error(
                "ACTUAL AI RESPONSE:",
                JSON.stringify(parsedResponse, null, 2)
            );

            throw new Error(
                "Gemini returned an invalid interview report structure"
            );

        }


        // ==========================================
        // 8. RETURN FINAL REPORT
        // ==========================================

        console.log("Interview report generated successfully!");

        return validation.data;


    } catch (error) {

        console.error("AI INTERVIEW ERROR:", error);

        throw error;

    }

};
