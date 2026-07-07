import React from "react";

export const CampusLogo = ({ size = 120, className = "" }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* SVG Emblem Shield */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-lg"
      >
        <defs>
          {/* Maroon Gradient for Shield Inner */}
          <linearGradient id="shieldGrad" x1="100" y1="40" x2="100" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7A1E1E" />
            <stop offset="100%" stopColor="#4A1010" />
          </linearGradient>

          {/* Gold Gradient for Accents and Laurel Leaves */}
          <linearGradient id="goldGrad" x1="100" y1="20" x2="100" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5D77F" />
            <stop offset="50%" stopColor="#C9A24B" />
            <stop offset="100%" stopColor="#9C782E" />
          </linearGradient>

          {/* Gold Glow Filter */}
          <filter id="goldGlow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Circular Ring (Gold) */}
        <circle
          cx="100"
          cy="100"
          r="86"
          stroke="url(#goldGrad)"
          strokeWidth="1.5"
          fill="none"
          strokeDasharray="4 4"
          opacity="0.8"
        />
        <circle
          cx="100"
          cy="100"
          r="82"
          stroke="url(#goldGrad)"
          strokeWidth="1"
          fill="none"
          opacity="0.5"
        />

        {/* Left Laurel Leaves */}
        <g stroke="url(#goldGrad)" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.9">
          <path d="M50 140 C42 130 38 115 38 100 C38 82 44 68 52 58" />
          {/* Leaves */}
          <path d="M50 140 C44 140 43 134 46 132 C49 130 50 134 50 140 Z" fill="url(#goldGrad)" />
          <path d="M44 125 C38 123 37 118 41 116 C45 114 45 119 44 125 Z" fill="url(#goldGrad)" />
          <path d="M40 108 C34 105 34 100 38 98 C42 96 42 101 40 108 Z" fill="url(#goldGrad)" />
          <path d="M41 90 C36 86 37 81 41 80 C45 79 45 84 41 90 Z" fill="url(#goldGrad)" />
          <path d="M45 73 C41 68 43 63 47 63 C51 63 49 68 45 73 Z" fill="url(#goldGrad)" />
          <path d="M52 58 C49 53 52 49 55 50 C58 51 55 56 52 58 Z" fill="url(#goldGrad)" />
        </g>

        {/* Right Laurel Leaves */}
        <g stroke="url(#goldGrad)" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.9">
          <path d="M150 140 C158 130 162 115 162 100 C162 82 156 68 148 58" />
          {/* Leaves */}
          <path d="M150 140 C156 140 157 134 154 132 C151 130 150 134 150 140 Z" fill="url(#goldGrad)" />
          <path d="M156 125 C162 123 163 118 159 116 C155 114 155 119 156 125 Z" fill="url(#goldGrad)" />
          <path d="M160 108 C166 105 166 100 162 98 C158 96 158 101 160 108 Z" fill="url(#goldGrad)" />
          <path d="M159 90 C164 86 163 81 159 80 C155 79 155 84 159 90 Z" fill="url(#goldGrad)" />
          <path d="M155 73 C159 68 157 63 153 63 C149 63 151 68 155 73 Z" fill="url(#goldGrad)" />
          <path d="M148 58 C151 53 148 49 145 50 C142 51 145 56 148 58 Z" fill="url(#goldGrad)" />
        </g>

        {/* Outer Shield Border (Gold Glow) */}
        <path
          d="M100 35 C122 35 145 42 145 75 C145 118 118 150 100 165 C82 150 55 118 55 75 C55 42 78 35 100 35 Z"
          stroke="url(#goldGrad)"
          strokeWidth="3.5"
          fill="none"
          strokeLinejoin="round"
        />

        {/* Shield Fill (Maroon Gradient) */}
        <path
          d="M100 38 C120 38 141 45 141 75 C141 115 116 146 100 161 C84 146 59 115 59 75 C59 45 80 38 100 38 Z"
          fill="url(#shieldGrad)"
          stroke="url(#goldGrad)"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Inner Accent Gold Border */}
        <path
          d="M100 45 C115 45 131 51 131 75 C131 107 111 132 100 145 C89 132 69 107 69 75 C69 51 85 45 100 45 Z"
          stroke="url(#goldGrad)"
          strokeWidth="0.75"
          fill="none"
          opacity="0.6"
        />

        {/* Neural Network / Brain Icon (Gold) */}
        <g stroke="url(#goldGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          {/* Center Brain/Neural Core Structure */}
          {/* Main Nodes */}
          <circle cx="100" cy="95" r="4" fill="url(#goldGrad)" /> {/* Center */}
          <circle cx="85" cy="80" r="3" fill="url(#goldGrad)" />  {/* Left High */}
          <circle cx="115" cy="80" r="3" fill="url(#goldGrad)" /> {/* Right High */}
          <circle cx="78" cy="100" r="3" fill="url(#goldGrad)" />  {/* Left Mid */}
          <circle cx="122" cy="100" r="3" fill="url(#goldGrad)" /> {/* Right Mid */}
          <circle cx="88" cy="118" r="3" fill="url(#goldGrad)" /> {/* Left Low */}
          <circle cx="112" cy="118" r="3" fill="url(#goldGrad)" /> {/* Right Low */}
          <circle cx="100" cy="74" r="3" fill="url(#goldGrad)" /> {/* Center High */}
          <circle cx="100" cy="126" r="3" fill="url(#goldGrad)" /> {/* Center Low */}

          {/* Connections (Edges) */}
          {/* Top to Center */}
          <line x1="100" y1="74" x2="100" y2="95" opacity="0.8" />
          <line x1="100" y1="74" x2="85" y2="80" opacity="0.6" />
          <line x1="100" y1="74" x2="115" y2="80" opacity="0.6" />

          {/* Left Upper connections */}
          <line x1="85" y1="80" x2="100" y2="95" opacity="0.8" />
          <line x1="85" y1="80" x2="78" y2="100" opacity="0.8" />

          {/* Right Upper connections */}
          <line x1="115" y1="80" x2="100" y2="95" opacity="0.8" />
          <line x1="115" y1="80" x2="122" y2="100" opacity="0.8" />

          {/* Left Mid to Center & Low */}
          <line x1="78" y1="100" x2="100" y2="95" opacity="0.8" />
          <line x1="78" y1="100" x2="88" y2="118" opacity="0.8" />

          {/* Right Mid to Center & Low */}
          <line x1="122" y1="100" x2="100" y2="95" opacity="0.8" />
          <line x1="122" y1="100" x2="112" y2="118" opacity="0.8" />

          {/* Bottom connections */}
          <line x1="88" y1="118" x2="100" y2="95" opacity="0.8" />
          <line x1="88" y1="118" x2="100" y2="126" opacity="0.6" />
          <line x1="112" y1="118" x2="100" y2="95" opacity="0.8" />
          <line x1="112" y1="118" x2="100" y2="126" opacity="0.6" />

          {/* Cross hemisphere connections (Brain lobes bridge) */}
          <line x1="85" y1="80" x2="115" y2="80" strokeDasharray="2 2" opacity="0.5" />
          <line x1="78" y1="100" x2="122" y2="100" strokeDasharray="2 2" opacity="0.5" />
          <line x1="88" y1="118" x2="112" y2="118" strokeDasharray="2 2" opacity="0.5" />
        </g>
      </svg>

      {/* Decorative Gold Ring Aura */}
      <div
        className="absolute rounded-full border border-[#C9A24B] opacity-25 animate-pulse"
        style={{
          width: size * 0.96,
          height: size * 0.96,
          filter: "blur(2px)"
        }}
      />
    </div>
  );
};
