export type BoardThemeId = "classic" | "emerald" | "slate" | "walnut";

export interface BoardTheme {
  id: BoardThemeId;
  name: string;
  light: string;
  dark: string;
  highlight: string;
  legalDot: string;
  legalCapture: string;
  bgClass: string;
  accentClass: string;
}

export type GameMode = "pass-play" | "ai-bot";

export type BotDifficulty = "easy" | "medium" | "hard";

export type CoachPersonality = "mentor" | "sarcastic" | "historian";

export interface ChessTimer {
  white: number; // in seconds
  black: number; // in seconds
}

export type GameStateStatus = "setup" | "playing" | "checkmate" | "stalemate" | "draw" | "resigned" | "timeout";

export interface MoveRecord {
  san: string;
  from: string;
  to: string;
  color: "w" | "b";
  piece: string;
  captured?: string;
  fen: string;
}

export interface CoachCommentary {
  text: string;
  isLoading: boolean;
  error: string | null;
}
