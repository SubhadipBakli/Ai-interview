import React from 'react';
import { useState } from "react"
import { useAuth } from "../hooks/use.auth.js"
import { useNavigate, Link } from "react-router";

export default function RegisterComponent() {

    const { loding, handleRegister } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");


    const navigate = useNavigate();
    const handelSubmit = async (e) => {
        e.preventDefault()
        setError("");
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        try {
            await handleRegister({ username, email, password });
            navigate("/");
        } catch (err) {
            setError(err.message);
        }
    }


    return (
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6 font-sans">
            <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">

                <div className="mb-8">
                    <span className="text-xs font-semibold tracking-wider text-indigo-400 uppercase">Get started</span>
                    <h1 className="text-2xl font-bold text-white mt-1">Create an account</h1>
                </div>

                <form onSubmit={handelSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">Full Name</label>
                        <input
                            onChange={(e) => setUsername(e.target.value)}
                            type="text"
                            placeholder="Jane Doe"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">Email Address</label>
                        <input
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                            placeholder="name@company.com"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">Password</label>
                        <input
                            onChange={(e) => setPassword(e.target.value)}
                            type="password"
                            placeholder="••••••••"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">Confurm Password</label>
                        <input
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            type="password"
                            placeholder="••••••••"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                        {error && (
                            <p className="text-red-400 text-xs mt-2">
                                {error}
                            </p>
                        )}
                    </div>

                    <button
                    disabled={loding}
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition-colors text-sm mt-2 cursor-pointer"
                    >
                        {loding ? "Creating Account..." : "Create Account"}

                    </button>
                </form>
                <p className="text-center text-sm text-zinc-400 mt-6">
                    Already have an account?{' '}
                    <Link
                        to="/login"
                        className="text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                        Sign In
                    </Link>
                </p>

            </div>
        </div>
    );
}