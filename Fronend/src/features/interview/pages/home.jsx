import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useInterview } from "../hooks/useinterview.js";

export default function Home() {
    const navigate = useNavigate();
    const { handleGenerateInterview, loading } = useInterview();

    const [jobDescription, setJobDescription] = useState("");
    const [selfDescription, setSelfDescription] = useState("");
    const [resume, setResume] = useState(null);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return; // block double submit
        setError("");

        if (!jobDescription.trim()) {
            setError("Please enter the target job description.");
            return;
        }

        if (!resume && !selfDescription.trim()) {
            setError("Upload your resume or enter a self-description.");
            return;
        }

        if (resume && resume.type !== "application/pdf") {
            setError("Please upload a PDF resume.");
            return;
        }

        if (resume && resume.size > 5 * 1024 * 1024) {
            setError("Resume must be smaller than 5 MB.");
            return;
        }

        try {
            const report = await handleGenerateInterview({
                resume,
                selfDescription,
                jobDescription,
            });

            const reportId = report?._id || report?.id;

            if (!reportId) {
                console.error("Report has no _id:", report);
                setError("Report was created but no report ID was returned.");
                return;
            }

            navigate(`/interview/${reportId}`);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    err.message ||
                    "Failed to generate interview report."
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#090c12] text-white p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <Link to="/" className="text-sm text-zinc-500 hover:text-white">
                            ← Back to Dashboard
                        </Link>

                        <p className="text-pink-500 text-xs font-bold uppercase tracking-[3px] mt-6">
                            AI Interview Preparation
                        </p>

                        <h1 className="text-3xl md:text-4xl font-bold mt-3">
                            Generate Interview Strategy
                        </h1>

                        <p className="text-zinc-400 text-sm mt-2">
                            Prepare smarter. Perform better. Get ready for your next opportunity.
                        </p>
                    </div>
                </header>

                <form
                    onSubmit={handleSubmit}
                    className="bg-[#141922] border border-zinc-800 rounded-2xl overflow-hidden"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2">
                        {/* Job description */}
                        <div className="p-6 md:p-8 md:border-r border-zinc-800">
                            <div className="flex justify-between items-center mb-4">
                                <label className="text-sm font-semibold">
                                    ▣ Target Job Description
                                </label>

                                <span className="text-[10px] bg-pink-500/15 text-pink-400 px-2 py-1 rounded font-bold">
                                    REQUIRED
                                </span>
                            </div>

                            <textarea
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                                maxLength={5000}
                                required
                                placeholder="Paste the full job description here..."
                                className="w-full h-72 md:h-105 bg-[#202638] border border-zinc-800 rounded-xl p-4 text-sm text-white placeholder:text-zinc-500 resize-none focus:outline-none focus:border-pink-500"
                            />

                            <div className="text-right text-xs text-zinc-500 mt-2">
                                {jobDescription.length} / 5000 chars
                            </div>
                        </div>

                        {/* Profile */}
                        <div className="p-6 md:p-8">
                            <h2 className="text-sm font-semibold mb-6">♙ Your Profile</h2>

                            <div className="mb-6">
                                <label className="block text-xs font-semibold text-zinc-300 mb-3">
                                    Upload Resume (PDF)
                                </label>

                                <label className="w-full h-36 border-2 border-dashed border-zinc-700 bg-[#202638] hover:border-pink-500 rounded-xl flex flex-col items-center justify-center cursor-pointer">
                                    <input
                                        type="file"
                                        accept=".pdf,application/pdf"
                                        className="hidden"
                                        onChange={(e) => {
                                            setResume(e.target.files?.[0] || null);
                                            setError("");
                                        }}
                                    />

                                    <span className="text-3xl text-pink-500 mb-3">⇧</span>

                                    <span className="text-xs font-semibold">
                                        {resume ? resume.name : "Click to upload resume"}
                                    </span>

                                    <span className="text-[10px] text-zinc-500 mt-2">
                                        PDF only · Max 5 MB
                                    </span>
                                </label>

                                {resume && (
                                    <button
                                        type="button"
                                        onClick={() => setResume(null)}
                                        className="text-xs text-red-400 mt-2"
                                    >
                                        Remove resume
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center gap-4 mb-6">
                                <div className="h-px flex-1 bg-zinc-800" />
                                <span className="text-[10px] text-zinc-500">OR</span>
                                <div className="h-px flex-1 bg-zinc-800" />
                            </div>

                            <label className="block text-xs font-semibold text-zinc-300 mb-3">
                                Quick Self-Description
                            </label>

                            <textarea
                                value={selfDescription}
                                onChange={(e) => setSelfDescription(e.target.value)}
                                maxLength={2000}
                                placeholder="Describe your experience, skills and background..."
                                className="w-full h-32 bg-[#202638] border border-zinc-800 rounded-xl p-4 text-sm text-white placeholder:text-zinc-500 resize-none focus:outline-none focus:border-pink-500"
                            />

                            <div className="text-right text-xs text-zinc-500 mt-2">
                                {selfDescription.length} / 2000 chars
                            </div>

                            <div className="mt-5 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                                <p className="text-[11px] text-blue-300">
                                    Either a Resume or a Self-Description is required.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Form footer */}
                    <div className="border-t border-zinc-800 p-5 md:px-8">
                        {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                            <p className="text-xs text-zinc-500">
                                ✦ AI-Powered Strategy Generation
                            </p>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full sm:w-auto px-7 py-3 bg-pink-600 hover:bg-pink-500 disabled:opacity-50 rounded-xl text-white text-sm font-bold"
                            >
                                {loading
                                    ? "Generating strategy..."
                                    : "✦ Generate My Interview Strategy"}
                            </button>
                        </div>
                    </div>
                </form>

                <p className="text-center text-xs text-zinc-600 mt-8">
                    © 2026 AI Interview Preparation. All rights reserved.
                </p>
            </div>
        </div>
    );
}