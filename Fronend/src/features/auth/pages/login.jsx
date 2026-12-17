
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '../hooks/use.auth.js';

function LoginComponent() {

    const { loading, handleLogin } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const handelSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            await handleLogin({ email, password });
            navigate("/");
        } catch (err) {
            setError(err.message);
        }
    };

    
    return (
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6 font-sans">
            <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">

                <div className="mb-8">
                    <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                        Welcome back
                    </span>
                    <h1 className="text-2xl font-bold text-white mt-1">
                        Sign in to your account
                    </h1>
                </div>

                <form onSubmit={handelSubmit} className="space-y-4">

                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                            Email Address
                        </label>
                        <input
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                            placeholder="name@company.com"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                            Password
                        </label>
                        <input
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            type="password"
                            placeholder="••••••••"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                        />
                    </div>

                    {error && (
                        <p className="text-red-400 text-sm text-center">
                            {error}
                        </p>
                    )}

                    <button
                        disabled={loading}
                        type="submit"
                        className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-semibold py-3 rounded-xl transition-colors text-sm mt-2 cursor-pointer"
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>

                </form>

                <p className="text-center text-sm text-zinc-400 mt-6">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-semibold">
                        Register
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default LoginComponent;
