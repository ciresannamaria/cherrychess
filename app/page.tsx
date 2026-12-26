"use client";

import { useRef, useState } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";

function Talisman() {\n  return <svg viewBox="0 0 120 90" role="img" aria-label="Controller pawn talisman" xmlns="http://www.w3.org/2000/svg"><path d="M20 35 Q12 34 8 48 L3 67 Q1 79 13 80 L34 72 Q60 82 86 72 L107 80 Q119 79 117 67 L112 48 Q108 34 100 35 L77 39 H43 Z" fill="#514064" stroke="#d99a68" strokeWidth="4" strokeLinejoin="round"/><path d="M23 47 V63 M15 55 H31" stroke="#d99a68" strokeWidth="6" strokeLinecap="round"/><circle cx="92" cy="50" r="4.5" fill="#e1ae80"/><circle cx="102" cy="60" r="4.5" fill="#e1ae80"/><circle cx="82" cy="60" r="4.5" fill="#e1ae80"/><circle cx="92" cy="70" r="4.5" fill="#e1ae80"/><path d="M53 39 C47 32 49 24 56 20 C63 16 70 21 70 28 C70 32 68 35 65 38 L74 55 Q78 59 72 62 H48 Q42 59 46 55 Z" fill="#d99a68" stroke="#f0c39a" strokeWidth="3" strokeLinejoin="round"/><path d="M60 10 L65 17 L72 14 L70 22 L77 26 L68 28 H52 L43 26 L50 22 L48 14 L55 17 Z" fill="#d99a68" stroke="#f0c39a" strokeWidth="2" strokeLinejoin="round"/></svg>;\n}\n\nexport default function Home() {
  const gameRef = useRef(new Chess());
  const [fen, setFen] = useState(gameRef.current.fen());
  const [moves, setMoves] = useState<string[]>([]);
  const [notice, setNotice] = useState("White to move");
  const [flipped, setFlipped] = useState(false);

  const playMove = (sourceSquare: string, targetSquare: string) => {
    try {
      const move = gameRef.current.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
      if (!move) return false;
      setFen(gameRef.current.fen());
      setMoves((prev) => [...prev, move.san]);
      setNotice(gameRef.current.isCheckmate() ? "Checkmate!" : gameRef.current.isDraw() ? "Draw game" : gameRef.current.isCheck() ? "Check!" : gameRef.current.turn() === "w" ? "White to move" : "Black to move");
      return true;
    } catch {
      return false;
    }
  };

  const newGame = () => {
    gameRef.current = new Chess();
    setFen(gameRef.current.fen());
    setMoves([]);
    setNotice("White to move");
  };

  const undoMove = () => {
    const undone = gameRef.current.undo();
    if (!undone) return;
    setFen(gameRef.current.fen());
    setMoves((prev) => prev.slice(0, -1));
    setNotice(gameRef.current.isCheck() ? "Check!" : gameRef.current.turn() === "w" ? "White to move" : "Black to move");
  };

  const pairedMoves = Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => ({
    number: i + 1,
    white: moves[i * 2],
    black: moves[i * 2 + 1],
  }));

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="CherryChess home"><span className="cherry-mark"><Talisman /></span><span>cherry<span className="brand-accent">chess</span></span></a>
        <nav className="nav-links"><a className="active" href="#play">Play</a><a href="#puzzles" onClick={(e) => {e.preventDefault(); setNotice("Puzzles are coming soon 🍒");}}>Puzzles</a><a href="#learn" onClick={(e) => {e.preventDefault(); setNotice("Lessons are coming soon 🍒");}}>Learn</a></nav>
        <div className="top-actions"><span className="private-pill"><span className="pulse-dot"/> PRIVATE ROOM</span><div className="avatar">A<span>+</span></div></div>
      </header>

      <section className="welcome">
        <div><p className="eyebrow">YOUR LITTLE CHESS CORNER</p><h1>One board. <span>Two minds.</span></h1><p className="subheading">A private place for Anna & Kevin to play, think, and have fun.</p></div>
        <div className="welcome-cherry" aria-hidden="true"><Talisman /></div>
      </section>

      <section className="play-layout" id="play">
        <div className="board-panel">
          <div className="player-row">
            <div className="player"><div className="player-avatar kevin">K</div><div><strong>Kevin</strong><small>Black · Your opponent</small></div></div>
            <span className="rating">♟ <b>—</b></span>
          </div>
          <div className="board-wrap">
            <Chessboard position={fen} boardOrientation={flipped ? "black" : "white"} onPieceDrop={playMove} arePiecesDraggable={!gameRef.current.isGameOver()} animationDuration={180} customBoardStyle={{ borderRadius: "8px", overflow: "hidden" }} customDarkSquareStyle={{ backgroundColor: "#79658d" }} customLightSquareStyle={{ backgroundColor: "#d7a078" }} boardWidth={560} />
          </div>
          <div className="player-row bottom-player">
            <div className="player"><div className="player-avatar anna">A</div><div><strong>Anna <span className="you-tag">YOU</span></strong><small>White · Ready to play</small></div></div>
            <span className="rating">♟ <b>—</b></span>
          </div>
        </div>

        <aside className="game-sidebar">
          <div className="game-card">
            <div className="card-heading"><div><p className="eyebrow">FRIENDLY MATCH</p><h2>Play together</h2></div><span className="mini-cherry">🍒</span></div>
            <div className="status-banner"><span className="status-icon">✦</span><div><strong>{notice}</strong><small>{gameRef.current.isGameOver() ? "This game has ended." : "Take your time. No clocks, no pressure."}</small></div></div>
            <div className="action-buttons"><button className="primary-button" onClick={newGame}>＋ New game</button><button className="secondary-button" onClick={undoMove} disabled={!moves.length}>↶ Undo</button></div>
            <button className="text-button" onClick={() => setFlipped((v) => !v)}>⇅ Flip board</button>
          </div>

          <div className="moves-card">
            <div className="moves-heading"><h3>Move history</h3><span>{moves.length} {moves.length === 1 ? "move" : "moves"}</span></div>
            {pairedMoves.length ? <div className="move-list"><div className="move-header"><span>#</span><span>WHITE</span><span>BLACK</span></div>{pairedMoves.map((pair) => <div className="move-line" key={pair.number}><span className="move-number">{pair.number}.</span><span>{pair.white}</span><span>{pair.black ?? "…"}</span></div>)}</div> : <div className="empty-moves"><span className="empty-icon">♞</span><p>Your game starts here</p><small>Make the first move on the board.</small></div>}
          </div>
          <div className="tip-card"><span>💡</span><p><strong>A little tip</strong><br/>You can move pieces directly on the board. Promotion is automatically set to a queen for now.</p></div>
        </aside>
      </section>

      <footer><span>🍒 <strong>CherryChess</strong> — made for two</span><span>Private · Cozy · Just us</span></footer>
    </main>
  );
}
