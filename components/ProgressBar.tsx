"use client";

import { AnalysisProgress } from "@/types";

interface Props {
  progress: AnalysisProgress;
}

const stageIcon = {
  collecting: (
    <svg className="w-5 h-5 animate-bounce text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
  ),
  classifying: (
    <svg className="w-5 h-5 animate-spin text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  ),
  summarizing: (
    <svg className="w-5 h-5 animate-pulse text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
  done: (
    <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

export default function ProgressBar({ progress }: Props) {
  return (
    <div className="w-full max-w-md mx-auto space-y-3" data-testid="progress-bar">
      <div className="flex items-center gap-3">
        {stageIcon[progress.stage]}
        <span className="text-sm font-medium text-gray-700">{progress.message}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className="h-2.5 rounded-full transition-all duration-500 bg-gradient-to-r from-red-500 to-red-400"
          style={{ width: `${progress.progress}%` }}
        />
      </div>
      <p className="text-xs text-right text-gray-400">{progress.progress}%</p>
    </div>
  );
}
