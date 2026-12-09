"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  GAME_STAGES,
  generateMixed,
  generateRound,
  isStageUnlocked,
  starsFor,
  type Question,
} from "@/lib/game";
import { MemoryGame } from "./memory-game";
import { RapidGame } from "./rapid-game";
import { TowerGame } from "./tower-game";
import { StudioGame } from "./studio-game";

const BEST_KEY = "aiqihang:game:best";
const TIME_SECONDS = 90;
const ENDLESS_LIVES = 3;

type Screen = "menu" | "playing" | "result";
type Mode = "story" | "time" | "endless";
type Arcade = "memory" | "rapid" | "tower" | "studio";

function loadBest(): Record<number, number> {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
  } catch {
    return {};
  }
}

export default function PlayPage() {
  const [arcade, setArcade] = useState<Arcade | null>(null);
  const [screen, setScreen] = useState<Screen>("menu");
  const [mode, setMode] = useState<Mode>("story");
  const [stageId, setStageId] = useState(1);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [best, setBest] = useState<Record<number, number>>({});

  // 限时模式
  const [timeLeft, setTimeLeft] = useState(TIME_SECONDS);
  // 无尽模式
  const [lives, setLives] = useState(ENDLESS_LIVES);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setBest(loadBest());
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  function startStory(id: number) {
    setMode("story");
    setStageId(id);
    setQuestions(generateRound(id, 8));
    resetRound();
    setScreen("playing");
  }

  function startTime() {
    setMode("time");
    setStageId(0);
    setQuestions(generateMixed(40));
    resetRound();
    setTimeLeft(TIME_SECONDS);
    startCountdown();
    setScreen("playing");
  }

  function startEndless() {
    setMode("endless");
    setStageId(0);
    setQuestions(generateMixed(200));
    resetRound();
    setLives(ENDLESS_LIVES);
    setScreen("playing");
  }

  function resetRound() {
    setIndex(0);
    setCorrect(0);
    setStreak(0);
    setBestStreak(0);
    setSelected(null);
    setRevealed(false);
    stopTimer();
  }

  function startCountdown() {
    stopTimer();
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          stopTimer();
          finishTime();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }

  const stage = GAME_STAGES.find((s) => s.id === stageId);
  const q = questions[index];

  /** 普通题（choice/truefalse）回答 */
  function choose(optionIdx: number) {
    if (revealed || !q) return;
    setSelected(optionIdx);
    setRevealed(true);
    const ok = optionIdx === q.answer;
    onAnswer(ok);
  }

  /** 配对/排序题完成后回调（这些题最终都会做对，但过程可能试错） */
  function onComplexDone(hadErrors: boolean) {
    if (revealed || !q) return;
    setRevealed(true);
    onAnswer(!hadErrors);
  }

  function onAnswer(ok: boolean) {
    if (ok) {
      setCorrect((c) => c + 1);
      setStreak((s) => {
        const ns = s + 1;
        setBestStreak((b) => Math.max(b, ns));
        return ns;
      });
      if (mode === "time") setTimeLeft((t) => Math.min(TIME_SECONDS, t + 2));
    } else {
      setStreak(0);
      if (mode === "time") setTimeLeft((t) => Math.max(0, t - 3));
      if (mode === "endless") setLives((l) => l - 1);
    }
  }

  function finishTime() {
    setScreen("result");
  }

  function next() {
    if (!q) return;
    if (mode === "endless" && lives <= 0) {
      setScreen("result");
      return;
    }
    if (index + 1 >= questions.length) {
      // 闯关结算：存最佳
      if (mode === "story") {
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
      }
      setScreen("result");
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setRevealed(false);
    }
  }

  // ------------------------------ 街机游戏 ------------------------------
  if (arcade === "memory") return <MemoryGame onExit={() => setArcade(null)} />;
  if (arcade === "rapid") return <RapidGame onExit={() => setArcade(null)} />;
  if (arcade === "tower") return <TowerGame onExit={() => setArcade(null)} />;
  if (arcade === "studio") return <StudioGame onExit={() => setArcade(null)} />;

  // ------------------------------ 关卡 / 模式选择 ------------------------------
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
              七种玩法、五种题型，题库 120 张卡、每次随机抽——背板没用，得真懂。答错给归因 + 直达课程。
            </p>
          </div>
          <Link href="/learn" className="link-arrow">
            回学习路径 →
          </Link>
        </div>

        {/* 游戏类型入口 */}
        <div className="game-modes">
          <button type="button" className="game-mode mode-studio" onClick={() => setArcade("studio")}>
            <span className="game-mode-emoji">🏢</span>
            <span className="game-mode-name">模拟经营</span>
            <span className="game-mode-desc">卡牌三选一搭流程，让一款游戏成功上线</span>
          </button>
          <button type="button" className="game-mode mode-memory" onClick={() => setArcade("memory")}>
            <span className="game-mode-emoji">🃏</span>
            <span className="game-mode-name">翻牌记忆</span>
            <span className="game-mode-desc">翻卡片找「术语↔解释」配对，考验记性</span>
          </button>
          <button type="button" className="game-mode mode-rapid" onClick={() => setArcade("rapid")}>
            <span className="game-mode-emoji">⚡</span>
            <span className="game-mode-name">快闪判断</span>
            <span className="game-mode-desc">5 秒一题，快速点「对/错」，拼反应</span>
          </button>
          <button type="button" className="game-mode mode-tower" onClick={() => setArcade("tower")}>
            <span className="game-mode-emoji">🏗️</span>
            <span className="game-mode-name">爬塔生存</span>
            <span className="game-mode-desc">答对上一层，答错掉血，看能爬多高</span>
          </button>
          <button type="button" className="game-mode mode-time" onClick={startTime}>
            <span className="game-mode-emoji">⏱️</span>
            <span className="game-mode-name">限时挑战</span>
            <span className="game-mode-desc">90 秒快问快答，答对加时、答错扣时，全库抽题</span>
          </button>
          <button type="button" className="game-mode mode-endless" onClick={startEndless}>
            <span className="game-mode-emoji">♾️</span>
            <span className="game-mode-name">无尽模式</span>
            <span className="game-mode-desc">连续答题，3 次答错结束，挑战最长连击</span>
          </button>
        </div>

        <h2 className="section-title" style={{ fontSize: 20, marginTop: 34 }}>
          🎯 闯关模式 · 按课程分 6 关
        </h2>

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
                onClick={() => unlocked && startStory(s.id)}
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
          规则：每关 8 题（含配对、排序），答对 ≥ 90% 三星，≥ 66% 两星。拿两星解锁下一关。
        </p>
      </div>
    );
  }

  // ------------------------------ 结算 ------------------------------
  if (screen === "result") {
    if (mode === "time") {
      return (
        <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
          <div className="game-result">
            <div style={{ fontSize: 56 }}>⏱️</div>
            <h1 className="section-title" style={{ marginTop: 8 }}>时间到！</h1>
            <p className="section-desc">
              答对 <strong>{correct}</strong> 题 · 最高连击 {bestStreak} 次
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 22, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-primary" onClick={startTime}>再来一局</button>
              <button type="button" className="btn btn-ghost" onClick={() => setScreen("menu")}>回菜单</button>
            </div>
          </div>
        </div>
      );
    }

    if (mode === "endless") {
      return (
        <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
          <div className="game-result">
            <div style={{ fontSize: 56 }}>♾️</div>
            <h1 className="section-title" style={{ marginTop: 8 }}>
              连击 {bestStreak} 次！
            </h1>
            <p className="section-desc">
              共答对 {correct} 题，用掉了 {ENDLESS_LIVES - lives} 条命
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 22, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-primary" onClick={startEndless}>再来一局</button>
              <button type="button" className="btn btn-ghost" onClick={() => setScreen("menu")}>回菜单</button>
            </div>
          </div>
        </div>
      );
    }

    const ratio = correct / questions.length;
    const stars = starsFor(ratio);
    const msg =
      stars === 3 ? "满分！这一关你吃透了。" : stars === 2 ? "不错，还差一点就完美。" : "别灰心，答错的地方就是你要补的课。";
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
          <p className="section-desc">答对 {correct} / {questions.length} · 最高连击 {bestStreak} 次</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 22, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-primary" onClick={() => startStory(stageId)}>再玩一次</button>
            <button type="button" className="btn btn-ghost" onClick={() => setScreen("menu")}>回关卡</button>
            <Link href="/learn" className="btn btn-ghost">去补课</Link>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------ 答题 ------------------------------
  if (!q) return null;
  const progress = (index + (revealed ? 1 : 0)) / questions.length;

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 60 }}>
      <div className="game-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setScreen("menu")}>
          ✕ 退出
        </button>
        {mode === "time" ? (
          <div className={`game-timer${timeLeft <= 15 ? " low" : ""}`}>⏱ {timeLeft}s</div>
        ) : mode === "endless" ? (
          <div className="game-lives">{"❤️".repeat(Math.max(0, lives))}</div>
        ) : (
          <div className="game-progress">
            <div className="game-progress-fill" style={{ width: `${progress * 100}%` }} />
          </div>
        )}
        <div className="game-streak" style={{ opacity: streak > 0 ? 1 : 0.35 }}>
          🔥 {streak}
        </div>
      </div>

      <div className="game-stage-label">
        {mode === "time" ? "⏱ 限时挑战" : mode === "endless" ? "♾ 无尽模式" : `${stage?.emoji} 关卡 ${stage?.id} · ${stage?.name}`}
        {mode !== "story" && <span style={{ marginLeft: 10 }}>第 {index + 1} 题</span>}
      </div>

      <div className="game-card" key={q.id}>
        {q.type === "match" ? (
          <MatchQuiz question={q} onDone={onComplexDone} revealed={revealed} />
        ) : q.type === "order" ? (
          <OrderQuiz question={q} onDone={onComplexDone} revealed={revealed} />
        ) : (
          <>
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
                  <button key={i} type="button" className={cls} onClick={() => choose(i)} disabled={revealed}>
                    <span className="game-option-letter">{String.fromCharCode(65 + i)}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {revealed && (
          <div className={`game-explain${selected === q.answer || q.type === "match" || q.type === "order" ? " right" : " wrong"}`}>
            <div className="game-explain-head">
              {selected === q.answer || q.type === "match" || q.type === "order" ? "✅ 完成" : "❌ 再想想——问题出在这"}
            </div>
            <p>{q.explanation}</p>
            <div className="game-explain-source">
              出自课程：<Link href={`/learn/${q.source}`}>去复习这课 →</Link>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={next} autoFocus>
              {index + 1 >= questions.length || (mode === "endless" && lives <= 0) ? "看结果" : "下一题"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 配对题
// ---------------------------------------------------------------------------

function MatchQuiz({
  question,
  onDone,
  revealed,
}: {
  question: Question;
  onDone: (hadErrors: boolean) => void;
  revealed: boolean;
}) {
  const [selLeft, setSelLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [hadErrors, setHadErrors] = useState(false);
  const [flashWrong, setFlashWrong] = useState<number | null>(null);
  const doneRef = useRef(false);

  const left = question.matchLeft ?? [];
  const right = question.matchRight ?? [];
  const correct = question.matchCorrect ?? [];

  function clickLeft(i: number) {
    if (revealed || matched.has(i)) return;
    setSelLeft(i);
  }

  function clickRight(j: number) {
    if (revealed || selLeft === null) return;
    const expect = correct[selLeft];
    if (j === expect) {
      const nm = new Set(matched);
      nm.add(selLeft);
      setMatched(nm);
      setSelLeft(null);
      if (nm.size >= left.length && !doneRef.current) {
        doneRef.current = true;
        setTimeout(() => onDone(hadErrors), 350);
      }
    } else {
      setHadErrors(true);
      setFlashWrong(j);
      setSelLeft(null);
      setTimeout(() => setFlashWrong(null), 400);
    }
  }

  return (
    <>
      <div className="game-qnum">配对题 · 点左边术语，再点右边解释</div>
      <h2 className="game-prompt">{question.prompt}</h2>
      <div className="game-match">
        <div className="game-match-col">
          {left.map((t, i) => {
            const done = matched.has(i);
            const sel = selLeft === i;
            return (
              <button
                key={i}
                type="button"
                className={`game-match-item${done ? " done" : ""}${sel ? " sel" : ""}`}
                onClick={() => clickLeft(i)}
                disabled={done || revealed}
              >
                {t}
              </button>
            );
          })}
        </div>
        <div className="game-match-col">
          {right.map((m, j) => {
            const done = correct.some((c, li) => c === j && matched.has(li));
            const flash = flashWrong === j;
            return (
              <button
                key={j}
                type="button"
                className={`game-match-item${done ? " done" : ""}${flash ? " flash" : ""}`}
                onClick={() => clickRight(j)}
                disabled={done || revealed}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// 排序题
// ---------------------------------------------------------------------------

function OrderQuiz({
  question,
  onDone,
  revealed,
}: {
  question: Question;
  onDone: (hadErrors: boolean) => void;
  revealed: boolean;
}) {
  const items = question.orderItems ?? [];
  const correct = question.orderCorrect ?? [];
  const [clicked, setClicked] = useState<number[]>([]);
  const [hadErrors, setHadErrors] = useState(false);
  const [flash, setFlash] = useState<number | null>(null);
  const doneRef = useRef(false);

  function clickItem(i: number) {
    if (revealed || clicked.includes(i)) return;
    const expect = correct[clicked.length];
    if (i === expect) {
      const nc = [...clicked, i];
      setClicked(nc);
      if (nc.length >= items.length && !doneRef.current) {
        doneRef.current = true;
        setTimeout(() => onDone(hadErrors), 350);
      }
    } else {
      setHadErrors(true);
      setFlash(i);
      setTimeout(() => setFlash(null), 400);
    }
  }

  return (
    <>
      <div className="game-qnum">排序题 · 按正确顺序依次点击</div>
      <h2 className="game-prompt">{question.prompt}</h2>
      <div className="game-order">
        {items.map((it, i) => {
          const pos = clicked.indexOf(i);
          const done = pos >= 0;
          const flashing = flash === i;
          return (
            <button
              key={i}
              type="button"
              className={`game-order-item${done ? " done" : ""}${flashing ? " flash" : ""}`}
              onClick={() => clickItem(i)}
              disabled={done || revealed}
            >
              <span className="game-order-num">{done ? pos + 1 : "·"}</span>
              <span>{it}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
