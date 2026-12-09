"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GAME_STAGES } from "@/lib/game";

interface Card {
  id: number;
  text: string;
  pairId: number;
  isTerm: boolean;
}

function buildCards(): Card[] {
  const pool = GAME_STAGES.flatMap((s) => s.concepts);
  const chosen = [...pool].sort(() => Math.random() - 0.5).slice(0, 6);
  const cards: Card[] = [];
  chosen.forEach((c, i) => {
    cards.push({ id: i * 2, text: c.term, pairId: i, isTerm: true });
    cards.push({ id: i * 2 + 1, text: c.meaning, pairId: i, isTerm: false });
  });
  return cards.sort(() => Math.random() - 0.5);
}

export function MemoryGame({ onExit }: { onExit: () => void }) {
  const cards = useMemo(buildCards, []);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const startRef = useRef(Date.now());
  const done = matched.size === cards.length;

  useEffect(() => {
    const t = setInterval(() => {
      if (!done) setSeconds(Math.floor((Date.now() - startRef.current) / 1000));
    }, 500);
    return () => clearInterval(t);
  }, [done]);

  function flip(id: number) {
    if (flipped.length >= 2 || flipped.includes(id) || matched.has(id)) return;
    const nf = [...flipped, id];
    setFlipped(nf);
    if (nf.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nf.map((x) => cards.find((c) => c.id === x)!);
      if (a.pairId === b.pairId) {
        setTimeout(() => {
          setMatched((prev) => new Set(prev).add(a.id).add(b.id));
          setFlipped([]);
        }, 350);
      } else {
        setTimeout(() => setFlipped([]), 850);
      }
    }
  }

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 60 }}>
      <div className="game-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onExit}>✕ 退出</button>
        <div className="game-stat-chip">🃏 翻牌 {moves} 次</div>
        <div className="game-stat-chip">⏱ {seconds}s</div>
      </div>

      <div className="game-stage-label">🃏 翻牌记忆 · 找出术语和它的解释</div>

      <div className="memory-grid">
        {cards.map((c) => {
          const isUp = flipped.includes(c.id) || matched.has(c.id);
          const isMatch = matched.has(c.id);
          return (
            <button
              key={c.id}
              type="button"
              className={`memory-card${isUp ? " up" : ""}${isMatch ? " matched" : ""}${c.isTerm ? " term" : " meaning"}`}
              onClick={() => flip(c.id)}
              disabled={isMatch}
            >
              <span className="memory-card-inner">{isUp ? c.text : "❓"}</span>
              {c.isTerm && <span className="memory-card-tag">术语</span>}
            </button>
          );
        })}
      </div>

      {done && (
        <div className="game-result" style={{ marginTop: 20 }}>
          <div style={{ fontSize: 48 }}>🎉</div>
          <h2 className="section-title">全部配对！</h2>
          <p className="section-desc">用了 {moves} 次翻牌 · {seconds} 秒</p>
          <button type="button" className="btn btn-primary" onClick={() => location.reload()}>再来一局</button>
          <button type="button" className="btn btn-ghost" onClick={onExit} style={{ marginLeft: 10 }}>换游戏</button>
        </div>
      )}

      <p className="section-desc" style={{ marginTop: 18, fontSize: 12.5 }}>
        提示：翻开的「术语」卡带小标签，和「解释」卡颜色不同。翻牌次数越少越好。
      </p>
    </div>
  );
}
