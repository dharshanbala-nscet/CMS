import React, { useEffect, useState } from "react";
import { Check } from "lucide-react";

export const NotificationToast = ({ role, duration = 4000 }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Slide in after a brief delay
    const showTimeout = setTimeout(() => {
      setIsVisible(true);
    }, 100);

    // Auto-dismiss after duration
    const hideTimeout = setTimeout(() => {
      setIsVisible(false);
    }, duration);

    return () => {
      clearTimeout(showTimeout);
      clearTimeout(hideTimeout);
    };
  }, [duration]);

  return (
    <div
      className={`fixed top-6 right-6 z-50 transform transition-all duration-500 ease-out flex items-center ${
        isVisible
          ? "translate-y-0 opacity-100 scale-100"
          : "-translate-y-4 opacity-0 scale-95 pointer-events-none"
      }`}
    >
      <div className="bg-gray-900 text-gray-100 py-3 px-5 rounded-full shadow-2xl flex items-center gap-3 border border-gray-800/80 backdrop-blur-md">
        {/* Green Check Icon Chip */}
        <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0">
          <Check size={12} strokeWidth={3} />
        </div>
        <span className="text-sm font-medium tracking-wide">
          Welcome! Logged in as <span className="text-emerald-400 font-semibold">{role}</span>
        </span>
      </div>
    </div>
  );
};
