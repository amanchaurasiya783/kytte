import React from "react";

type LoaderSize = 'sm' | 'md' | 'lg';

export default function TailwindLoader({ size = "md", className = "" }: { size?: LoaderSize; className?: string }) {
    const sizes: Record<LoaderSize, string> = {
        sm: "w-8 h-8",
        md: "w-12 h-12",
        lg: "w-16 h-16",
    };

    const spinnerSize = sizes[size ?? "md"];

    return (
        <div className={`flex items-center justify-center ${className}`}>
            <svg
                className={`${spinnerSize} animate-spin`}
                viewBox="0 0 50 50"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden
            >
                <circle
                    className="opacity-25"
                    cx="25"
                    cy="25"
                    r="20"
                    stroke="#e0e7ff"
                    strokeWidth="5"
                    fill="none"
                />
                <circle
                    className="opacity-100"
                    cx="25"
                    cy="25"
                    r="20"
                    stroke="url(#blue-gradient)"
                    strokeWidth="5"
                    strokeDasharray="90,150"
                    strokeLinecap="round"
                    fill="none"
                />
                <defs>
                    <linearGradient id="blue-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#60a5fa" />
                    </linearGradient>
                </defs>
            </svg>
        </div>
    );
}