import React, { useState, useEffect } from "react";
import { Chess, Square } from "chess.js";
import ChessPiece from "./ChessPiece";
import { BoardThemeId, BoardTheme } from "../types";
import { evaluateBoard } from "../utils/chessEngine";

export const BOARD_THEMES: Record<BoardThemeId, BoardTheme> = {
  classic: {
    id: "classic",
    name: "Classic Slate",
    light: "bg-[#f0d9b5]",
    dark: "bg-[#b58863]",
    highlight: "bg-yellow-200/40",
    legalDot: "bg-black/15",
    legalCapture: "border-black/25",
    bgClass: "from-amber-50 to-orange-100",
    accentClass: "text-[#b58863]",
  },
  emerald: {
    id: "emerald",
    name: "Emerald Isle",
    light: "bg-[#ececd7]",
    dark: "bg-[#739552]",
    highlight: "bg-yellow-100/45",
    legalDot: "bg-green-950/20",
    legalCapture: "border-green-950/30",
    bgClass: "from-green-50 to-emerald-100",
    accentClass: "text-[#739552]",
  },
  slate: {
    id: "slate",
    name: "Obsidian Steel",
    light: "bg-[#f1f5f9]",
    dark: "bg-[#475569]",
    highlight: "bg-indigo-200/40",
    legalDot: "bg-slate-900/20",
    legalCapture: "border-slate-900/30",
    bgClass: "from-slate-50 to-zinc-200",
    accentClass: "text-[#475569]",
  },
  walnut: {
    id: "walnut",
    name: "Royal Walnut",
    light: "bg-[#eae0d5]",
    dark: "bg-[#8b5a2b]",
    highlight: "bg-amber-100/40",
    legalDot: "bg-amber-950/20",
    legalCapture: "border-amber-950/30",
    bgClass: "from-amber-50 to-amber-100",
    accentClass: "text-[#8b5a2b]",
  }
};

interface ChessBoardProps {
  chess: Chess;
  boardTheme: BoardThemeId;
  isFlipped: boolean;
  onMove: (from: string, to: string, promotion?: string) => void;
  lastMove: { from: string; to: string } | null;
  interactive: boolean;
}

export default function ChessBoard({
  chess,
  boardTheme,
  isFlipped,
  onMove,
  lastMove,
  interactive,
}: ChessBoardProps) {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalMoves, setLegalMoves] = useState<any[]>([]);
  const [score, setScore] = useState<number>(0);
  const [promotionPending, setPromotionPending] = useState<{ from: string; to: string } | null>(null);

  const activeTheme = BOARD_THEMES[boardTheme];
  const turn = chess.turn(); // 'w' or 'b'
  const isKingInCheck = chess.inCheck();

  // Find the king's square if in check to highlight it
  let checkedKingSquare: string | null = null;
  if (isKingInCheck) {
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === "k" && p.color === turn) {
          checkedKingSquare = `${String.fromCharCode(97 + c)}${8 - r}`;
          break;
        }
      }
    }
  }

  // Update position evaluation when chess changes
  useEffect(() => {
    try {
      const currentScore = evaluateBoard(chess);
      setScore(currentScore);
    } catch (e) {
      console.error(e);
    }
  }, [chess, chess.fen()]);

  // Handle Square Selection and Clicking
  const handleSquareClick = (squareName: string) => {
    if (!interactive) return;
    if (promotionPending) return;

    const piece = chess.get(squareName as Square);

    // If square is already selected, try to move
    if (selectedSquare) {
      const matchedMove = legalMoves.find((m) => m.to === squareName);
      
      if (matchedMove) {
        // Check for Pawn Promotion (pawn moving to 8th rank for White or 1st rank for Black)
        const pieceType = chess.get(selectedSquare as Square)?.type;
        const isPawn = pieceType === "p";
        const isPromotionRank = squareName[1] === "8" || squareName[1] === "1";

        if (isPawn && isPromotionRank) {
          setPromotionPending({ from: selectedSquare, to: squareName });
          return;
        }

        // Standard Move
        onMove(selectedSquare, squareName);
        setSelectedSquare(null);
        setLegalMoves([]);
        return;
      }
    }

    // Select piece of current turn color
    if (piece && piece.color === turn) {
      setSelectedSquare(squareName);
      const moves = chess.moves({ square: squareName as Square, verbose: true });
      setLegalMoves(moves);
    } else {
      // Clear selection
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  };

  // Complete Pawn Promotion
  const handlePromotionSelect = (pieceChar: string) => {
    if (promotionPending) {
      onMove(promotionPending.from, promotionPending.to, pieceChar);
      setPromotionPending(null);
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  };

  // Render evaluation text and slider percentage
  const evalValue = score / 100;
  const isMate = Math.abs(score) > 15000;
  
  // Slide calculation: equal = 50%, White advantage pushes it up (more White visual area, i.e. moves bar down/up depending on rendering orientation)
  // Let's render the evaluation bar such that top is White and bottom is Black.
  // 50% midpoint. Max scale +/- 8 centipawns.
  let whitePercent = 50 + evalValue * 10;
  if (isMate) {
    whitePercent = score > 0 ? 95 : 5;
  } else {
    whitePercent = Math.max(5, Math.min(95, whitePercent));
  }

  // Board Coordinates mapping
  const ranks = [8, 7, 6, 5, 4, 3, 2, 1];
  const files = ["a", "b", "c", "d", "e", "f", "g", "h"];

  const displayRanks = isFlipped ? [...ranks].reverse() : ranks;
  const displayFiles = isFlipped ? [...files].reverse() : files;

  return (
    <div id="chess-game-board-container" className="flex flex-row items-stretch select-none gap-4">
      {/* Dynamic Broadcast-Style Evaluation Bar */}
      <div id="eval-bar" className="relative w-7 bg-zinc-900 border border-zinc-700 rounded-lg overflow-hidden flex flex-col justify-between shadow-md select-none">
        {/* Black side of the bar (top if White is bottom, unless flipped) */}
        <div 
          className="w-full bg-zinc-900 transition-all duration-700 ease-out" 
          style={{ height: `${100 - whitePercent}%` }}
        />
        {/* White side of the bar */}
        <div 
          className="w-full bg-slate-50 transition-all duration-700 ease-out" 
          style={{ height: `${whitePercent}%` }}
        />
        
        {/* Floating Evaluation Label */}
        <div 
          className={`absolute left-0 right-0 text-center font-mono text-[9px] font-bold z-10 select-none pointer-events-none transition-all duration-700 ease-out py-0.5 px-0.5 rounded ${
            whitePercent > 50 
              ? "bottom-2 text-zinc-900 bg-white/70" 
              : "top-2 text-white bg-black/70"
          }`}
        >
          {isMate 
            ? "M" 
            : `${evalValue >= 0 ? "+" : ""}${evalValue.toFixed(1)}`}
        </div>
      </div>

      {/* The Visual Chess Board Wrapper */}
      <div id="chessboard-visual-grid" className="relative flex-1 aspect-square max-w-[560px] bg-zinc-800 border-4 border-zinc-800 rounded-xl shadow-2xl overflow-hidden">
        <div className="grid grid-cols-8 h-full w-full">
          {displayRanks.map((rank, rIdx) => (
            <React.Fragment key={`rank-${rank}`}>
              {displayFiles.map((file, fIdx) => {
                const squareName = `${file}${rank}`;
                const piece = chess.get(squareName as Square);
                
                const isDarkSquare = (rIdx + fIdx) % 2 === 1;
                const isSelected = selectedSquare === squareName;
                const isCheckingSquare = checkedKingSquare === squareName;
                
                // Determine if this square is part of the previous move highlights
                const isHighlightedMove = lastMove && (lastMove.from === squareName || lastMove.to === squareName);
                
                // Determine if this is a legal move destination
                const legalMove = legalMoves.find((m) => m.to === squareName);
                const isLegalDestination = !!legalMove;
                const isLegalCapture = isLegalDestination && !!piece;

                let squareColorClass = isDarkSquare ? activeTheme.dark : activeTheme.light;
                
                return (
                  <div
                    id={`square-${squareName}`}
                    key={squareName}
                    className={`relative aspect-square flex items-center justify-center cursor-pointer transition-all duration-150 ${squareColorClass}`}
                    onClick={() => handleSquareClick(squareName)}
                  >
                    {/* Previous Move Highlight */}
                    {isHighlightedMove && (
                      <div className="absolute inset-0 bg-yellow-200/25 pointer-events-none" />
                    )}

                    {/* Selected Square Highlight */}
                    {isSelected && (
                      <div className="absolute inset-0 bg-teal-500/30 ring-2 ring-teal-500/70 z-10 pointer-events-none animate-pulse" />
                    )}

                    {/* Check Highlight */}
                    {isCheckingSquare && (
                      <div className="absolute inset-0 bg-red-500/45 ring-4 ring-red-500/80 z-10 pointer-events-none animate-ping duration-1000" />
                    )}

                    {/* Visual Chess Piece */}
                    {piece && (
                      <div className="relative w-[86%] h-[86%] z-20 hover:scale-105 transition-transform duration-100">
                        <ChessPiece type={piece.type} color={piece.color} />
                      </div>
                    )}

                    {/* Legal Move Indicators */}
                    {isLegalDestination && !isLegalCapture && (
                      <div className={`absolute w-[24%] h-[24%] rounded-full opacity-70 z-30 pointer-events-none ${activeTheme.legalDot}`} />
                    )}

                    {isLegalCapture && (
                      <div className={`absolute w-[80%] h-[80%] rounded-full border-[3px] opacity-80 z-30 pointer-events-none ${activeTheme.legalCapture}`} />
                    )}

                    {/* Rank Coordinates (on left edge squares) */}
                    {fIdx === 0 && (
                      <span className={`absolute top-1 left-1.5 font-mono text-[9px] font-bold pointer-events-none select-none ${
                        isDarkSquare ? "text-slate-300/40" : "text-slate-700/40"
                      }`}>
                        {rank}
                      </span>
                    )}

                    {/* File Coordinates (on bottom edge squares) */}
                    {rIdx === 7 && (
                      <span className={`absolute bottom-0.5 right-1 font-mono text-[9px] font-bold pointer-events-none select-none ${
                        isDarkSquare ? "text-slate-300/40" : "text-slate-700/40"
                      }`}>
                        {file}
                      </span>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>

        {/* Floating Promotion Overlay Dialog */}
        {promotionPending && (
          <div id="promotion-overlay" className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-5 shadow-2xl flex flex-col items-center max-w-sm w-full animate-fade-in">
              <h3 className="font-serif text-lg font-semibold text-slate-100 mb-1">Pawn Promotion</h3>
              <p className="text-xs text-zinc-400 mb-4 text-center">Select the piece you want to promote your pawn into:</p>
              
              <div className="flex flex-row justify-center gap-3">
                {[
                  { id: "q", label: "Queen" },
                  { id: "r", label: "Rook" },
                  { id: "b", label: "Bishop" },
                  { id: "n", label: "Knight" },
                ].map((p) => (
                  <button
                    id={`promote-btn-${p.id}`}
                    key={p.id}
                    className="w-16 h-16 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg p-2 flex flex-col items-center justify-center transition-colors shadow-md group"
                    onClick={() => handlePromotionSelect(p.id)}
                  >
                    <div className="w-10 h-10 group-hover:scale-110 transition-transform">
                      <ChessPiece type={p.id} color={turn} />
                    </div>
                    <span className="text-[10px] text-zinc-400 font-medium mt-1">{p.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
