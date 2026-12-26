"use client";

import { useEffect, useRef, useState } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";

function Talisman() {
  return (
    <svg viewBox="0 0 120 108" role="img" aria-label="Cherry controller pawn talisman" xmlns="http://www.w3.org/2000/svg">
      <path d="M27 42 C16 38 9 45 7 56 L3 76 C1 88 12 94 24 88 L39 81 Q60 91 81 81 L96 88 C108 94 119 88 117 76 L113 56 C111 45 104 38 93 42 L78 48 H42 Z" fill="#514064" stroke="#d7a078" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M25 55 V71 M17 63 H33" stroke="#d7a078" strokeWidth="5.5" strokeLinecap="round"/>
      <circle cx="92" cy="56" r="4.5" fill="#d7a078"/><circle cx="102" cy="65" r="4.5" fill="#d7a078"/><circle cx="82" cy="65" r="4.5" fill="#d7a078"/><circle cx="92" cy="74" r="4.5" fill="#d7a078"/>
      <path d="M48 46 C45 39 48 34 54 31 L66 31 C72 34 75 39 72 46 L78 63 Q80 68 73 70 H47 Q40 68 42 63 Z" fill="#d7a078" stroke="#f0c39a" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M60 13 C48 13 40 22 42 32 C44 41 52 46 60 46 C68 46 76 41 78 32 C80 22 72 13 60 13 Z" fill="#79658d" stroke="#b6a0cc" strokeWidth="3"/>
      <path d="M60 15 C57 6 65 4 69 2" fill="none" stroke="#d7a078" strokeWidth="4" strokeLinecap="round"/><path d="M65 7 Q77 2 82 11 Q73 18 65 7 Z" fill="#d7a078" stroke="#f0c39a" strokeWidth="2"/>
    </svg>
  );
}

export default function Home() {
  const gameRef = useRef(new Chess());
  const engineRef = useRef<Worker | null>(null);
  const engineReadyRef = useRef(false);
  const [fen, setFen] = useState(gameRef.current.fen());
  const [notice, setNotice] = useState("White to move");
  const [flipped, setFlipped] = useState(false);
  const [moveCount, setMoveCount] = useState(0);
  const [mode, setMode] = useState<"local" | "computer">("local");
  const [humanColor, setHumanColor] = useState<"w" | "b">("w");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [engineStatus, setEngineStatus] = useState("Engine loading…");
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);

  useEffect(() => {
    let worker: Worker;
    try {
      // Load the engine script inside a blob worker and pass the matching WASM URL
      // in the worker URL hash; Stockfish's Emscripten loader reads this location.
      const engineBase = "https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/stockfish-19-lite-single";
      const workerCode = `importScripts("${engineBase}.js");`;
      const workerBlobUrl = URL.createObjectURL(new Blob([workerCode], { type: "text/javascript" }));
      worker = new Worker(`${workerBlobUrl}#${encodeURIComponent(`${engineBase}.wasm`)}`);
      engineRef.current = worker;
      worker.onmessage = (event: MessageEvent) => {
        const line = String(event.data ?? "");
        if (line === "uciok") { worker.postMessage("isready"); setEngineStatus("Stockfish initializing…"); }
        if (line === "readyok") {
          engineReadyRef.current = true;
          setEngineStatus("Stockfish ready");
        }
        if (line.startsWith("bestmove ")) {
          const bestMove = line.split(/\s+/)[1];
          if (!bestMove || bestMove === "(none)") {
            setNotice(gameRef.current.isCheckmate() ? "Checkmate!" : "Draw");
            return;
          }
          try {
            gameRef.current.move({ from: bestMove.slice(0, 2), to: bestMove.slice(2, 4), promotion: bestMove[4] || "q" });
            syncGame();
          } catch { setNotice("Engine move could not be applied"); }
        }
      };
      worker.onerror = () => setEngineStatus("Engine failed to load — please refresh and try again");
      worker.postMessage("uci");
    } catch {
      setEngineStatus("Engine failed to load");
    }
    return () => { worker?.terminate(); engineRef.current = null; engineReadyRef.current = false; };
    // Engine worker is initialized once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncGame = () => {
    setFen(gameRef.current.fen());
    setMoveCount(gameRef.current.history().length);
    setNotice(gameRef.current.isCheckmate() ? "Checkmate!" : gameRef.current.isDraw() ? "Draw" : gameRef.current.isCheck() ? "Check!" : gameRef.current.turn() === "w" ? "White to move" : "Black to move");
  };

  const requestEngineMove = () => {
    const engine = engineRef.current;
    if (!engineReadyRef.current) { setNotice("Computer engine is not ready yet"); return; }
    if (!engine || gameRef.current.isGameOver()) return;
    const depth = difficulty === "easy" ? 5 : difficulty === "medium" ? 10 : 14;
    engine.postMessage(`position fen ${gameRef.current.fen()}`);
    engine.postMessage(`go depth ${depth}`);
    setNotice("Stockfish is thinking…");
  };

  const playMove = (sourceSquare: string, targetSquare: string) => {
    if (gameRef.current.isGameOver() || (mode === "computer" && gameRef.current.turn() !== humanColor)) return false;
    try {
      const move = gameRef.current.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
      if (!move) return false;
      syncGame();
      if (mode === "computer" && !gameRef.current.isGameOver()) window.setTimeout(requestEngineMove, 150);
      return true;
    } catch { return false; }
  };

  
  const handleSquareClick = (square: string) => {
    if (gameRef.current.isGameOver() || (mode === "computer" && gameRef.current.turn() !== humanColor)) return;
    const clickedPiece = gameRef.current.get(square as any);
    if (selectedSquare) {
      if (selectedSquare === square) { setSelectedSquare(null); return; }
      const moved = playMove(selectedSquare, square);
      if (moved) { setSelectedSquare(null); return; }
      if (clickedPiece && clickedPiece.color === gameRef.current.turn()) { setSelectedSquare(square); return; }
      setSelectedSquare(null);
      return;
    }
    if (clickedPiece && clickedPiece.color === gameRef.current.turn()) setSelectedSquare(square);
  };

  const newGame = () => {
    gameRef.current = new Chess();
    setFen(gameRef.current.fen());
    setMoveCount(0);
    setNotice("White to move");
    setSelectedSquare(null);
    if (mode === "computer" && humanColor === "b") window.setTimeout(requestEngineMove, 250);
  };

  const undoMove = () => {
    if (mode === "computer") {
      gameRef.current.undo();
      if (gameRef.current.history().length) gameRef.current.undo();
    } else gameRef.current.undo();
    syncGame();
  };

  const changeMode = (nextMode: "local" | "computer") => {
    setMode(nextMode);
    newGame();
  };

  const changeHumanColor = (color: "w" | "b") => {
    setHumanColor(color);
    setFlipped(color === "b");
    gameRef.current = new Chess();
    setFen(gameRef.current.fen());
    setMoveCount(0);
    setNotice("White to move");
    setSelectedSquare(null);
    if (mode === "computer" && color === "b") window.setTimeout(requestEngineMove, 250);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="CherryChess home"><span className="cherry-mark"><Talisman /></span><span>cherry<span className="brand-accent">chess</span></span></a>
        <span className="private-pill"><span className="pulse-dot"/> PRIVATE GAME</span>
      </header>

      <section className="play-area" id="play">
        <div className="mode-controls">
          <button className={mode === "local" ? "mode-button active" : "mode-button"} onClick={() => changeMode("local")}>Two players</button>
          <button className={mode === "computer" ? "mode-button active" : "mode-button"} onClick={() => changeMode("computer")}>Play computer</button>
          {mode === "computer" && <>
            <label className="mode-label">You play
              <select value={humanColor} onChange={(e) => changeHumanColor(e.target.value as "w" | "b")}>
                <option value="w">White</option><option value="b">Black</option>
              </select>
            </label>
            <label className="mode-label">Level
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as "easy" | "medium" | "hard")}>
                <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
              </select>
            </label>
          </>}
        </div>
        {mode === "computer" && <div className="engine-status">{engineStatus}</div>}
        <div className="player-strip">
          <div className="player"><div className="player-avatar kevin">{mode === "computer" ? "SF" : "K"}</div><div><strong>{mode === "computer" ? "Stockfish" : "Kevin"}</strong><small>{mode === "computer" ? (humanColor === "w" ? "Black · Computer" : "White · Computer") : "Black"}</small></div></div>
          <span className="turn-status">{notice}</span>
        </div>

        <div className="board-wrap">
          <Chessboard position={fen} boardOrientation={flipped ? "black" : "white"} onPieceDrop={playMove} onSquareClick={handleSquareClick} customSquareStyles={legalTargetStyles} arePiecesDraggable={!gameRef.current.isGameOver() && (mode === "local" || gameRef.current.turn() === humanColor)} animationDuration={180} customBoardStyle={{ borderRadius: "8px", overflow: "hidden" }} customDarkSquareStyle={{ backgroundColor: "#79658d" }} customLightSquareStyle={{ backgroundColor: "#d7a078" }} boardWidth={640} />
        </div>

        <div className="player-strip bottom-player">
          <div className="player"><div className="player-avatar anna">A</div><div><strong>{mode === "computer" ? "You" : "Anna"} <span className="you-tag">YOU</span></strong><small>{mode === "computer" ? (humanColor === "w" ? "White · Player" : "Black · Player") : "White"}</small></div></div>
          <span className="turn-status">{moveCount} {moveCount === 1 ? "move" : "moves"}</span>
        </div>

        <div className="game-controls">
          <button className="primary-button" onClick={newGame}>＋ New game</button>
          <button className="secondary-button" onClick={undoMove} disabled={!moveCount}>↶ Undo</button>
          <button className="secondary-button" onClick={() => setFlipped((v) => !v)}>⇅ Flip board</button>
        </div>
      </section>
      <footer><span><Talisman /> <strong>CherryChess</strong></span><span>Made for Anna & Kevin</span></footer>
    </main>
  );
}
