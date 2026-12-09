"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  defaultSave,
  drawCards,
  EMPLOYEES,
  employeeCost,
  generateOrder,
  LANGUAGES,
  meetsReq,
  offlineCap,
  ORDER_TYPES,
  orderSlots,
  reputationLevel,
  SAVE_KEY,
  SKILL_CARDS,
  STAT_EMOJI,
  STAT_LABEL,
  TECHS,
  techCost,
  totalProduction,
  totalStats,
  XP_PER_LEVEL,
  type Order,
  type SaveState,
  type SkillCard,
  type StatKey,
} from "@/lib/studio";

function loadSave(): SaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as SaveState;
      return { ...defaultSave(), ...s };
    }
  } catch {
    /* ignore */
  }
  return defaultSave();
}

function fmt(n: number): string {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e4) return (n / 1e3).toFixed(1) + "k";
  if (n >= 1000) return (n / 1000).toFixed(2) + "k";
  return Math.floor(n).toString();
}

export function StudioGame({ onExit }: { onExit: () => void }) {
  const [save, setSave] = useState<SaveState>(() => loadSave());
  const [candidates, setCandidates] = useState<Order[]>([]);
  const [skillDraw, setSkillDraw] = useState<SkillCard[]>([]);
  const [pendingLevelUp, setPendingLevelUp] = useState(false);
  const [offlineNote, setOfflineNote] = useState("");
  const saveRef = useRef(save);
  saveRef.current = save;

  // 存档
  useEffect(() => {
    const t = setInterval(() => {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(saveRef.current));
      } catch {
        /* ignore */
      }
    }, 3000);
    return () => clearInterval(t);
  }, []);

  // 初始化候选订单 + 离线收益
  useEffect(() => {
    const s = saveRef.current;
    // 离线收益
    const now = Date.now();
    const elapsed = Math.min(now - s.lastSeen, offlineCap(s) * 1000);
    if (elapsed > 5000 && totalProduction(s) > 0) {
      const prod = totalProduction(s);
      const earned = prod * (elapsed / 1000);
      // 离线产能自动填到进行中的订单，剩下的转成金币
      let leftover = earned;
      const orders = s.activeOrders.map((o) => {
        if (leftover <= 0) return o;
        const need = o.work - o.progress;
        const fill = Math.min(need, leftover);
        leftover -= fill;
        return { ...o, progress: o.progress + fill };
      });
      const goldGain = Math.floor(leftover * 0.5); // 空闲产能折半转金币
      if (goldGain > 0 || orders.some((o) => o.progress > s.activeOrders[0]?.progress)) {
        setSave((prev) => ({
          ...prev,
          activeOrders: orders,
          gold: prev.gold + goldGain,
          totalGold: prev.totalGold + goldGain,
          lastSeen: now,
        }));
        setOfflineNote(`🌙 离开期间自动生产了 ${fmt(earned)} 产能`);
        setTimeout(() => setOfflineNote(""), 5000);
      } else {
        setSave((prev) => ({ ...prev, lastSeen: now }));
      }
    } else {
      setSave((prev) => ({ ...prev, lastSeen: now }));
    }
    setCandidates([generateOrder(s), generateOrder(s), generateOrder(s)]);
  }, []);

  // 挂机 tick：产能推进订单
  useEffect(() => {
    const t = setInterval(() => {
      const s = saveRef.current;
      const prod = totalProduction(s);
      if (prod <= 0 || s.activeOrders.length === 0) return;
      const step = prod / 2; // 每 500ms
      let goldGain = 0;
      let repGain = 0;
      let expGain = 0;
      let delivered = 0;
      const auto = (s.tech["auto"] ?? 0) > 0;
      const newOrders: Order[] = [];
      for (const o of s.activeOrders) {
        const np = o.progress + step;
        if (np >= o.work) {
          // 完成
          delivered++;
          const stats = totalStats(s);
          const quality = meetsReq(stats, o.statReq);
          const rep = quality ? o.rep : Math.max(1, Math.floor(o.rep / 2));
          const gold = quality ? o.reward : Math.floor(o.reward * 0.6);
          goldGain += gold;
          repGain += rep;
          expGain += Math.ceil(o.work / 10);
        } else {
          newOrders.push({ ...o, progress: np });
        }
      }
      if (delivered > 0) {
        let exp = s.exp + expGain;
        let level = s.level;
        let leveled = false;
        while (exp >= XP_PER_LEVEL) {
          exp -= XP_PER_LEVEL;
          level += 1;
          leveled = true;
        }
        setSave((prev) => ({
          ...prev,
          activeOrders: newOrders,
          gold: prev.gold + goldGain,
          rep: prev.rep + repGain,
          exp,
          level,
          totalDelivered: prev.totalDelivered + delivered,
          totalGold: prev.totalGold + goldGain,
        }));
        if (leveled) {
          setSkillDraw(drawCards(new Set(saveRef.current.skills)));
          setPendingLevelUp(true);
        }
      } else {
        setSave((prev) => ({ ...prev, activeOrders: newOrders }));
      }
    }, 500);
    return () => clearInterval(t);
  }, []);

  const stats = useMemo(() => totalStats(save), [save]);
  const prod = totalProduction(save);
  const slots = orderSlots(save);
  const repLv = reputationLevel(save.rep);

  const takeOrder = useCallback((order: Order) => {
    setSave((prev) => {
      if (prev.activeOrders.length >= orderSlots(prev)) return prev;
      return {
        ...prev,
        activeOrders: [...prev.activeOrders, order],
        candidates: [],
      };
    });
    setCandidates((prev) => {
      const rest = prev.filter((o) => o.id !== order.id);
      const s = saveRef.current;
      while (rest.length < 3) rest.push(generateOrder(s));
      return rest;
    });
  }, []);

  const hire = useCallback((id: string) => {
    setSave((prev) => {
      const emp = EMPLOYEES.find((e) => e.id === id);
      if (!emp) return prev;
      const count = prev.employees[id] ?? 0;
      const cost = employeeCost(emp, count);
      if (prev.gold < cost) return prev;
      return {
        ...prev,
        gold: prev.gold - cost,
        employees: { ...prev.employees, [id]: count + 1 },
      };
    });
  }, []);

  const unlockLang = useCallback((id: string) => {
    setSave((prev) => {
      const lang = LANGUAGES.find((l) => l.id === id);
      if (!lang || prev.languages.includes(id)) return prev;
      if (prev.gold < lang.unlockCost) return prev;
      return { ...prev, gold: prev.gold - lang.unlockCost, languages: [...prev.languages, id] };
    });
  }, []);

  const buyTech = useCallback((id: string) => {
    setSave((prev) => {
      const tech = TECHS.find((t) => t.id === id);
      if (!tech) return prev;
      const lvl = prev.tech[id] ?? 0;
      if (lvl >= tech.maxLevel) return prev;
      const cost = techCost(tech, lvl);
      if (prev.gold < cost) return prev;
      return { ...prev, gold: prev.gold - cost, tech: { ...prev.tech, [id]: lvl + 1 } };
    });
  }, []);

  const pickSkill = useCallback((card: SkillCard) => {
    setSave((prev) => {
      if (prev.skills.includes(card.id)) return prev;
      return { ...prev, skills: [...prev.skills, card.id] };
    });
    setSkillDraw([]);
    setPendingLevelUp(false);
  }, []);

  return (
    <div className="container" style={{ paddingTop: 20, paddingBottom: 60 }}>
      {/* 顶栏 */}
      <div className="game-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onExit}>✕ 退出</button>
        <div className="studio-top">
          <span className="studio-res">💰 {fmt(save.gold)}</span>
          <span className="studio-res">⭐ {save.rep} <small>Lv.{repLv}</small></span>
          <span className="studio-res">⚡ {prod.toFixed(1)}/秒</span>
          <span className="studio-res">🏢 Lv.{save.level}</span>
        </div>
      </div>

      {offlineNote && <div className="studio-notice" style={{ marginTop: 10 }}>{offlineNote}</div>}

      {/* 技能三选一弹层 */}
      {pendingLevelUp && (
        <div className="studio-levelup">
          <div className="studio-levelup-title">🎉 升到 Lv.{save.level}！选一个技能（永久加成）</div>
          <div className="studio-draw">
            {skillDraw.map((c) => (
              <button key={c.id} type="button" className={`studio-card r-${c.rarity}`} onClick={() => pickSkill(c)}>
                <span className="studio-card-rarity">{c.rarity === "common" ? "普通" : c.rarity === "rare" ? "稀有" : "史诗"}</span>
                <span className="studio-card-emoji">{c.emoji}</span>
                <span className="studio-card-name">{c.name}</span>
                <span className="studio-card-desc">{c.desc}</span>
                <span className="studio-card-stats">
                  {Object.entries(c.stats).map(([k, v]) => (
                    <span key={k} className="stat-gain">+{v} {STAT_LABEL[k as StatKey]}</span>
                  ))}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 六项属性 */}
      <div className="studio-stats">
        {(Object.keys(STAT_LABEL) as StatKey[]).map((k) => (
          <div key={k} className="studio-stat">
            <span className="studio-stat-emoji">{STAT_EMOJI[k]}</span>
            <span className="studio-stat-num">{stats[k]}</span>
            <span className="studio-stat-label">{STAT_LABEL[k]}</span>
          </div>
        ))}
      </div>

      {/* 候选订单 */}
      <h2 className="section-title" style={{ fontSize: 18 }}>
        可接订单 <span style={{ fontSize: 12, color: "var(--muted-2)" }}>（进行中 {save.activeOrders.length}/{slots}）</span>
      </h2>
      <div className="studio-orders">
        {candidates.map((o) => {
          const canTake = save.activeOrders.length < slots;
          return (
            <div key={o.id} className="studio-order">
              <div className="studio-order-head">
                <span>{o.langEmoji} {o.langName} · {o.typeEmoji} {o.typeName}</span>
                <span className="studio-order-work">⏳ {o.work}</span>
              </div>
              <div className="studio-order-req">
                {Object.entries(o.statReq).map(([k, v]) => (
                  <span key={k} className={stats[k as StatKey] >= (v ?? 0) ? "ok" : "no"}>
                    {STAT_EMOJI[k as StatKey]} {v}
                  </span>
                ))}
              </div>
              <div className="studio-order-foot">
                <span className="studio-order-reward">💰 {o.reward} · ⭐ {o.rep}</span>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => takeOrder(o)} disabled={!canTake}>
                  接单
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 进行中订单 */}
      {save.activeOrders.length > 0 && (
        <>
          <h2 className="section-title" style={{ fontSize: 18, marginTop: 22 }}>进行中</h2>
          <div className="studio-orders">
            {save.activeOrders.map((o) => (
              <div key={o.id} className="studio-order active">
                <div className="studio-order-head">
                  <span>{o.langEmoji} {o.langName} · {o.typeEmoji} {o.typeName}</span>
                  <span>{Math.floor(o.progress)}/{o.work}</span>
                </div>
                <div className="studio-order-bar">
                  <div className="studio-order-bar-fill" style={{ width: `${Math.min(100, (o.progress / o.work) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* 团队 */}
      <h2 className="section-title" style={{ fontSize: 18, marginTop: 26 }}>团队</h2>
      <div className="studio-employees">
        {EMPLOYEES.map((e) => {
          const count = save.employees[e.id] ?? 0;
          const cost = employeeCost(e, count);
          const canHire = save.gold >= cost;
          return (
            <div key={e.id} className="studio-employee">
              <span className="studio-employee-emoji">{e.emoji}</span>
              <div className="studio-employee-info">
                <span className="studio-employee-name">{e.name} ×{count}</span>
                <span className="studio-employee-desc">{e.desc}</span>
                {Object.entries(e.statBonus).map(([k, v]) => (
                  <span key={k} className="studio-employee-bonus">+{v} {STAT_LABEL[k as StatKey]}</span>
                ))}
              </div>
              <button type="button" className={`btn btn-sm ${canHire ? "btn-primary" : "btn-line"}`} onClick={() => hire(e.id)} disabled={!canHire}>
                💰 {fmt(cost)}
              </button>
            </div>
          );
        })}
      </div>

      {/* 语种解锁 */}
      <h2 className="section-title" style={{ fontSize: 18, marginTop: 26 }}>语种</h2>
      <div className="studio-langs">
        {LANGUAGES.map((l) => {
          const unlocked = save.languages.includes(l.id);
          const canUnlock = !unlocked && save.gold >= l.unlockCost;
          return (
            <button
              key={l.id}
              type="button"
              className={`studio-lang${unlocked ? " unlocked" : ""}`}
              onClick={() => unlockLang(l.id)}
              disabled={unlocked || !canUnlock}
            >
              <span>{l.emoji} {l.name}</span>
              <span className="studio-lang-cost">{unlocked ? "已解锁" : `💰 ${fmt(l.unlockCost)}`}</span>
            </button>
          );
        })}
      </div>

      {/* 科技 */}
      <h2 className="section-title" style={{ fontSize: 18, marginTop: 26 }}>科技</h2>
      <div className="studio-employees">
        {TECHS.map((t) => {
          const lvl = save.tech[t.id] ?? 0;
          const maxed = lvl >= t.maxLevel;
          const cost = maxed ? 0 : techCost(t, lvl);
          const canBuy = !maxed && save.gold >= cost;
          return (
            <div key={t.id} className="studio-employee">
              <span className="studio-employee-emoji">{t.emoji}</span>
              <div className="studio-employee-info">
                <span className="studio-employee-name">{t.name} Lv.{lvl}{t.maxLevel > 1 ? `/${t.maxLevel}` : ""}</span>
                <span className="studio-employee-desc">{t.desc}</span>
              </div>
              <button type="button" className={`btn btn-sm ${canBuy ? "btn-primary" : "btn-line"}`} onClick={() => buyTech(t.id)} disabled={!canBuy}>
                {maxed ? "满级" : `💰 ${fmt(cost)}`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="section-desc" style={{ marginTop: 24, fontSize: 12.5, textAlign: "center" }}>
        已交付 {save.totalDelivered} 单 · 累计赚 {fmt(save.totalGold)} 金币 · 已掌握 {save.skills.length}/{SKILL_CARDS.length} 项技能
      </div>
    </div>
  );
}
