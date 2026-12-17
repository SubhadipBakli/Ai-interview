
import mongoose from "mongoose";

// 1. Technical Question Schema
const technicalQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true
    },
    intention: {
        type: String,
        required: true
    },
    answer: {
        type: String,
        required: true
    }
}, { _id: false });


// 2. Behavioral Question Schema
const behavioralQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true
    },
    intention: {
        type: String,
        required: true
    },
    answer: {
        type: String,
        required: true
    }
}, { _id: false });


// 3. Skill Gap Schema
const skillGapSchema = new mongoose.Schema({
    skill: {
        type: String,
        required: true
    },
    severity: {
        type: String,
        enum: ["low", "medium", "high"],
        required: true
    }
}, { _id: false });


// 4. Preparation Plan Schema
const preparationPlanSchema = new mongoose.Schema({
    topic: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    duration: {
        type: String,
        required: true
    },
    completed: {
        type: Boolean,
        default: false
    }
}, { _id: false });


// 5. Main Interview Schema
const interviewSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    jobDescription: {
        type: String,
        required: true
    },

    resumeText: {
        type: String,
        required: true
    },

    selfDescription: {
        type: String,
        required: true
    },

    matchScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },

    technicalQuestions: {
        type: [technicalQuestionSchema],
        default: []
    },

    behavioralQuestions: {
        type: [behavioralQuestionSchema],
        default: []
    },

    skillGaps: {
        type: [skillGapSchema],
        default: []
    },

    preparationPlan: {
        type: [preparationPlanSchema],
        default: []
    }

}, {
    timestamps: true
});

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
