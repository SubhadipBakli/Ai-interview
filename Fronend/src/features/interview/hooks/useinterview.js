import { useCallback, useContext } from "react";
import { InterviewContext } from "../interview.context.jsx";

import {
    generateInterviewReport,
    getAllInterviewReports,
    getInterviewReportById,
} from "../services/interview.api.js";

// Backend may answer with:
//   { success, message, data: report }
//   { success, message, data: { interviewReport: report } }
//   report
// This pulls the actual report out of any of those shapes.
const unwrapReport = (res) => {
    const d = res?.data ?? res;
    return d?.interviewReport || d?.report || d?.data || d;
};

const unwrapList = (res) => {
    const d = res?.data ?? res;
    const list = d?.interviewReports || d?.reports || d?.data || d;
    return Array.isArray(list) ? list : [];
};

export const useInterview = () => {
    const context = useContext(InterviewContext);

    if (!context) {
        throw new Error("useInterview must be used inside InterviewProvider");
    }

    const {
        reports,
        setReports,
        currentReport,
        setCurrentReport,
        loading,
        setLoading,
    } = context;

    // 1. Generate Interview Report
    const handleGenerateInterview = async ({
        resume,
        selfDescription,
        jobDescription,
    }) => {
        try {
            setLoading(true);

            const response = await generateInterviewReport({
                resume,
                selfDescription,
                jobDescription,
            });

            const report = unwrapReport(response);

            setCurrentReport(report);
            setReports((prev) => [report, ...prev]);

            return report;
        } catch (error) {
            console.error(
                "GENERATE INTERVIEW ERROR:",
                error.response?.data || error
            );
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // 2. Get All Interview Reports
    const handleGetAllReports = useCallback(async () => {
        try {
            setLoading(true);

            const response = await getAllInterviewReports();
            const reportList = unwrapList(response);

            setReports(reportList);

            return reportList;
        } catch (error) {
            console.error(
                "GET ALL REPORTS ERROR:",
                error.response?.data || error
            );
            throw error;
        } finally {
            setLoading(false);
        }
    }, [setLoading, setReports]);

    // 3. Get Interview Report By ID
    const handleGetReportById = useCallback(
        async (id) => {
            try {
                setLoading(true);

                const response = await getInterviewReportById(id);
                const report = unwrapReport(response);

                setCurrentReport(report);

                return report;
            } catch (error) {
                console.error(
                    "GET REPORT BY ID ERROR:",
                    error.response?.data || error
                );
                throw error;
            } finally {
                setLoading(false);
            }
        },
        [setLoading, setCurrentReport]
    );

    return {
        reports,
        currentReport,
        loading,

        handleGenerateInterview,
        handleGetAllReports,
        handleGetReportById,
    };
};