import React from "react";

const VideoCompressionProgress = ({ isCompressing, progress = 0, fileName = "" }) => {
  if (!isCompressing) return null;

  const pct = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3">
      <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-blue-900 mb-1.5">
        <span className="truncate pr-2">
          Compressing video{fileName ? ` (${fileName})` : ""}, please wait...
        </span>
        <span className="shrink-0 font-semibold">{pct}%</span>
      </div>
      <div className="w-full h-2 bg-blue-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 transition-all duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export default VideoCompressionProgress;
