import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { useInterview } from "../hooks/useinterview.js";

/* ---------- helpers (outside the component, no re-creation per render) ---------- */

// Accept arrays or JSON strings; anything else becomes [].
const toArray = (value) => {
    if (Array.isArray(value)) return value;
    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }
    return [];
};

// Return the first key that exists on the object, as an array.
const pick = (obj, ...keys) => {
    for (const key of keys) {
        if (obj?.[key] != null) return toArray(obj[key]);
    }
    return [];
};

const getReportId = (report) => {
    const value = report?._id ?? report?.id;
    return value != null ? String(value) : "";
};

const getQuestionTitle = (item) => {
    if (typeof item === "string") return item;
    return item?.question || item?.title || item?.topic || item?.skill || "Preparation topic";
};

const getQuestionAnswer = (item) => {
    if (typeof item === "string") return "";
    return (
        item?.answer ||
        item?.explanation ||
        item?.description ||
        item?.reason ||
        item?.details ||
        ""
    );
};

const getQuestionIntention = (item) => {
    if (typeof item === "string") return "";
    return item?.intention || item?.intent || "";
};

const getQuestionDifficulty = (item) => {
    if (typeof item === "string") return "";
    return item?.difficulty || item?.level || "";
};

const getSkillName = (item) => {
    if (typeof item === "string") return item;
    return item?.skill || item?.name || item?.title || "Skill";
};

const getSkillSeverity = (item) => {
    if (typeof item === "string") return "";
    return String(item?.severity || item?.priority || item?.level || "").toLowerCase();
};

const severityClass = (severity) => {
    if (severity === "high") return "border-red-500/50 text-red-300";
    if (severity === "medium") return "border-yellow-500/50 text-yellow-300";
    if (severity === "low") return "border-emerald-500/50 text-emerald-300";
    return "border-zinc-700 text-zinc-300";
};

const getPlanTitle = (item) => {
    if (typeof item === "string") return item;
    const prefix = item?.day != null ? `Day ${item.day}: ` : "";
    return (
        prefix +
        (item?.focus || item?.title || item?.topic || item?.task || item?.week || "Preparation task")
    );
};

const getPlanTasks = (item) => {
    if (typeof item === "string") return [];
    return toArray(item?.tasks);
};

const getPlanDescription = (item) => {
    if (typeof item === "string") return "";
    return item?.description || item?.details || item?.action || item?.goal || "";
};

/* ---------- component ---------- */

export default function Interview() {
    // Works with /interview/:id, :reportId, :interviewId, etc.
    const params = useParams();
    const { pathname } = useLocation();

    // Last URL segment, e.g. /interview/6af4... -> 6af4...
    const lastSegment = pathname.split("/").filter(Boolean).pop() || "";

    const id =
        params.id ||
        params.reportId ||
        params.interviewId ||
        Object.values(params)[0] ||
        (lastSegment.toLowerCase() !== "interview" ? lastSegment : "");

    const { currentReport, loading, handleGetReportById } = useInterview();

    const [activeSection, setActiveSection] = useState("technical");
    const [expandedQuestion, setExpandedQuestion] = useState(null);
    const [error, setError] = useState("");
    const [fetching, setFetching] = useState(true);

    // Always load the report from the backend when the URL id changes.
    useEffect(() => {
        if (!id || id === "undefined") {
            setError(
                `Invalid report ID. URL path: "${pathname}", route params: ${JSON.stringify(params)}`
            );
            setFetching(false);
            return;
        }

        // Report just generated and already in memory: no need to refetch.
        if (currentReport && getReportId(currentReport) === String(id)) {
            setError("");
            setFetching(false);
            return;
        }

        let isActive = true;

        (async () => {
            try {
                setError("");
                setFetching(true);
                await handleGetReportById(id);
            } catch (err) {
                if (isActive) {
                    setError(
                        err.response?.data?.message ||
                            err.message ||
                            "Unable to load interview report."
                    );
                }
            } finally {
                if (isActive) setFetching(false);
            }
        })();

        return () => {
            isActive = false;
        };
    }, [id, handleGetReportById, currentReport]);

    const report = getReportId(currentReport) === String(id) ? currentReport : null;

    const technicalQuestions = pick(
        report,
        "technicalQuestions",
        "technicalQuestion",
        "technical_questions",
        "technical"
    );
    const behavioralQuestions = pick(
        report,
        "behavioralQuestions",
        "behavioralQuestion",
        "behavioral_questions",
        "behavioral"
    );
    const skillGaps = pick(report, "skillGaps", "skillGap", "skill_gaps");
    const preparationPlan = pick(
        report,
        "preparationPlan",
        "roadmap",
        "roadMap",
        "preparation_plan"
    );

    const matchScore = Math.min(100, Math.max(0, Number(report?.matchScore) || 0));

    const reportIsEmpty =
        report &&
        !technicalQuestions.length &&
        !behavioralQuestions.length &&
        !preparationPlan.length &&
        !skillGaps.length;

    const sections = [
        { id: "technical", number: "01", label: "Technical Questions" },
        { id: "behavioral", number: "02", label: "Behavioral Questions" },
        { id: "roadmap", number: "03", label: "Road Map" },
    ];

    const activeTitle =
        sections.find((section) => section.id === activeSection)?.label ||
        "Technical Questions";

    const renderQuestionList = (questions, type) => {
        if (!questions.length) {
            return (
                <div className="text-center py-16">
                    <div className="text-4xl text-indigo-400 mb-4">✦</div>
                    <h3 className="text-zinc-300 font-semibold">No questions available</h3>
                    <p className="text-xs text-zinc-500 mt-2">
                        No {type.toLowerCase()} questions were returned in this report.
                    </p>
                </div>
            );
        }

        return (
            <div className="space-y-4">
                {questions.map((item, index) => {
                    const key = `${type}-${index}`;
                    const isExpanded = expandedQuestion === key;
                    const intention = getQuestionIntention(item);
                    const answer = getQuestionAnswer(item);
                    const difficulty = getQuestionDifficulty(item);

                    return (
                        <div
                            key={key}
                            className="border border-zinc-800 bg-[#11151d] rounded-xl overflow-hidden"
                        >
                            <button
                                type="button"
                                onClick={() => setExpandedQuestion(isExpanded ? null : key)}
                                className="w-full text-left p-5 flex justify-between items-start gap-4 hover:bg-zinc-800/30 transition-colors"
                            >
                                <div className="flex gap-4">
                                    <span className="text-indigo-400 text-sm font-bold">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <div>
                                        <h3 className="text-sm md:text-base font-semibold text-zinc-200">
                                            {getQuestionTitle(item)}
                                        </h3>

                                        {difficulty && (
                                            <span className="inline-block mt-2 text-[10px] text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded">
                                                {difficulty}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <span className="text-indigo-400 text-lg">
                                    {isExpanded ? "−" : "+"}
                                </span>
                            </button>

                            {isExpanded && (
                                <div className="px-5 pb-5 pt-4 border-t border-zinc-800 space-y-4">
                                    {intention && (
                                        <div>
                                            <p className="text-xs text-indigo-400 font-semibold mb-1">
                                                Why they ask this
                                            </p>
                                            <p className="text-sm text-zinc-400 leading-7 whitespace-pre-line">
                                                {intention}
                                            </p>
                                        </div>
                                    )}

                                    {answer ? (
                                        <div>
                                            <p className="text-xs text-indigo-400 font-semibold mb-1">
                                                How to answer
                                            </p>
                                            <p className="text-sm text-zinc-400 leading-7 whitespace-pre-line">
                                                {answer}
                                            </p>
                                        </div>
                                    ) : (
                                        !intention && (
                                            <p className="text-xs text-zinc-500">
                                                No answer or explanation was provided for this item.
                                            </p>
                                        )
                                    )}

                                    {item?.example && (
                                        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-lg p-4">
                                            <p className="text-xs text-indigo-400 font-semibold mb-2">
                                                Example
                                            </p>
                                            <p className="text-sm text-zinc-300">{item.example}</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };

    const renderRoadmap = () => {
        if (!preparationPlan.length) {
            return (
                <div className="text-center py-16">
                    <div className="text-4xl text-indigo-400 mb-4">✦</div>
                    <h3 className="text-zinc-300 font-semibold">
                        No preparation plan available
                    </h3>
                    <p className="text-xs text-zinc-500 mt-2">
                        The AI did not return a preparation plan.
                    </p>
                </div>
            );
        }

        return (
            <div className="space-y-5">
                {preparationPlan.map((item, index) => {
                    const tasks = getPlanTasks(item);
                    const description = getPlanDescription(item);

                    return (
                        <div
                            key={index}
                            className="flex gap-4 border border-zinc-800 bg-[#11151d] rounded-xl p-5"
                        >
                            <div className="w-9 h-9 shrink-0 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-sm">
                                {index + 1}
                            </div>

                            <div className="min-w-0">
                                <h3 className="font-semibold text-sm text-zinc-200">
                                    {getPlanTitle(item)}
                                </h3>

                                {description && (
                                    <p className="text-sm text-zinc-400 mt-2 leading-6 whitespace-pre-line">
                                        {description}
                                    </p>
                                )}

                                {tasks.length > 0 && (
                                    <ul className="mt-3 space-y-2 list-disc list-inside text-sm text-zinc-400 leading-6">
                                        {tasks.map((task, i) => (
                                            <li key={i}>
                                                {typeof task === "string"
                                                    ? task
                                                    : task?.task || task?.title || JSON.stringify(task)}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    const isLoading = fetching || (loading && !report);

    return (
        <div className="min-h-screen bg-[#090909] text-white p-3 md:p-6">
            <div className="max-w-375 mx-auto min-h-[calc(100vh-48px)] border border-zinc-700 rounded-2xl overflow-hidden flex">
                {/* Left Sidebar */}
                <aside className="w-20 sm:w-48 md:w-64 shrink-0 border-r border-zinc-700 p-2 sm:p-3 md:p-6 flex flex-col">
                    <div className="mb-10">
                        <h2 className="text-lg font-bold text-indigo-400 hidden md:block">
                            AI Interview
                        </h2>

                        <p className="text-[10px] text-zinc-500 hidden md:block mt-1">
                            Interview Preparation
                        </p>

                        <span className="md:hidden text-xl font-bold text-indigo-400">AI</span>
                    </div>

                    <nav className="space-y-2">
                        {sections.map((section) => (
                            <button
                                key={section.id}
                                type="button"
                                onClick={() => {
                                    setActiveSection(section.id);
                                    setExpandedQuestion(null);
                                }}
                                className={`w-full text-left px-2 sm:px-3 py-3 rounded-lg text-xs md:text-sm transition-colors ${
                                    activeSection === section.id
                                        ? "bg-indigo-500/10 text-indigo-400 font-medium"
                                        : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                                }`}
                            >
                                <span className="hidden md:inline">{section.number}. </span>
                                <span className="md:hidden">{section.number}</span>
                                <span className="hidden sm:inline">{section.label}</span>
                            </button>
                        ))}
                    </nav>

                    <div className="mt-auto border-t border-zinc-800 pt-4">
                        <Link
                            to="/"
                            className="block px-2 sm:px-3 py-3 text-zinc-400 hover:text-white text-xs md:text-sm"
                        >
                            <span className="hidden sm:inline">← Back Home</span>
                            <span className="sm:hidden">← Home</span>
                        </Link>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 min-w-0 p-4 md:p-8 overflow-y-auto flex flex-col">
                    <header className="border-b border-zinc-800 pb-5 mb-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-xs text-indigo-400 uppercase tracking-widest font-semibold">
                                    Interview Preparation
                                </p>

                                <h1 className="text-xl md:text-2xl font-bold mt-2">
                                    {activeTitle}
                                </h1>

                                <p className="text-xs md:text-sm text-zinc-500 mt-2">
                                    Practice and prepare for your upcoming interview.
                                </p>
                            </div>

                            <div className="hidden sm:flex w-10 h-10 rounded-full bg-indigo-500/15 items-center justify-center text-indigo-400 font-bold">
                                AI
                            </div>
                        </div>
                    </header>

                    {/* Loading */}
                    {isLoading && !error && (
                        <section className="flex-1 flex items-center justify-center min-h-87.5">
                            <div className="text-center">
                                <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto" />
                                <p className="text-sm text-zinc-400 mt-5">
                                    Loading your interview report...
                                </p>
                            </div>
                        </section>
                    )}

                    {/* Error */}
                    {!isLoading && error && !report && (
                        <section className="flex-1 flex items-center justify-center min-h-87.5">
                            <div className="text-center max-w-md">
                                <p className="text-red-400 font-semibold">Failed to load report</p>
                                <p className="text-sm text-zinc-500 mt-2">{error}</p>

                                <Link
                                    to="/"
                                    className="inline-block mt-5 bg-indigo-600 px-5 py-2 rounded-lg text-sm"
                                >
                                    Back Home
                                </Link>
                            </div>
                        </section>
                    )}

                    {/* Not found (loaded fine but nothing matched) */}
                    {!isLoading && !error && !report && (
                        <section className="flex-1 flex items-center justify-center min-h-87.5">
                            <div className="text-center max-w-md">
                                <p className="text-zinc-300 font-semibold">Report not found</p>
                                <p className="text-sm text-zinc-500 mt-2">
                                    The server did not return a report with this ID.
                                </p>
                            </div>
                        </section>
                    )}

                    {/* Report content */}
                    {!isLoading && report && (
                        <section className="flex-1">
                            {reportIsEmpty && (
                                <div className="mb-6 border border-yellow-500/30 bg-yellow-500/10 rounded-xl p-4">
                                    <p className="text-sm font-semibold text-yellow-300">
                                        Report loaded, but it contains no questions or plan.
                                    </p>
                                    <p className="text-xs text-yellow-200/70 mt-2">
                                        Fields received: {Object.keys(report).join(", ")}
                                    </p>
                                    <p className="text-xs text-yellow-200/70 mt-1">
                                        This means the backend saved the report without the AI
                                        arrays. Check your Mongoose schema and the AI response
                                        format.
                                    </p>
                                </div>
                            )}

                            {activeSection === "technical" &&
                                renderQuestionList(technicalQuestions, "Technical")}

                            {activeSection === "behavioral" &&
                                renderQuestionList(behavioralQuestions, "Behavioral")}

                            {activeSection === "roadmap" && renderRoadmap()}
                        </section>
                    )}

                    <footer className="border-t border-zinc-800 pt-4 mt-6">
                        <p className="text-xs text-zinc-600 text-center">
                            AI Interview Preparation · Practice makes progress
                        </p>
                    </footer>
                </main>

                {/* Right Sidebar */}
                <aside className="hidden sm:block w-36 md:w-64 shrink-0 border-l border-zinc-700 p-3 md:p-6 overflow-y-auto">
                    <h2 className="text-sm font-bold mb-2">Skill Gaps</h2>
                    <p className="text-[10px] text-zinc-500 mb-5">Skills to improve</p>

                    <div className="flex flex-wrap gap-2">
                        {skillGaps.length > 0 ? (
                            skillGaps.map((item, index) => (
                                <span
                                    key={index}
                                    title={
                                        typeof item === "object"
                                            ? item.description || item.reason || item.severity || ""
                                            : item
                                    }
                                    className={`px-2.5 py-1.5 border rounded-lg text-[10px] md:text-xs transition-colors ${severityClass(
                                        getSkillSeverity(item)
                                    )}`}
                                >
                                    {getSkillName(item)}
                                </span>
                            ))
                        ) : (
                            <p className="text-xs text-zinc-500">No skill gaps returned.</p>
                        )}
                    </div>

                    <div className="mt-10 border-t border-zinc-800 pt-5">
                        <h3 className="text-xs font-semibold text-zinc-400 mb-3">
                            Overall Match
                        </h3>

                        <div className="text-3xl font-bold text-indigo-400">{matchScore}%</div>

                        <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-3 overflow-hidden">
                            <div
                                className="h-full bg-indigo-500 rounded-full transition-all"
                                style={{ width: `${matchScore}%` }}
                            />
                        </div>

                        <p className="text-[10px] text-zinc-500 mt-3">
                            Your profile matches {matchScore}% of the job requirements.
                        </p>
                    </div>

                    <div className="mt-8 bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-3">
                        <p className="text-xs font-semibold text-indigo-400">Preparation Tip</p>

                        <p className="text-[10px] text-zinc-400 mt-2 leading-relaxed">
                            Focus on improving your high-priority skill gaps first.
                        </p>
                    </div>
                </aside>
            </div>
        </div>
    );
}