"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AI_TOOL_LEVEL_INTERVAL,
  AI_TOOLS,
  drawCards,
  drawTools,
  meetsRequirement,
  RARITY_LABEL,
  SKILL_CARDS,
  STAT_EMOJI,
  STAT_LABEL,
  starsForRounds,
  sumStats,
  TASKS,
  XP_PER_LEVEL,
  type AITool,
  type SkillCard,
  type StatKey,
} from "@/lib/studio";

type Phase = "pick" | "tool" | "done";

export function StudioGame({ onExit }: { onExit: () => void }) {
  const [owned, setOwned] = useState<SkillCard[]>([]);
  const [tools, setTools] = useState<AITool[]>([]);
  const [taskIndex, setTaskIndex] = useState(0);
  const [level, setLevel] = useState(1);
  const [exp, setExp] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [draw, setDraw] = useState<SkillCard[]>([]);
  const [toolDraw, setToolDraw] = useState<AITool[]>([]);
  const [phase, setPhase] = useState<Phase>("pick");

  const stats = useMemo(() => sumStats([...owned, ...tools]), [owned, tools]);
  const task = TASKS[taskIndex];
  const progress = taskIndex * 10;
  const ownedIds = useMemo(
    () => new Set([...owned.map((c) => c.id), ...tools.map((t) => t.id)]),
    [owned, tools]
  );

  // 生成三张卡
  useEffect(() => {
    if (phase === "pick" && draw.length === 0) {
      setDraw(drawCards(ownedIds));
    }
  }, [phase, draw.length, ownedIds]);

  function pickSkill(card: SkillCard) {
    const newOwned = [...owned, card];
    setOwned(newOwned);
    setRounds((r) => r + 1);
    setDraw([]);

    // 结算当前任务
    let nextTaskIndex = taskIndex;
    let nextExp = exp;
    const s = sumStats([...newOwned, ...tools]);
    const meets = meetsRequirement(s, task.require).ok;
    if (meets) {
      nextTaskIndex = taskIndex + 1;
      nextExp = exp + task.exp;
      if (nextTaskIndex >= TASKS.length) {
        setTaskIndex(nextTaskIndex);
        setPhase("done");
        return;
      }
    }
    setTaskIndex(nextTaskIndex);

    // 升级检查（可能连升）
    let nextLevel = level;
    let e = nextExp;
    let reachedToolLevel = false;
    while (e >= XP_PER_LEVEL) {
      e -= XP_PER_LEVEL;
      nextLevel += 1;
      if (nextLevel % AI_TOOL_LEVEL_INTERVAL === 0) reachedToolLevel = true;
    }
    setExp(e);
    setLevel(nextLevel);

    if (reachedToolLevel) {
      setToolDraw(drawTools(new Set(tools.map((t) => t.id))));
      setPhase("tool");
    } else {
      setPhase("pick");
    }
  }

  function pickTool(tool: AITool) {
    setTools((prev) => [...prev, tool]);
    setToolDraw([]);
    setPhase("pick");
  }

  // ------------------------------ 结算 ------------------------------
  if (phase === "done") {
    const stars = starsForRounds(rounds);
    return (
      <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
        <div className="game-result">
          <div style={{ fontSize: 60 }}>🚀</div>
          <h1 className="section-title">游戏成功上线！</h1>
          <p className="section-desc">
            你用了 {rounds} 个回合 · 升到 {level} 级 · 搭建了 {owned.length} 个技能 + {tools.length} 个 AI 工具
          </p>
          <div className="game-result-stars" style={{ marginTop: 12 }}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={n <= stars ? "on" : ""} style={{ fontSize: 48 }}>★</span>
            ))}
          </div>
          <p className="section-desc" style={{ fontSize: 13 }}>
            {stars === 3 ? "高效工作室！12 回合内上线。" : stars === 2 ? "不错，还能更高效。" : "磕磕绊绊，但上线了就是胜利。"}
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 22, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-primary" onClick={() => location.reload()}>再开一家工作室</button>
            <button type="button" className="btn btn-ghost" onClick={onExit}>换游戏</button>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------ AI 工具三选一 ------------------------------
  if (phase === "tool") {
    return (
      <div className="container" style={{ paddingTop: 24, paddingBottom: 60 }}>
        <div className="game-topbar">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onExit}>✕ 退出</button>
          <div className="game-stat-chip">Lv.{level}</div>
          <div className="game-stat-chip">🎁 选 AI 工具</div>
        </div>
        <div className="studio-notice">
          🎉 升到 {level} 级！解锁一个 AI 辅助工具（每 5 级一次）
        </div>
        <h2 className="section-title" style={{ fontSize: 20, marginTop: 20 }}>三选一，选个 AI 工具</h2>
        <div className="studio-draw">
          {toolDraw.map((t) => (
            <button key={t.id} type="button" className="studio-card tool" onClick={() => pickTool(t)}>
              <span className="studio-card-emoji">{t.emoji}</span>
              <span className="studio-card-name">{t.name}</span>
              <span className="studio-card-desc">{t.desc}</span>
              <span className="studio-card-stats">
                {Object.entries(t.stats).map(([k, v]) => (
                  <span key={k} className="stat-gain">+{v} {STAT_LABEL[k as StatKey]}</span>
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ------------------------------ 主游戏 ------------------------------
  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 60 }}>
      {/* 顶栏 */}
      <div className="game-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onExit}>✕ 退出</button>
        <div className="studio-level">Lv.{level}</div>
        <div className="studio-xp">
          <div className="studio-xp-fill" style={{ width: `${(exp / XP_PER_LEVEL) * 100}%` }} />
          <span>{exp}/{XP_PER_LEVEL}</span>
        </div>
        <div className="game-stat-chip">🔄 {rounds} 回合</div>
      </div>

      {/* 上线进度 */}
      <div className="studio-progress-wrap">
        <div className="studio-progress-label">🚀 上线进度 {progress}%</div>
        <div className="studio-progress">
          <div className="studio-progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* 当前任务 */}
      <div className="studio-task">
        <div className="studio-task-head">
          <span className="studio-task-emoji">{task.emoji}</span>
          <span className="studio-task-name">{task.name}</span>
          <span className="studio-task-desc">{task.desc}</span>
        </div>
        <div className="studio-task-req">
          {Object.entries(task.require).map(([k, v]) => {
            const key = k as StatKey;
            const have = stats[key] ?? 0;
            const ok = have >= (v ?? 0);
            return (
              <span key={k} className={`studio-req${ok ? " ok" : " no"}`}>
                {STAT_EMOJI[key]} {STAT_LABEL[key]} {have}/{v}
              </span>
            );
          })}
          <span className="studio-req reward">🎁 +{task.exp} 经验</span>
        </div>
      </div>

      {/* 六项属性 */}
      <div className="studio-stats">
        {(Object.keys(STAT_LABEL) as StatKey[]).map((k) => (
          <div key={k} className="studio-stat">
            <span className="studio-stat-emoji">{STAT_EMOJI[k]}</span>
            <span className="studio-stat-num">{stats[k] ?? 0}</span>
            <span className="studio-stat-label">{STAT_LABEL[k]}</span>
          </div>
        ))}
      </div>

      {/* 三选一 */}
      <h2 className="section-title" style={{ fontSize: 20, marginTop: 24 }}>
        招募一个技能（三选一）
      </h2>
      <p className="section-desc" style={{ fontSize: 13, marginTop: 2 }}>
        看任务需求，优先选能补短板的技能。
      </p>
      <div className="studio-draw">
        {draw.map((c) => (
          <button key={c.id} type="button" className={`studio-card r-${c.rarity}`} onClick={() => pickSkill(c)}>
            <span className="studio-card-rarity">{RARITY_LABEL[c.rarity]}</span>
            <span className="studio-card-emoji">{c.emoji}</span>
            <span className="studio-card-name">{c.name}</span>
            <span className="studio-card-stage">{c.stage}</span>
            <span className="studio-card-desc">{c.desc}</span>
            <span className="studio-card-stats">
              {Object.entries(c.stats).map(([k, v]) => (
                <span key={k} className="stat-gain">+{v} {STAT_LABEL[k as StatKey]}</span>
              ))}
            </span>
          </button>
        ))}
      </div>

      {/* 已拥有流程 */}
      <h2 className="section-title" style={{ fontSize: 18, marginTop: 30 }}>
        你的流程（{owned.length} 技能 + {tools.length} 工具）
      </h2>
      <div className="studio-owned">
        {owned.length === 0 && tools.length === 0 && (
          <span className="studio-owned-empty">还没有技能，从上面选一张开始</span>
        )}
        {owned.map((c) => (
          <span key={c.id} className={`studio-owned-card r-${c.rarity}`} title={c.desc}>
            {c.emoji} {c.name}
            <span className="owned-gain">
              {Object.entries(c.stats).map(([k, v]) => `+${v}${STAT_LABEL[k as StatKey]}`).join(" ")}
            </span>
          </span>
        ))}
        {tools.map((t) => (
          <span key={t.id} className="studio-owned-card tool" title={t.desc}>
            {t.emoji} {t.name}
            <span className="owned-gain">
              {Object.entries(t.stats).map(([k, v]) => `+${v}${STAT_LABEL[k as StatKey]}`).join(" ")}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
