
import React from "react";

export default function LoadingComponent() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center gap-5">

      {/* Spinner */}
      <div className="relative flex items-center justify-center">
        <div className="w-14 h-14 rounded-full border-4 border-zinc-800 border-t-emerald-500 animate-spin"></div>
      </div>

      {/* Loading Text */}
      <div className="text-center space-y-2">
        <h2 className="text-white text-lg font-semibold">
          Loading...
        </h2>

        <p className="text-zinc-500 text-sm">
          Please wait while we prepare everything.
        </p>
      </div>

    </div>
  );
}
