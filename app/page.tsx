"use client";

import { useRef, useState } from "react";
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
  const [fen, setFen] = useState(gameRef.current.fen());
  const [notice, setNotice] = useState("White to move");
  const [flipped, setFlipped] = useState(false);
  const [moveCount, setMoveCount] = useState(0);

  const playMove = (sourceSquare: string, targetSquare: string) => {
    try {
      const move = gameRef.current.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
      if (!move) return false;
      setFen(gameRef.current.fen());
      setMoveCount((n) => n + 1);
      setNotice(gameRef.current.isCheckmate() ? "Checkmate!" : gameRef.current.isDraw() ? "Draw" : gameRef.current.isCheck() ? "Check!" : gameRef.current.turn() === "w" ? "White to move" : "Black to move");
      return true;
    } catch { return false; }
  };

  const newGame = () => {
    gameRef.current = new Chess();
    setFen(gameRef.current.fen());
    setMoveCount(0);
    setNotice("White to move");
  };

  const undoMove = () => {
    const undone = gameRef.current.undo();
    if (!undone) return;
    setFen(gameRef.current.fen());
    setMoveCount((n) => Math.max(0, n - 1));
    setNotice(gameRef.current.isCheck() ? "Check!" : gameRef.current.turn() === "w" ? "White to move" : "Black to move");
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="CherryChess home"><span className="cherry-mark"><Talisman /></span><span>cherry<span className="brand-accent">chess</span></span></a>
        <span className="private-pill"><span className="pulse-dot"/> PRIVATE GAME</span>
      </header>

      <section className="play-area" id="play">
        <div className="player-strip">
          <div className="player"><div className="player-avatar kevin">K</div><div><strong>Kevin</strong><small>Black</small></div></div>
          <span className="turn-status">{notice}</span>
        </div>

        <div className="board-wrap">
          <Chessboard position={fen} boardOrientation={flipped ? "black" : "white"} onPieceDrop={playMove} arePiecesDraggable={!gameRef.current.isGameOver()} animationDuration={180} customBoardStyle={{ borderRadius: "8px", overflow: "hidden" }} customDarkSquareStyle={{ backgroundColor: "#79658d" }} customLightSquareStyle={{ backgroundColor: "#d7a078" }} boardWidth={640} />
        </div>

        <div className="player-strip bottom-player">
          <div className="player"><div className="player-avatar anna">A</div><div><strong>Anna <span className="you-tag">YOU</span></strong><small>White</small></div></div>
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
