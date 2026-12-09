"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  GAME_STAGES,
  generateRound,
  isStageUnlocked,
  starsFor,
  type Question,
} from "@/lib/game";

const BEST_KEY = "aiqihang:game:best";

type Screen = "menu" | "playing" | "result";

function loadBest(): Record<number, number> {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
  } catch {
    return {};
  }
}

export default function PlayPage() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [stageId, setStageId] = useState(1);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [best, setBest] = useState<Record<number, number>>({});

  useEffect(() => {
    setBest(loadBest());
  }, []);

  const startStage = useCallback((id: number) => {
    setStageId(id);
    setQuestions(generateRound(id, 8));
    setIndex(0);
    setCorrect(0);
    setStreak(0);
    setBestStreak(0);
    setSelected(null);
    setRevealed(false);
    setScreen("playing");
  }, []);

  const stage = GAME_STAGES.find((s) => s.id === stageId) ?? GAME_STAGES[0];
  const q = questions[index];

  function choose(optionIdx: number) {
    if (revealed) return;
    setSelected(optionIdx);
    setRevealed(true);
    const ok = optionIdx === q.answer;
    if (ok) {
      setCorrect((c) => c + 1);
      setStreak((s) => {
        const ns = s + 1;
        setBestStreak((b) => Math.max(b, ns));
        return ns;
      });
    } else {
      setStreak(0);
    }
  }

  function next() {
    if (index + 1 >= questions.length) {
      // 结算
      const ratio = correct / questions.length;
      const prevBest = best[stageId] ?? 0;
      if (ratio > prevBest) {
        const nb = { ...best, [stageId]: ratio };
        setBest(nb);
        try {
          localStorage.setItem(BEST_KEY, JSON.stringify(nb));
        } catch {
          /* ignore */
        }
      }
      setScreen("result");
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setRevealed(false);
    }
  }

  // ------------------------------ 关卡选择 ------------------------------
  if (screen === "menu") {
    return (
      <div className="container" style={{ paddingTop: 36, paddingBottom: 60 }}>
        <div className="section-head" style={{ alignItems: "center" }}>
          <div>
            <div className="eyebrow">知识小游戏</div>
            <h1 className="section-title" style={{ fontSize: "clamp(24px,3vw,32px)" }}>
              边玩边记，比死记硬背牢
            </h1>
            <p className="section-desc">
              每关随机出题，选项每次都不一样——背板没用，得真懂。答错会告诉你「为什么错、正确该是什么」。
            </p>
          </div>
          <Link href="/learn" className="link-arrow">
            回学习路径 →
          </Link>
        </div>

        <div className="game-stages">
          {GAME_STAGES.map((s) => {
            const unlocked = isStageUnlocked(s.id, best);
            const ratio = best[s.id] ?? 0;
            const stars = ratio > 0 ? starsFor(ratio) : 0;
            return (
              <button
                key={s.id}
                type="button"
                className={`game-stage${unlocked ? "" : " locked"}`}
                onClick={() => unlocked && startStage(s.id)}
                disabled={!unlocked}
              >
                <span className="game-stage-emoji">{s.emoji}</span>
                <span className="game-stage-num">关卡 {s.id}</span>
                <span className="game-stage-name">{s.name}</span>
                <span className="game-stage-desc">{s.desc}</span>
                <span className="game-stage-stars">
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={n <= stars ? "on" : ""}>
                      ★
                    </span>
                  ))}
                </span>
                {!unlocked && <span className="game-stage-lock">🔒</span>}
              </button>
            );
          })}
        </div>

        <p className="section-desc" style={{ marginTop: 24, fontSize: 13 }}>
          规则很简单：每关 8 题，答对 ≥ 90% 三星，≥ 66% 两星。拿两星解锁下一关。
        </p>
      </div>
    );
  }

  // ------------------------------ 结算 ------------------------------
  if (screen === "result") {
    const ratio = correct / questions.length;
    const stars = starsFor(ratio);
    const msg =
      stars === 3
        ? "满分！这一关你吃透了。"
        : stars === 2
          ? "不错，还差一点就完美。"
          : "别灰心，答错的地方就是你要补的课。";
    return (
      <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
        <div className="game-result">
          <div className="game-result-stars">
            {[1, 2, 3].map((n) => (
              <span key={n} className={n <= stars ? "on" : ""} style={{ fontSize: 64 }}>
                ★
              </span>
            ))}
          </div>
          <h1 className="section-title" style={{ marginTop: 8 }}>{msg}</h1>
          <p className="section-desc">
            答对 {correct} / {questions.length} · 最高连击 {bestStreak} 次
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 22, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-primary" onClick={() => startStage(stageId)}>
              再玩一次
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setScreen("menu")}>
              回关卡
            </button>
            <Link href="/learn" className="btn btn-ghost">
              去补课
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------ 答题 ------------------------------
  const progress = (index + (revealed ? 1 : 0)) / questions.length;

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 60 }}>
      {/* 顶栏 */}
      <div className="game-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setScreen("menu")}>
          ✕ 退出
        </button>
        <div className="game-progress">
          <div className="game-progress-fill" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="game-streak" style={{ opacity: streak > 0 ? 1 : 0.35 }}>
          🔥 {streak}
        </div>
      </div>

      <div className="game-stage-label">
        {stage.emoji} 关卡 {stage.id} · {stage.name}
      </div>

      {/* 题目 */}
      <div className="game-card" key={q.id}>
        <div className="game-qnum">
          第 {index + 1} / {questions.length} 题
        </div>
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
              <button
                key={i}
                type="button"
                className={cls}
                onClick={() => choose(i)}
                disabled={revealed}
              >
                <span className="game-option-letter">{String.fromCharCode(65 + i)}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {/* 错误归因 / 正确反馈 */}
        {revealed && (
          <div className={`game-explain${selected === q.answer ? " right" : " wrong"}`}>
            <div className="game-explain-head">
              {selected === q.answer ? "✅ 答对了" : "❌ 再想想——问题出在这"}
            </div>
            <p>{q.explanation}</p>
            {selected !== q.answer && (
              <div className="game-explain-source">
                出自课程：<Link href={`/learn/${q.source}`}>去复习这课 →</Link>
              </div>
            )}
            <button type="button" className="btn btn-primary btn-sm" onClick={next} autoFocus>
              {index + 1 >= questions.length ? "看结果" : "下一题"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
