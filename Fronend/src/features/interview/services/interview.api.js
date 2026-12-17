import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:3000/api/interview",
    withCredentials: true,
});

// Generate report
export const generateInterviewReport = async ({
    resume,
    selfDescription,
    jobDescription,
}) => {
    const formData = new FormData();

    if (resume) {
        formData.append("resume", resume);
    }

    formData.append("selfDescription", selfDescription || "");
    formData.append("jobDescription", jobDescription);

    // Do not set Content-Type manually; the browser adds the multipart boundary.
    const response = await API.post("/", formData);

    return response.data;
};

// Get all reports
export const getAllInterviewReports = async () => {
    const response = await API.get("/");

    return response.data;
};

// Get report by ID
export const getInterviewReportById = async (id) => {
    const response = await API.get(`/reports/${id}`);

    return response.data;
};