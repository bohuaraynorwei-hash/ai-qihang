"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GAME_STAGES, type Question } from "@/lib/game";

const QUESTION_TIME = 5000; // 每题 5 秒
const MAX_MISS = 3;

function buildRapidQuestions(count = 40): Question[] {
  const pool = GAME_STAGES.flatMap((s) => s.concepts);
  const chosen = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
  return chosen.map((c) => {
    const stage = GAME_STAGES.find((s) => s.concepts.some((x) => x.term === c.term)) ?? GAME_STAGES[0];
    const wrong = pool.filter((x) => x.term !== c.term).sort(() => Math.random() - 0.5)[0];
    const isTrue = Math.random() < 0.5;
    return {
      id: `r${Math.random().toString(36).slice(2)}`,
      type: "truefalse" as const,
      prompt: `「${c.term}」= ${isTrue ? c.meaning : wrong.meaning}`,
      options: [],
      answer: isTrue ? 0 : 1,
      explanation: isTrue ? `对。「${c.term}」= ${c.meaning}` : `错。「${c.term}」= ${c.meaning}`,
      source: c.source,
      stageName: stage.name,
    };
  });
}

export function RapidGame({ onExit }: { onExit: () => void }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [miss, setMiss] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [phase, setPhase] = useState<"play" | "feedback" | "over">("play");
  const [lastCorrect, setLastCorrect] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setQuestions(buildRapidQuestions(40));
  }, []);

  useEffect(() => {
    if (phase !== "play" || questions.length === 0) return;
    setTimeLeft(QUESTION_TIME);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 100) {
          answer(false, true);
          return 0;
        }
        return t - 100;
      });
    }, 100);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, phase, questions.length]);

  const q = questions[index];

  const answer = useCallback(
    (choseTrue: boolean, timedOut = false) => {
      if (phase !== "play" || !q) return;
      if (timerRef.current) clearInterval(timerRef.current);
      const ok = (choseTrue ? 0 : 1) === q.answer;
      setLastCorrect(ok);
      setPhase("feedback");
      if (ok) {
        setScore((s) => s + 1);
        setStreak((s) => s + 1);
      } else {
        setStreak(0);
        setMiss((m) => m + 1);
      }
      setTimeout(() => {
        if (miss + (ok ? 0 : 1) >= MAX_MISS) {
          setPhase("over");
        } else if (index + 1 >= questions.length) {
          setPhase("over");
        } else {
          setIndex((i) => i + 1);
          setPhase("play");
        }
      }, timedOut ? 500 : 1200);
    },
    [phase, q, miss, index, questions.length]
  );

  if (phase === "over") {
    return (
      <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
        <div className="game-result">
          <div style={{ fontSize: 56 }}>⚡</div>
          <h1 className="section-title">答对 {score} 题</h1>
          <p className="section-desc">最高连击 {streak} 次 · 用掉 {miss} 次机会</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 22, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-primary" onClick={() => location.reload()}>再来一局</button>
            <button type="button" className="btn btn-ghost" onClick={onExit}>换游戏</button>
          </div>
        </div>
      </div>
    );
  }

  if (!q) return null;

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 60 }}>
      <div className="game-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onExit}>✕ 退出</button>
        <div className="game-stat-chip">⚡ 得分 {score}</div>
        <div className="game-stat-chip">🔥 {streak}</div>
      </div>

      <div className="game-stage-label">⚡ 快闪判断 · 对还是错？</div>

      <div className="rapid-card">
        <div className="rapid-timer" style={{ width: `${(timeLeft / QUESTION_TIME) * 100}%` }} />
        <h2 className="game-prompt" style={{ fontSize: "clamp(18px,2.4vw,23px)", textAlign: "center", margin: "24px 0" }}>
          {q.prompt}
        </h2>
        <div className="rapid-actions">
          <button
            type="button"
            className="rapid-btn yes"
            onClick={() => answer(true)}
            disabled={phase === "feedback"}
          >
            ✓ 对
          </button>
          <button
            type="button"
            className="rapid-btn no"
            onClick={() => answer(false)}
            disabled={phase === "feedback"}
          >
            ✗ 错
          </button>
        </div>

        {phase === "feedback" && (
          <div className={`game-explain${lastCorrect ? " right" : " wrong"}`} style={{ marginTop: 18 }}>
            <div className="game-explain-head">{lastCorrect ? "✅ 对！" : "❌ " + (timeLeft === 0 ? "超时了——" : "错了——")}</div>
            <p>{q.explanation}</p>
          </div>
        )}
      </div>
    </div>
  );
}
