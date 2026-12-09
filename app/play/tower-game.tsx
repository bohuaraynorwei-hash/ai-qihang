"use client";

import { useEffect, useRef, useState } from "react";
import { generateMixed, type Question } from "@/lib/game";

const MAX_HP = 5;
const TOWER_EMOJI = ["🏗️", "🏠", "🏯", "🏰", "🗼", "🏔️", "🌋", "🏛️"];

export function TowerGame({ onExit }: { onExit: () => void }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [floor, setFloor] = useState(1);
  const [hp, setHp] = useState(MAX_HP);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [bestFloor, setBestFloor] = useState(1);
  const poolRef = useRef<Question[]>([]);

  useEffect(() => {
    setQuestions(generateMixed(200));
  }, []);

  // 题库快用完时补充
  useEffect(() => {
    if (questions.length > 0 && index + 5 >= questions.length && poolRef.current.length === 0) {
      poolRef.current = generateMixed(200);
    }
  }, [index, questions.length]);

  const q = questions[index];

  function choose(optionIdx: number) {
    if (revealed || !q) return;
    setSelected(optionIdx);
    setRevealed(true);
    const ok = optionIdx === q.answer;
    if (ok) {
      setTimeout(() => {
        setFloor((f) => {
          const nf = f + 1;
          setBestFloor((b) => Math.max(b, nf));
          return nf;
        });
        setIndex((i) => i + 1);
        setSelected(null);
        setRevealed(false);
      }, 900);
    } else {
      setHp((h) => {
        const nh = h - 1;
        if (nh <= 0) {
          setTimeout(() => setGameOver(true), 600);
        }
        return nh;
      });
    }
  }

  function nextAfterWrong() {
    setSelected(null);
    setRevealed(false);
    setIndex((i) => i + 1);
  }

  if (gameOver) {
    return (
      <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
        <div className="game-result">
          <div style={{ fontSize: 56 }}>🏔️</div>
          <h1 className="section-title">你爬到了第 {bestFloor} 层</h1>
          <p className="section-desc">从底层一路答上来，血尽于此。</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 22, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-primary" onClick={() => location.reload()}>重新爬塔</button>
            <button type="button" className="btn btn-ghost" onClick={onExit}>换游戏</button>
          </div>
        </div>
      </div>
    );
  }

  if (!q) return null;
  const towerEmoji = TOWER_EMOJI[Math.min(TOWER_EMOJI.length - 1, Math.floor((floor - 1) / 5))];

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 60 }}>
      <div className="game-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onExit}>✕ 退出</button>
        <div className="tower-floor">{towerEmoji} 第 {floor} 层</div>
        <div className="tower-hp">
          {Array.from({ length: MAX_HP }).map((_, i) => (
            <span key={i} className={i < hp ? "on" : ""}>▮</span>
          ))}
        </div>
      </div>

      <div className="game-stage-label">🏗️ 爬塔生存 · 每答对一题上一层，答错掉血</div>

      <div className="game-card" key={q.id}>
        <h2 className="game-prompt">{q.prompt}</h2>
        <div className="game-options">
          {q.options.map((opt, i) => {
            let cls = "game-option";
            if (revealed) {
              if (i === q.answer) cls += " correct";
              else if (i === selected) cls += " wrong";
              else cls += " dim";
            }
            return (
              <button key={i} type="button" className={cls} onClick={() => choose(i)} disabled={revealed}>
                <span className="game-option-letter">{String.fromCharCode(65 + i)}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {revealed && selected !== q.answer && (
          <div className="game-explain wrong">
            <div className="game-explain-head">❌ 掉血！</div>
            <p>{q.explanation}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={nextAfterWrong}>
              继续爬
            </button>
          </div>
        )}
        {revealed && selected === q.answer && (
          <div className="game-explain right">
            <div className="game-explain-head">✅ 上一层！</div>
            <p>{q.explanation}</p>
          </div>
        )}
      </div>
    </div>
  );
}
