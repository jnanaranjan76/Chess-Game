import React from "react";
import {
  RotateCcw,
  Undo2,
  Shuffle,
  Flag,
  User,
  Bot,
  Volume2,
  VolumeX,
  Palette,
  Award,
  Timer
} from "lucide-react";
import {
  BoardThemeId,
  GameMode,
  BotDifficulty,
  GameStateStatus,
  MoveRecord
} from "../types";
import { BOARD_THEMES } from "./ChessBoard";

interface ControlPanelProps {
  mode: GameMode;
  setMode: (mode: GameMode) => void;
  difficulty: BotDifficulty;
  setDifficulty: (diff: BotDifficulty) => void;
  boardTheme: BoardThemeId;
  setBoardTheme: (theme: BoardThemeId) => void;
  isFlipped: boolean;
  setIsFlipped: (flipped: boolean) => void;
  autoRotate: boolean;
  setAutoRotate: (rotate: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  
  // Timers
  timerActive: boolean;
  whiteTime: number;
  blackTime: number;
  timerConfigMinutes: number;
  setTimerConfigMinutes: (mins: number) => void;
  
  // Game state
  turn: "w" | "b";
  status: GameStateStatus;
  winner: "w" | "b" | "draw" | null;
  moves: MoveRecord[];
  
  // Game Actions
  onUndo: () => void;
  onReset: () => void;
  onResign: () => void;
}

export default function ControlPanel({
  mode,
  setMode,
  difficulty,
  setDifficulty,
  boardTheme,
  setBoardTheme,
  isFlipped,
  setIsFlipped,
  autoRotate,
  setAutoRotate,
  soundEnabled,
  setSoundEnabled,
  
  timerActive,
  whiteTime,
  blackTime,
  timerConfigMinutes,
  setTimerConfigMinutes,
  
  turn,
  status,
  winner,
  moves,
  
  onUndo,
  onReset,
  onResign,
}: ControlPanelProps) {
  
  // Format seconds to clock string e.g. 05:32
  const formatTime = (totalSecs: number) => {
    if (totalSecs <= 0) return "00:00";
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div id="chess-control-panel-wrapper" className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xl flex flex-col gap-6 w-full select-none">
      
      {/* 1. CLOCK / TIMER SYSTEM */}
      <div id="game-timers-section" className="grid grid-cols-2 gap-4">
        {/* White Timer Card */}
        <div 
          id="timer-white-card"
          className={`p-3 rounded-lg border transition-all duration-300 flex flex-col items-center justify-center ${
            status === "playing" && turn === "w"
              ? "bg-zinc-800/80 border-amber-500/60 shadow-[0_0_12px_rgba(245,158,11,0.15)] scale-102"
              : "bg-zinc-950 border-zinc-800 opacity-70"
          }`}
        >
          <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-widest flex items-center gap-1 mb-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-50" /> White Time
          </span>
          <span className={`font-mono text-2xl font-bold tracking-tight ${
            status === "playing" && turn === "w" ? "text-amber-400" : "text-zinc-300"
          }`}>
            {timerActive ? formatTime(whiteTime) : "Infinite"}
          </span>
        </div>

        {/* Black Timer Card */}
        <div 
          id="timer-black-card"
          className={`p-3 rounded-lg border transition-all duration-300 flex flex-col items-center justify-center ${
            status === "playing" && turn === "b"
              ? "bg-zinc-800/80 border-teal-500/60 shadow-[0_0_12px_rgba(20,184,166,0.15)] scale-102"
              : "bg-zinc-950 border-zinc-800 opacity-70"
          }`}
        >
          <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-widest flex items-center gap-1 mb-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-900 border border-zinc-700" /> Black Time
          </span>
          <span className={`font-mono text-2xl font-bold tracking-tight ${
            status === "playing" && turn === "b" ? "text-teal-400" : "text-zinc-300"
          }`}>
            {timerActive ? formatTime(blackTime) : "Infinite"}
          </span>
        </div>
      </div>

      {/* 2. GAME STATUS BAR OR ALERTS */}
      <div id="game-status-alerts">
        {status === "setup" ? (
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3 flex flex-col gap-2">
            <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <Timer className="w-4 h-4 text-amber-500" /> Game Timer Setting
            </span>
            <div className="flex items-center gap-2">
              {[0, 1, 3, 5, 10, 15, 30].map((mins) => (
                <button
                  id={`timer-setting-btn-${mins}`}
                  key={mins}
                  onClick={() => setTimerConfigMinutes(mins)}
                  className={`flex-1 py-1 px-1 text-xs rounded border font-mono transition-colors ${
                    timerConfigMinutes === mins
                      ? "bg-amber-500 text-zinc-900 border-amber-500 font-bold"
                      : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {mins === 0 ? "∞" : `${mins}m`}
                </button>
              ))}
            </div>
          </div>
        ) : status === "playing" ? (
          <div className="bg-zinc-950 border border-zinc-800/60 rounded-lg py-2.5 px-3.5 flex items-center justify-between">
            <span className="text-xs text-zinc-400">Current Turn:</span>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full border ${
                turn === "w" ? "bg-slate-50 border-zinc-400" : "bg-zinc-900 border-zinc-700"
              }`} />
              <span className="text-sm font-serif font-bold text-zinc-200">
                {turn === "w" ? "White's Turn" : "Black's Turn"}
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3.5 flex flex-col items-center gap-2 text-center">
            <Award className="w-7 h-7 text-amber-400 animate-bounce" />
            <h4 className="font-serif font-bold text-amber-300 text-base leading-tight">
              {status === "checkmate" && `Checkmate! ${winner === "w" ? "White Wins" : "Black Wins"}`}
              {status === "stalemate" && "Stalemate! Game drawn"}
              {status === "draw" && "Draw declared"}
              {status === "resigned" && `Resignation! ${winner === "w" ? "White Wins" : "Black Wins"}`}
              {status === "timeout" && `Time Out! ${winner === "w" ? "White Wins" : "Black Wins"}`}
            </h4>
            <p className="text-[11px] text-zinc-400">The game has concluded. Reset to play a new one!</p>
          </div>
        )}
      </div>

      {/* 3. GAME PLAY ACTIONS */}
      <div id="game-controls-actions" className="grid grid-cols-4 gap-2">
        <button
          id="btn-undo"
          onClick={onUndo}
          disabled={status === "setup" || moves.length === 0}
          className="py-2.5 px-1 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:hover:bg-zinc-800 text-zinc-300 rounded-lg flex flex-col items-center justify-center gap-1 transition-colors border border-zinc-700/50"
          title="Undo last move"
        >
          <Undo2 className="w-4 h-4" />
          <span className="text-[10px] font-medium">Undo</span>
        </button>

        <button
          id="btn-flip-board"
          onClick={() => setIsFlipped(!isFlipped)}
          className="py-2.5 px-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg flex flex-col items-center justify-center gap-1 transition-colors border border-zinc-700/50"
          title="Flip board perspective"
        >
          <Shuffle className="w-4 h-4" />
          <span className="text-[10px] font-medium">Flip</span>
        </button>

        <button
          id="btn-resign"
          onClick={onResign}
          disabled={status !== "playing"}
          className="py-2.5 px-1 bg-zinc-800 hover:bg-red-950/40 hover:text-red-400 disabled:opacity-40 disabled:hover:bg-zinc-800 disabled:hover:text-zinc-300 text-zinc-300 rounded-lg flex flex-col items-center justify-center gap-1 transition-colors border border-zinc-700/50"
          title="Resign active game"
        >
          <Flag className="w-4 h-4" />
          <span className="text-[10px] font-medium">Resign</span>
        </button>

        <button
          id="btn-reset"
          onClick={onReset}
          className="py-2.5 px-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg flex flex-col items-center justify-center gap-1 transition-colors border border-zinc-700/50"
          title="Reset board state"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="text-[10px] font-medium">Reset</span>
        </button>
      </div>

      {/* 4. MODE CONFIGURATION */}
      <div id="mode-configs-tab" className="border-t border-zinc-800/80 pt-4 flex flex-col gap-4">
        
        {/* Game Mode */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
            <User className="w-3.5 h-3.5" /> Opponent Mode
          </label>
          <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-800">
            <button
              id="btn-mode-pass-play"
              onClick={() => {
                if (status === "setup" || confirm("This will reset the game. Proceed?")) {
                  setMode("pass-play");
                  onReset();
                }
              }}
              className={`flex-1 py-1.5 text-xs rounded font-medium transition-all flex items-center justify-center gap-1.5 ${
                mode === "pass-play"
                  ? "bg-zinc-800 text-amber-400 font-bold shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <User className="w-3.5 h-3.5" /> Pass & Play
            </button>
            <button
              id="btn-mode-ai-bot"
              onClick={() => {
                if (status === "setup" || confirm("This will reset the game. Proceed?")) {
                  setMode("ai-bot");
                  onReset();
                }
              }}
              className={`flex-1 py-1.5 text-xs rounded font-medium transition-all flex items-center justify-center gap-1.5 ${
                mode === "ai-bot"
                  ? "bg-zinc-800 text-amber-400 font-bold shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Bot className="w-3.5 h-3.5" /> Computer Bot
            </button>
          </div>
        </div>

        {/* Bot Difficulty (Conditional) */}
        {mode === "ai-bot" && (
          <div className="flex flex-col gap-1.5 animate-fade-in">
            <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest">
              Bot Strength (Minimax Search)
            </label>
            <div className="grid grid-cols-3 gap-2 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
              {(["easy", "medium", "hard"] as BotDifficulty[]).map((d) => (
                <button
                  id={`btn-difficulty-${d}`}
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`py-1 text-xs rounded capitalize transition-all ${
                    difficulty === d
                      ? "bg-zinc-800 text-amber-400 font-bold"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Board Themes */}
        <div className="flex flex-col gap-2">
          <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5" /> Board Aesthetics
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map((themeKey) => {
              const th = BOARD_THEMES[themeKey];
              const isSelected = boardTheme === themeKey;
              return (
                <button
                  id={`theme-selector-btn-${themeKey}`}
                  key={themeKey}
                  onClick={() => setBoardTheme(themeKey)}
                  className={`py-2 px-2 rounded-lg border flex items-center justify-between transition-all ${
                    isSelected
                      ? "bg-zinc-800 border-amber-500 text-slate-100 font-medium"
                      : "bg-zinc-950 border-zinc-800/80 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <span className="text-[11px] font-medium">{th.name}</span>
                  {/* Miniature swatch indicator */}
                  <div className="flex w-5 h-5 rounded overflow-hidden border border-zinc-700/50">
                    <div className={`w-1/2 h-full ${th.light}`} />
                    <div className={`w-1/2 h-full ${th.dark}`} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Advanced Toggles */}
        <div className="grid grid-cols-2 gap-2 border-t border-zinc-800/80 pt-4">
          <button
            id="toggle-sound"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`py-1.5 px-2 rounded-lg border text-xs flex items-center justify-center gap-1.5 transition-colors ${
              soundEnabled
                ? "bg-zinc-800 border-zinc-700 text-zinc-200"
                : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-400"
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-amber-500" /> Sound On
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" /> Muted
              </>
            )}
          </button>

          {mode === "pass-play" && (
            <button
              id="toggle-auto-rotate"
              onClick={() => setAutoRotate(!autoRotate)}
              className={`py-1.5 px-2 rounded-lg border text-xs flex items-center justify-center gap-1.5 transition-colors ${
                autoRotate
                  ? "bg-zinc-800 border-zinc-700 text-zinc-200"
                  : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-400"
              }`}
            >
              Auto-Rotate: {autoRotate ? "On" : "Off"}
            </button>
          )}
        </div>
      </div>

    </div>
  );
}
