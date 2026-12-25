import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: number;
}

export function BrandLogo({ className = '', size = 40 }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 42 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="42" height="42" rx="11" fill="#12365A" />
      <path
        d="M21 7L33 11.5V20.5C33 27.9 27.9 33.2 21 35.5C14.1 33.2 9 27.9 9 20.5V11.5L21 7Z"
        fill="#0F766E"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="21" cy="17.2" r="3.4" fill="#F4A340" />
      <path
        d="M15 26.2C15.8 23.1 18.1 21.4 21 21.4C23.9 21.4 26.2 23.1 27 26.2"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}
