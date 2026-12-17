
import React from "react";
import { useAuth } from "../hooks/use.auth";
import { Navigate, useLocation } from "react-router";

const Protected = ({ children }) => {

    const { loading, user } = useAuth();
    const location = useLocation();

    // 1. Wait until authentication is checked
    if (loading) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
                <p className="text-white text-sm">Checking authentication...</p>
            </div>
        );
    }

    // 2. Redirect unauthenticated users
    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    // 3. Allow authenticated users
    return children;
};

export default Protected;
