import React, { useState, useEffect, useRef } from "react";
import { Chess, Square } from "chess.js";
import { Sparkles, Trophy, RotateCcw, Play, BookOpen, Crown } from "lucide-react";

import {
  BoardThemeId,
  GameMode,
  BotDifficulty,
  CoachPersonality,
  GameStateStatus,
  MoveRecord,
  CoachCommentary
} from "./types";
import ChessBoard from "./components/ChessBoard";
import ControlPanel from "./components/ControlPanel";
import CoachingPanel from "./components/CoachingPanel";
import { findBestMove } from "./utils/chessEngine";
import {
  playMoveSound,
  playCaptureSound,
  playCheckSound,
  playCastleSound,
  playVictorySound,
  playDefeatSound
} from "./utils/audio";

export default function App() {
  // Chess Core Instance
  const [chessInstance, setChessInstance] = useState<Chess>(() => new Chess());
  const [, setTriggerUpdate] = useState<number>(0); // force state updates for mutable chess.js object

  // Configuration States
  const [gameMode, setGameMode] = useState<GameMode>("pass-play");
  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>("medium");
  const [boardTheme, setBoardTheme] = useState<BoardThemeId>("classic");
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Timers States
  const [timerConfigMinutes, setTimerConfigMinutes] = useState<number>(10); // 10 mins rapid by default, 0 is untimed
  const [whiteTime, setWhiteTime] = useState<number>(600); // 10 mins in seconds
  const [blackTime, setBlackTime] = useState<number>(600);
  const [timerActive, setTimerActive] = useState<boolean>(false);

  // Active game status
  const [turn, setTurn] = useState<"w" | "b">("w");
  const [gameStatus, setGameStatus] = useState<GameStateStatus>("setup");
  const [winner, setWinner] = useState<"w" | "b" | "draw" | null>(null);
  const [moveHistory, setMoveHistory] = useState<MoveRecord[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);

  // Gemini AI Coaching States
  const [coachPersonality, setCoachPersonality] = useState<CoachPersonality>("mentor");
  const [autoAnalyze, setAutoAnalyze] = useState<boolean>(false);
  const [commentary, setCommentary] = useState<CoachCommentary>({
    text: "",
    isLoading: false,
    error: null,
  });

  // Reference to intervals
  const clockIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Trigger state synchronization from chessInstance FEN
  const forceSyncWithEngine = () => {
    setTurn(chessInstance.turn());
    setTriggerUpdate((prev) => prev + 1);
  };

  // Timer Configuration changes
  useEffect(() => {
    if (gameStatus === "setup") {
      if (timerConfigMinutes === 0) {
        setTimerActive(false);
      } else {
        setTimerActive(true);
        setWhiteTime(timerConfigMinutes * 60);
        setBlackTime(timerConfigMinutes * 60);
      }
    }
  }, [timerConfigMinutes, gameStatus]);

  // Real-Time Timers ticking
  useEffect(() => {
    if (gameStatus === "playing" && timerActive) {
      clockIntervalRef.current = setInterval(() => {
        if (turn === "w") {
          setWhiteTime((prev) => {
            if (prev <= 1) {
              handleTimeoutLoss("w");
              return 0;
            }
            return prev - 1;
          });
        } else {
          setBlackTime((prev) => {
            if (prev <= 1) {
              handleTimeoutLoss("b");
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    }

    return () => {
      if (clockIntervalRef.current) clearInterval(clockIntervalRef.current);
    };
  }, [gameStatus, turn, timerActive]);

  // handle a timeout loss
  const handleTimeoutLoss = (loserColor: "w" | "b") => {
    if (clockIntervalRef.current) clearInterval(clockIntervalRef.current);
    setGameStatus("timeout");
    const winningColor = loserColor === "w" ? "b" : "w";
    setWinner(winningColor);
    if (soundEnabled) playDefeatSound();
  };

  // AI Opponent bot trigger hook
  useEffect(() => {
    if (gameStatus === "playing" && gameMode === "ai-bot" && turn === "b") {
      const botTimer = setTimeout(() => {
        makeBotMove();
      }, 400); // Small realistic thought delay
      return () => clearTimeout(botTimer);
    }
  }, [gameStatus, gameMode, turn]);

  // Auto-analysis triggering hook
  useEffect(() => {
    if (autoAnalyze && moveHistory.length > 0 && gameStatus !== "setup") {
      // Trigger analysis whenever moveHistory changes
      fetchCoachingFeedback();
    }
  }, [moveHistory.length, autoAnalyze]);

  // Make core move
  const handleMove = (from: string, to: string, promotion?: string) => {
    try {
      // Setup clocks on first move played
      if (gameStatus === "setup") {
        setGameStatus("playing");
      }

      // Check current board state before move for custom castle sound detection
      const fenBefore = chessInstance.fen();
      const isCastlingBefore = chessInstance.getCastlingRights("w") || chessInstance.getCastlingRights("b");

      // Attempt move in Chess.js
      const moveResult = chessInstance.move({
        from: from as Square,
        to: to as Square,
        promotion: promotion,
      });

      if (!moveResult) return;

      // Track Last Move
      const playedMove = { from, to };
      setLastMove(playedMove);

      // Sound design synthesis routing
      if (soundEnabled) {
        const isCheck = chessInstance.inCheck();
        const isCapture = !!moveResult.captured;
        
        // Is castling if king moved more than 1 column
        const isCastle = moveResult.piece === "k" && Math.abs(from.charCodeAt(0) - to.charCodeAt(0)) > 1;

        if (isCastle) {
          playCastleSound();
        } else if (isCheck) {
          playCheckSound();
        } else if (isCapture) {
          playCaptureSound();
        } else {
          playMoveSound();
        }
      }

      // Record move into History ledger
      const moveRecord: MoveRecord = {
        san: moveResult.san,
        from,
        to,
        color: moveResult.color,
        piece: moveResult.piece,
        captured: moveResult.captured,
        fen: chessInstance.fen(),
      };

      setMoveHistory((prev) => [...prev, moveRecord]);

      // Handle Chess outcome status updates
      checkGameOverConditions();

      // Pass & play Auto-Rotation detail
      if (gameMode === "pass-play" && autoRotate) {
        setTimeout(() => {
          setIsFlipped((prev) => !prev);
        }, 600); // Smooth flip delay
      }

      forceSyncWithEngine();
    } catch (e) {
      console.error("Invalid move attempted", e);
    }
  };

  // Bot implementation turn move generator
  const makeBotMove = () => {
    if (chessInstance.isGameOver()) return;

    try {
      const bestMoveStr = findBestMove(chessInstance.fen(), botDifficulty);
      if (bestMoveStr) {
        const from = bestMoveStr.substring(0, 2);
        const to = bestMoveStr.substring(2, 4);
        const promotion = bestMoveStr.length > 4 ? bestMoveStr.substring(4, 5) : undefined;
        handleMove(from, to, promotion);
      }
    } catch (e) {
      console.error("Bot Move compilation failed", e);
    }
  };

  // Check Game Over States
  const checkGameOverConditions = () => {
    if (chessInstance.isCheckmate()) {
      setGameStatus("checkmate");
      const activeWinner = chessInstance.turn() === "w" ? "b" : "w"; // Checkmate means current turn lost
      setWinner(activeWinner);
      if (soundEnabled) {
        if (gameMode === "ai-bot") {
          activeWinner === "w" ? playVictorySound() : playDefeatSound();
        } else {
          playVictorySound();
        }
      }
    } else if (chessInstance.isStalemate()) {
      setGameStatus("stalemate");
      setWinner("draw");
      if (soundEnabled) playDefeatSound();
    } else if (chessInstance.isDraw()) {
      setGameStatus("draw");
      setWinner("draw");
      if (soundEnabled) playDefeatSound();
    }
  };

  // Fetch feedback via Server-side Proxy API
  const fetchCoachingFeedback = async () => {
    if (moveHistory.length === 0) return;
    
    setCommentary((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const latestMoveRecord = moveHistory[moveHistory.length - 1];
      const gameHistoryList = moveHistory.map((m) => m.san);

      const response = await fetch("/api/gemini/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fen: chessInstance.fen(),
          history: gameHistoryList,
          lastMove: latestMoveRecord.san,
          personality: coachPersonality,
          playerColor: turn,
        }),
      });

      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error || "Server feedback failure");
      }

      setCommentary({
        text: data.analysis,
        isLoading: false,
        error: null,
      });
    } catch (err: any) {
      console.error(err);
      setCommentary({
        text: "",
        isLoading: false,
        error: err.message || "Could not reach Gemini AI Grandmaster Coach.",
      });
    }
  };

  // Undo move implementation
  const handleUndo = () => {
    // If playing Bot, undo both White & Bot move
    if (gameMode === "ai-bot") {
      if (moveHistory.length < 2) return;
      chessInstance.undo();
      chessInstance.undo();
      setMoveHistory((prev) => prev.slice(0, -2));
      const secondLast = moveHistory[moveHistory.length - 3];
      setLastMove(secondLast ? { from: secondLast.from, to: secondLast.to } : null);
    } else {
      if (moveHistory.length < 1) return;
      chessInstance.undo();
      setMoveHistory((prev) => prev.slice(0, -1));
      const last = moveHistory[moveHistory.length - 2];
      setLastMove(last ? { from: last.from, to: last.to } : null);
    }

    // Set playing state back if undone from checkmate
    if (gameStatus !== "setup") {
      setGameStatus("playing");
      setWinner(null);
    }
    
    forceSyncWithEngine();
  };

  // Reset core states
  const handleReset = () => {
    const newChess = new Chess();
    setChessInstance(newChess);
    setGameStatus("setup");
    setWinner(null);
    setMoveHistory([]);
    setLastMove(null);
    setTurn("w");
    setCommentary({
      text: "",
      isLoading: false,
      error: null,
    });
    
    if (timerConfigMinutes > 0) {
      setWhiteTime(timerConfigMinutes * 60);
      setBlackTime(timerConfigMinutes * 60);
    }
    
    // Stop clocks
    if (clockIntervalRef.current) clearInterval(clockIntervalRef.current);
  };

  // Resignation action
  const handleResign = () => {
    if (gameStatus !== "playing") return;
    setGameStatus("resigned");
    const activeResignedWinner = turn === "w" ? "b" : "w";
    setWinner(activeResignedWinner);
    if (soundEnabled) playDefeatSound();
  };

  // Launch initial game setup
  const startGame = () => {
    setGameStatus("playing");
    if (timerConfigMinutes > 0) {
      setWhiteTime(timerConfigMinutes * 60);
      setBlackTime(timerConfigMinutes * 60);
      setTimerActive(true);
    }
  };

  return (
    <div id="chess-applet-root" className="min-h-screen bg-zinc-950 text-slate-100 flex flex-col font-sans">
      
      {/* Elegantly Polished Premium Navigation Header */}
      <header className="border-b border-zinc-800/60 bg-zinc-900/40 backdrop-blur-md sticky top-0 z-50 py-3.5 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-tr from-amber-600 to-amber-400 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/10">
              <Crown className="w-5 h-5 text-zinc-900 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-serif text-lg font-bold tracking-tight text-slate-50 flex items-center gap-1.5 leading-none">
                Chess
              </h1>
              <p className="text-[10px] text-zinc-400 tracking-wider uppercase font-mono mt-1">Interactive Arena & AI Grandmaster</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-xs">
            <div className="hidden sm:flex items-center gap-2 text-zinc-400 border border-zinc-800 bg-zinc-950/45 px-3 py-1.5 rounded-full font-mono text-[10px]">
              <BookOpen className="w-3.5 h-3.5 text-amber-500" />
              <span>FEN: {chessInstance.fen().substring(0, 22)}...</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Full-Stack Chess Board Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col lg:grid lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column / Center block: Chessboard Panel (takes 7 columns) */}
        <div id="grid-left-col" className="col-span-12 lg:col-span-7 flex flex-col gap-4 w-full items-center justify-center">
          
          {/* Active Player cards */}
          <div className="w-full max-w-[594px] flex items-center justify-between bg-zinc-900/30 border border-zinc-800/40 px-4 py-2.5 rounded-xl text-xs">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${isFlipped ? "bg-slate-50 border border-zinc-500" : "bg-zinc-900 border border-zinc-700"}`} />
              <span className="font-semibold text-zinc-300">
                {isFlipped ? "White Player (You)" : `Opponent (${gameMode === "ai-bot" ? `Computer Bot - ${botDifficulty}` : "Black"})`}
              </span>
            </div>
            {gameStatus === "playing" && (
              <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-mono font-medium animate-pulse">
                • {turn === (isFlipped ? "w" : "b") ? "THINKING" : "ACTIVE"}
              </span>
            )}
          </div>

          {/* Interactive Chess Board Component with Evaluation Slider */}
          <div className="w-full flex justify-center">
            <ChessBoard
              chess={chessInstance}
              boardTheme={boardTheme}
              isFlipped={isFlipped}
              onMove={handleMove}
              lastMove={lastMove}
              interactive={gameStatus === "playing" || gameStatus === "setup"}
            />
          </div>

          {/* Lower Active Player card */}
          <div className="w-full max-w-[594px] flex items-center justify-between bg-zinc-900/30 border border-zinc-800/40 px-4 py-2.5 rounded-xl text-xs">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${isFlipped ? "bg-zinc-900 border border-zinc-700" : "bg-slate-50 border border-zinc-500"}`} />
              <span className="font-semibold text-zinc-300">
                {isFlipped ? `Opponent (${gameMode === "ai-bot" ? `Computer Bot - ${botDifficulty}` : "Black"})` : "White Player (You)"}
              </span>
            </div>
            {gameStatus === "playing" && (
              <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded font-mono font-medium animate-pulse">
                • {turn === (isFlipped ? "b" : "w") ? "THINKING" : "ACTIVE"}
              </span>
            )}
          </div>

          {/* Welcome Dashboard Overlay on First Setup Turn */}
          {gameStatus === "setup" && (
            <div id="intro-setup-dashboard" className="w-full max-w-[594px] bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 p-6 rounded-2xl shadow-xl flex flex-col items-center text-center gap-4 animate-fade-in mt-2">
              <div className="w-12 h-12 bg-amber-500/15 rounded-full flex items-center justify-center text-amber-400">
                <Sparkles className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-100 mb-1">Interactive Chess Arena</h3>
                <p className="text-xs text-zinc-400 max-w-md leading-normal">
                  Configure your preferred game style, select an opponent, adjust the game clocks, and click start below to initiate play.
                </p>
              </div>
              <button
                id="btn-start-game"
                onClick={startGame}
                className="py-2.5 px-6 bg-amber-500 hover:bg-amber-600 text-zinc-950 rounded-xl text-sm font-bold shadow-lg shadow-amber-500/10 transition-colors flex items-center gap-2 mt-1"
              >
                <Play className="w-4 h-4 fill-zinc-950" /> Start Battle
              </button>
            </div>
          )}
        </div>

        {/* Right column: Controls & AI Coach Panels (takes 5 columns) */}
        <div id="grid-right-col" className="col-span-12 lg:col-span-5 flex flex-col gap-6 w-full">
          
          {/* Game Customizer and Controls Panel */}
          <ControlPanel
            mode={gameMode}
            setMode={setGameMode}
            difficulty={botDifficulty}
            setDifficulty={setBotDifficulty}
            boardTheme={boardTheme}
            setBoardTheme={setBoardTheme}
            isFlipped={isFlipped}
            setIsFlipped={setIsFlipped}
            autoRotate={autoRotate}
            setAutoRotate={setAutoRotate}
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
            timerActive={timerActive}
            whiteTime={whiteTime}
            blackTime={blackTime}
            timerConfigMinutes={timerConfigMinutes}
            setTimerConfigMinutes={setTimerConfigMinutes}
            turn={turn}
            status={gameStatus}
            winner={winner}
            moves={moveHistory}
            onUndo={handleUndo}
            onReset={handleReset}
            onResign={handleResign}
          />

          {/* AI Grandmaster Commentary / Moves Ledger Panel */}
          <CoachingPanel
            personality={coachPersonality}
            setPersonality={setCoachPersonality}
            commentary={commentary}
            onAskCoach={fetchCoachingFeedback}
            autoAnalyze={autoAnalyze}
            setAutoAnalyze={setAutoAnalyze}
            moves={moveHistory}
            activeColor={turn}
            gameActive={gameStatus === "playing" || gameStatus === "checkmate" || gameStatus === "resigned"}
          />

        </div>

      </main>

      {/* Modern, clean footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-6 px-6 text-center text-[11px] text-zinc-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-serif">Elegant full-stack Chess Arena with Gemini AI Coach</p>
          <p className="font-mono text-[10px]">Built with React, Vite, Tailwind v4 and Chess.js</p>
        </div>
      </footer>

    </div>
  );
}
