import { Chess } from "chess.js";

// Piece values for static evaluation
const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-Square Tables (PSQT) to encourage pieces to take active squares
// Values are from white's perspective. For black, we mirror the indices.
const PAWN_TABLE = [
  [0,  0,  0,  0,  0,  0,  0,  0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5,  5, 10, 25, 25, 10,  5,  5],
  [0,  0,  0, 20, 20,  0,  0,  0],
  [5, -5,-10,  0,  0,-10, -5,  5],
  [5, 10, 10,-20,-20, 10, 10,  5],
  [0,  0,  0,  0,  0,  0,  0,  0]
];

const KNIGHT_TABLE = [
  [-50,-40,-30,-30,-30,-30,-40,-50],
  [-40,-20,  0,  0,  0,  0,-20,-40],
  [-30,  0, 10, 15, 15, 10,  0,-30],
  [-30,  5, 15, 20, 20, 15,  5,-30],
  [-30,  0, 15, 20, 20, 15,  0,-30],
  [-30,  5, 10, 15, 15, 10,  5,-30],
  [-40,-20,  0,  5,  5,  0,-20,-40],
  [-50,-40,-30,-30,-30,-30,-40,-50]
];

const BISHOP_TABLE = [
  [-20,-10,-10,-10,-10,-10,-10,-20],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-10,  0,  5, 10, 10,  5,  0,-10],
  [-10,  5,  5, 10, 10,  5,  5,-10],
  [-10,  0, 10, 10, 10, 10,  0,-10],
  [-10, 10, 10, 10, 10, 10, 10,-10],
  [-10,  5,  0,  0,  0,  0,  5,-10],
  [-20,-10,-10,-10,-10,-10,-10,-20]
];

const ROOK_TABLE = [
  [0,  0,  0,  0,  0,  0,  0,  0],
  [5, 10, 10, 10, 10, 10, 10,  5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [0,  0,  0,  5,  5,  0,  0,  0]
];

const QUEEN_TABLE = [
  [-20,-10,-10, -5, -5,-10,-10,-20],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-10,  0,  5,  5,  5,  5,  0,-10],
  [-5,  0,  5,  5,  5,  5,  0, -5],
  [0,  0,  5,  5,  5,  5,  0, -5],
  [-10,  5,  5,  5,  5,  5,  0,-10],
  [-10,  0,  5,  0,  0,  5,  0,-10],
  [-20,-10,-10, -5, -5,-10,-10,-20]
];

const KING_MIDDLEGAME_TABLE = [
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-20,-30,-30,-40,-40,-30,-30,-20],
  [-10,-20,-20,-20,-20,-20,-20,-10],
  [20, 20,  0,  0,  0,  0, 20, 20],
  [20, 30, 10,  0,  0, 10, 30, 20]
];

// Simple checker to distinguish middlegame vs endgame
export function isEndgame(chess: Chess): boolean {
  let majorPiecesCount = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; r++) {
      const square = board[r][c];
      if (square && square.type !== "p" && square.type !== "k") {
        majorPiecesCount++;
      }
    }
  }
  return majorPiecesCount <= 6;
}

// Full evaluation function of current chess board state
export function evaluateBoard(chess: Chess): number {
  let score = 0;
  const board = chess.board();
  
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const square = board[r][c];
      if (!square) continue;
      
      const type = square.type;
      const color = square.color;
      
      // Base material score
      let value = PIECE_VALUES[type] || 0;
      
      // Positional modifier
      let posValue = 0;
      const rowIdx = color === "w" ? r : 7 - r;
      const colIdx = color === "w" ? c : 7 - c;

      switch (type) {
        case "p":
          posValue = PAWN_TABLE[rowIdx][colIdx];
          break;
        case "n":
          posValue = KNIGHT_TABLE[rowIdx][colIdx];
          break;
        case "b":
          posValue = BISHOP_TABLE[rowIdx][colIdx];
          break;
        case "r":
          posValue = ROOK_TABLE[rowIdx][colIdx];
          break;
        case "q":
          posValue = QUEEN_TABLE[rowIdx][colIdx];
          break;
        case "k":
          posValue = KING_MIDDLEGAME_TABLE[rowIdx][colIdx];
          break;
      }
      
      const totalPieceVal = value + posValue;
      if (color === "w") {
        score += totalPieceVal;
      } else {
        score -= totalPieceVal;
      }
    }
  }
  
  return score;
}

// Minimax algorithm with alpha-beta pruning
function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean
): { score: number; move: any | null } {
  // Base case
  if (depth === 0 || chess.isGameOver()) {
    if (chess.isCheckmate()) {
      return {
        score: isMaximizing ? -Infinity + (5 - depth) : Infinity - (5 - depth),
        move: null,
      };
    }
    if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition()) {
      return { score: 0, move: null };
    }
    return { score: evaluateBoard(chess), move: null };
  }

  // Get all legal moves
  const moves = chess.moves({ verbose: true });
  
  // Sort moves to optimize alpha-beta pruning
  // Prioritize captures and checks
  moves.sort((a: any, b: any) => {
    let scoreA = 0;
    let scoreB = 0;
    if (a.captured) scoreA += PIECE_VALUES[a.captured] * 10 - PIECE_VALUES[a.piece];
    if (b.captured) scoreB += PIECE_VALUES[b.captured] * 10 - PIECE_VALUES[b.piece];
    if (a.san.includes("+")) scoreA += 50;
    if (b.san.includes("+")) scoreB += 50;
    return scoreB - scoreA;
  });

  let bestMove: any | null = null;

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const evaluation = minimax(chess, depth - 1, alpha, beta, false).score;
      chess.undo();
      
      if (evaluation > maxEval) {
        maxEval = evaluation;
        bestMove = move;
      }
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) {
        break; // beta cutoff
      }
    }
    return { score: maxEval, move: bestMove };
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move(move);
      const evaluation = minimax(chess, depth - 1, alpha, beta, true).score;
      chess.undo();
      
      if (evaluation < minEval) {
        minEval = evaluation;
        bestMove = move;
      }
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) {
        break; // alpha cutoff
      }
    }
    return { score: minEval, move: bestMove };
  }
}

// Compute the best move for a given difficulty and FEN
export function findBestMove(
  fen: string,
  difficulty: "easy" | "medium" | "hard"
): string | null {
  const chess = new Chess(fen);
  const moves = chess.moves({ verbose: true });
  
  if (moves.length === 0) return null;
  
  const activeColor = chess.turn(); // 'w' or 'b'
  const isMaximizing = activeColor === "w";

  // Easy mode: Depth 1 + random play
  if (difficulty === "easy") {
    // 25% chance of absolute random move, 75% chance of selecting the immediate best capture/pawn advancement
    if (Math.random() < 0.25) {
      const randIdx = Math.floor(Math.random() * moves.length);
      const chosen = moves[randIdx];
      return `${chosen.from}${chosen.to}${chosen.promotion || ""}`;
    }
    const result = minimax(chess, 1, -Infinity, Infinity, isMaximizing);
    const chosenMove = result.move || moves[0];
    return `${chosenMove.from}${chosenMove.to}${chosenMove.promotion || ""}`;
  }

  // Medium mode: Depth 2
  if (difficulty === "medium") {
    const result = minimax(chess, 2, -Infinity, Infinity, isMaximizing);
    const chosenMove = result.move || moves[0];
    return `${chosenMove.from}${chosenMove.to}${chosenMove.promotion || ""}`;
  }

  // Hard mode: Depth 3 with advanced positional evaluations
  // Highly competitive for recreational players
  const result = minimax(chess, 3, -Infinity, Infinity, isMaximizing);
  const chosenMove = result.move || moves[0];
  return `${chosenMove.from}${chosenMove.to}${chosenMove.promotion || ""}`;
}
