"use client";

import React, { useEffect } from 'react';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center dark:bg-slate-950">
      <div className="p-8 rounded-lg bg-white border border-slate-200 shadow-sm max-w-md dark:bg-slate-900 dark:border-slate-800">
        <h2 className="text-xl font-bold text-red-600 mb-2">Something went wrong</h2>
        <p className="text-sm text-slate-500 mb-6 dark:text-slate-400">
          {error.message || "An unexpected system error occurred."}
        </p>
        <button
          onClick={reset}
          className="w-full rounded-md bg-slate-900 dark:bg-slate-50 text-white dark:text-slate-950 py-2 text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
