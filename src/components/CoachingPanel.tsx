import React, { useState } from "react";
import {
  Sparkles,
  RefreshCw,
  Clock,
  History,
  Shield,
  MessageCircleQuestion,
  HelpCircle
} from "lucide-react";
import { CoachPersonality, CoachCommentary, MoveRecord } from "../types";

interface CoachingPanelProps {
  personality: CoachPersonality;
  setPersonality: (p: CoachPersonality) => void;
  commentary: CoachCommentary;
  onAskCoach: () => void;
  autoAnalyze: boolean;
  setAutoAnalyze: (auto: boolean) => void;
  moves: MoveRecord[];
  activeColor: "w" | "b";
  gameActive: boolean;
}

export default function CoachingPanel({
  personality,
  setPersonality,
  commentary,
  onAskCoach,
  autoAnalyze,
  setAutoAnalyze,
  moves,
  activeColor,
  gameActive,
}: CoachingPanelProps) {
  const [activeTab, setActiveTab] = useState<"coach" | "ledger">("coach");

  // Custom witty, personality-matched loading phrases
  const getLoadingPhrase = () => {
    if (personality === "sarcastic") {
      const sarcasticLoading = [
        "Analyzing your magnificent blunders...",
        "Writing a formal complaint about that knight move...",
        "Consulting the wooden chess gods on your behalf...",
        "Bracing myself for the next positional mistake...",
        "Polishing my sarcasm...",
      ];
      return sarcasticLoading[Math.floor(Math.random() * sarcasticLoading.length)];
    }
    if (personality === "historian") {
      const historianLoading = [
        "Searching the 19th-century archives...",
        "Comparing your pawn structure to Fischer's famous matches...",
        "Uncovering parallels with Spassky's defense of 1972...",
        "Consulting classical theory of the Soviet School...",
      ];
      return historianLoading[Math.floor(Math.random() * historianLoading.length)];
    }
    return [
      "Analyzing position safety...",
      "Formulating an instructive plan...",
      "Drafting developmental suggestions...",
      "Looking for tactical motifs...",
    ][Math.floor(Math.random() * 4)];
  };

  const currentLoadingPhrase = commentary.isLoading ? getLoadingPhrase() : "";

  return (
    <div id="chess-coaching-panel-wrapper" className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xl flex flex-col gap-4 w-full h-[510px] select-none overflow-hidden">
      
      {/* Tab Selectors */}
      <div id="panel-tabs-navigation" className="flex border-b border-zinc-800 pb-2">
        <button
          id="tab-btn-coach"
          onClick={() => setActiveTab("coach")}
          className={`flex-1 pb-2 text-xs font-semibold tracking-wide border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === "coach"
              ? "border-amber-500 text-amber-500"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> AI Grandmaster Coach
        </button>
        <button
          id="tab-btn-ledger"
          onClick={() => setActiveTab("ledger")}
          className={`flex-1 pb-2 text-xs font-semibold tracking-wide border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === "ledger"
              ? "border-amber-500 text-amber-500"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <History className="w-3.5 h-3.5" /> Move Ledger
        </button>
      </div>

      {/* Tab 1: AI Grandmaster Coach */}
      {activeTab === "coach" && (
        <div id="ai-coach-content-view" className="flex-1 flex flex-col justify-between gap-4 h-full overflow-hidden">
          
          {/* Personality selector */}
          <div className="flex flex-col gap-1.5 shrink-0">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-amber-500/80" /> Coach Persona
            </span>
            <div className="grid grid-cols-3 gap-2 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
              {[
                { id: "mentor", label: "Wise Coach" },
                { id: "sarcastic", label: "Sarcastic Bot" },
                { id: "historian", label: "Historian" },
              ].map((p) => (
                <button
                  id={`btn-personality-${p.id}`}
                  key={p.id}
                  onClick={() => setPersonality(p.id as CoachPersonality)}
                  className={`py-1 text-[11px] rounded font-medium transition-all ${
                    personality === p.id
                      ? "bg-zinc-800 text-amber-400 font-bold shadow-sm"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Commentary Content Area */}
          <div className="flex-1 bg-zinc-950/60 border border-zinc-850 rounded-xl p-4 overflow-y-auto font-sans leading-relaxed text-sm text-zinc-300 scrollbar-thin">
            {commentary.isLoading ? (
              <div id="coach-loading-state" className="h-full flex flex-col items-center justify-center text-center p-6 gap-3 animate-pulse">
                <Sparkles className="w-8 h-8 text-amber-400 animate-spin duration-3000" />
                <p className="text-sm font-medium text-amber-300/90 italic">{currentLoadingPhrase}</p>
                <p className="text-[11px] text-zinc-500">Formulating deep chess commentary via Gemini...</p>
              </div>
            ) : commentary.error ? (
              <div id="coach-error-state" className="h-full flex flex-col items-center justify-center text-center p-6 gap-2">
                <MessageCircleQuestion className="w-8 h-8 text-red-500" />
                <p className="text-xs text-red-400 font-semibold">{commentary.error}</p>
                <p className="text-[10px] text-zinc-500">Make sure your GEMINI_API_KEY is configured correctly, or try triggering analysis again.</p>
                <button
                  id="btn-retry-coach"
                  onClick={onAskCoach}
                  className="mt-2 py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-xs rounded border border-zinc-700 text-zinc-300 font-medium transition-colors"
                >
                  Retry Analysis
                </button>
              </div>
            ) : commentary.text ? (
              <div id="coach-commentary-text" className="space-y-2 prose prose-invert max-w-none text-zinc-300">
                <p className="whitespace-pre-line text-sm break-words leading-relaxed font-sans font-light">
                  {commentary.text}
                </p>
              </div>
            ) : (
              <div id="coach-idle-state" className="h-full flex flex-col items-center justify-center text-center p-6 gap-2 text-zinc-500">
                <HelpCircle className="w-8 h-8 text-zinc-600" />
                <h5 className="font-serif font-semibold text-zinc-400 text-sm">Need a hint or strategic critique?</h5>
                <p className="text-[11px] max-w-xs text-zinc-500 leading-normal">
                  Toggle <strong className="text-zinc-400 font-bold">Auto-Analyze</strong> or click the analyze button after any move. The Coach will read the board and guide you!
                </p>
              </div>
            )}
          </div>

          {/* Action Row */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Auto Analyze Toggle */}
            <button
              id="btn-toggle-auto-analyze"
              onClick={() => setAutoAnalyze(!autoAnalyze)}
              className={`flex-1 py-2 px-3 text-xs rounded-lg border font-medium transition-all flex items-center justify-center gap-1.5 ${
                autoAnalyze
                  ? "bg-amber-500/10 border-amber-500/40 text-amber-400 font-semibold"
                  : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${autoAnalyze && "animate-spin duration-4000"}`} />
              Auto-Analyze: {autoAnalyze ? "On" : "Off"}
            </button>

            {/* Manual Ask Coach Button */}
            <button
              id="btn-trigger-analysis"
              onClick={onAskCoach}
              disabled={commentary.isLoading || !gameActive || moves.length === 0}
              className="flex-1 py-2 px-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:hover:bg-amber-500 text-zinc-900 rounded-lg text-xs font-semibold shadow-md flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" /> Analyze Move
            </button>
          </div>

        </div>
      )}

      {/* Tab 2: Move Ledger */}
      {activeTab === "ledger" && (
        <div id="move-ledger-view" className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-zinc-400 uppercase tracking-widest shrink-0 mb-2">
            <Clock className="w-3.5 h-3.5 text-amber-500/80" /> Play History ({moves.length} moves)
          </div>

          {/* Scrolling Move Pairs Ledger */}
          <div className="flex-1 bg-zinc-950/60 border border-zinc-850 rounded-xl p-3 overflow-y-auto scrollbar-thin">
            {moves.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center p-6 text-zinc-500 text-xs italic">
                No moves have been played yet. Let's make the first move!
              </div>
            ) : (
              <div className="grid grid-cols-12 gap-y-1 gap-x-2 text-xs font-mono text-zinc-300">
                {/* Headers */}
                <div className="col-span-2 text-zinc-500 font-bold border-b border-zinc-800 pb-1 uppercase tracking-wide">No.</div>
                <div className="col-span-5 text-zinc-500 font-bold border-b border-zinc-800 pb-1 uppercase tracking-wide">White</div>
                <div className="col-span-5 text-zinc-500 font-bold border-b border-zinc-800 pb-1 uppercase tracking-wide">Black</div>

                {/* Move groups (White & Black moves) */}
                {Array.from({ length: Math.ceil(moves.length / 2) }).map((_, idx) => {
                  const whiteMove = moves[idx * 2];
                  const blackMove = moves[idx * 2 + 1];
                  const moveNumber = idx + 1;

                  return (
                    <React.Fragment key={`move-pair-${moveNumber}`}>
                      <div className="col-span-2 py-1 text-zinc-500 font-bold">{moveNumber}.</div>
                      
                      {/* White move details */}
                      <div className="col-span-5 py-1 px-1 hover:bg-zinc-800 rounded transition-colors flex items-center gap-1">
                        <span className="font-bold text-zinc-300">{whiteMove.san}</span>
                        {whiteMove.captured && (
                          <span className="text-[9px] bg-red-950/35 border border-red-900/40 text-red-400 px-1 rounded transform scale-90 uppercase">
                            x{whiteMove.captured}
                          </span>
                        )}
                      </div>

                      {/* Black move details */}
                      <div className="col-span-5 py-1 px-1 hover:bg-zinc-800 rounded transition-colors flex items-center gap-1">
                        {blackMove ? (
                          <>
                            <span className="font-bold text-zinc-300">{blackMove.san}</span>
                            {blackMove.captured && (
                              <span className="text-[9px] bg-red-950/35 border border-red-900/40 text-red-400 px-1 rounded transform scale-90 uppercase">
                                x{blackMove.captured}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-zinc-600">...</span>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
