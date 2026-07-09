import React from "react";

interface ChessPieceProps {
  type: string; // 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
  color: string; // 'w' | 'b'
  className?: string;
}

export default function ChessPiece({ type, color, className = "w-full h-full" }: ChessPieceProps) {
  const isWhite = color === "w";
  
  // Custom styled SVG paths for high-fidelity chess pieces
  // Crisp vector aesthetics, polished colors, and modern contours
  const strokeColor = isWhite ? "#2D3748" : "#F7FAFC";
  const fillColor = isWhite ? "#FFFFFF" : "#1A202C";
  const accentColor = isWhite ? "#CBD5E0" : "#4A5568";

  switch (type.toLowerCase()) {
    case "p": // Pawn
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <g fill={fillColor} stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-.83.62-1.41 1.61-1.41 2.72 0 1.93 1.57 3.5 3.5 3.5h4c1.93 0 3.5-1.57 3.5-3.5 0-1.11-.58-2.1-1.41-2.72C28.06 24.84 29 23.03 29 21c0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
            <path d="M22.5 30.5v3M17.5 33.5h10M15 36.5h15" strokeLinejoin="miter" />
          </g>
        </svg>
      );

    case "r": // Rook
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <g fill={fillColor} stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 39h27v-3H9v3zm3-3h21v-4H12v4zm2.5-4l1.5-12h18l1.5 12h-21z" />
            <path d="M12 14l3 3h15l3-3H12zm-3-5v5h4V9H9zm7 0v5h5V9h-5zm8 0v5h5V9h-5zm8 0v5h4V9h-4z" />
            <path d="M11 14h23M14 20h17" />
          </g>
        </svg>
      );

    case "n": // Knight
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <g fill={fillColor} stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 22,10 C 22,10 19,11 16,15 C 13,19 13,23 13,23 C 13,23 14,20 18,20 C 18,20 17,21 15,24 C 13,27 13,31 13,31 C 13,31 15,29 18,29 C 18,29 17,32 18,34 C 19,36 21,37 24,37 C 27,37 29,35 31,32 C 33,29 34,25 34,21 C 34,17 31,11 26,10 C 21,9 22,10 22,10 z" />
            <path d="M 9,39 L 36,39 L 36,36 L 9,36 L 9,39 z" />
            <path d="M 15,18 C 15,18 17,17 18,15" />
            <circle cx="27" cy="16" r="1.5" fill={accentColor} />
          </g>
        </svg>
      );

    case "b": // Bishop
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <g fill={fillColor} stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 36h27M15 39h15" />
            <path d="M18 14a4 4 0 0 1 8 0c0 4.1-3 7.2-4 12h-8c-1-4.8-4-7.9-4-12a4 4 0 0 1 8 0z" />
            <circle cx="22" cy="7.5" r="2" />
            <path d="M22 11v6M19 14h6" />
            <path d="M15 26h14a2 2 0 0 1 2 2v3H13v-3a2 2 0 0 1 2-2z" />
          </g>
        </svg>
      );

    case "q": // Queen
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <g fill={fillColor} stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 12a2 2 0 1 1 4 0 2 2 0 1 1-4 0zm7-2a2 2 0 1 1 4 0 2 2 0 1 1-4 0zm8-2a2 2 0 1 1 4 0 2 2 0 1 1-4 0zm7 2a2 2 0 1 1 4 0 2 2 0 1 1-4 0zm7 2a2 2 0 1 1 4 0 2 2 0 1 1-4 0z" />
            <path d="M9 37h27M11.5 30l1.5-14 6.5 12 3-17 3 17 6.5-12 1.5 14h-22z" />
            <path d="M11.5 30h22a2 2 0 0 1 2 2v2H9.5v-2a2 2 0 0 1 2-2zm0-4h22v4h-22v-4z" />
          </g>
        </svg>
      );

    case "k": // King
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <g fill={fillColor} stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.5 36h28M11.5 30h22M22.5 11.5V6M20 8.5h5" strokeLinejoin="miter" />
            <path d="M11.5 30V15h22v15h-22zm3-3h16V18h-16v9z" />
            <path d="M11.5 15c-1-2-3-2-3-4 0-3 3-5 6-5 2.5 0 4.5 1.5 5 4h6c.5-2.5 2.5-4 5-4 3 0 6 2 6 5 0 2-2 2-3 4H11.5z" />
            <path d="M15 30h15v3H15v-3zm-3 3h21v3H12v-3z" />
          </g>
        </svg>
      );

    default:
      return null;
  }
}
