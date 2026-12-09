/**
 * 模拟经营「本地化工作室」运营版：挂机经营
 * ======================================================
 * 核心循环：接单 → 员工自动生产产能 → 订单完成得金币/声誉 → 招募/解锁/升级 → 接更大的单
 * 摸鱼特性：页面开着每秒产产能；关页回来按时间戳补离线收益。
 * 体量：6 语种 × 4 订单类型、6 种员工、24 张技能卡、6 项科技、10 级声誉。
 */

export type StatKey = "translation" | "terminology" | "qa" | "efficiency" | "decision" | "safety";

export const STAT_LABEL: Record<StatKey, string> = {
  translation: "翻译质量",
  terminology: "术语一致",
  qa: "质检",
  efficiency: "效率",
  decision: "决策力",
  safety: "占位符安全",
};

export const STAT_EMOJI: Record<StatKey, string> = {
  translation: "✍️",
  terminology: "📚",
  qa: "🔍",
  efficiency: "⚙️",
  decision: "🧭",
  safety: "🛡️",
};

export type Rarity = "common" | "rare" | "epic";

export const RARITY_LABEL: Record<Rarity, string> = {
  common: "普通",
  rare: "稀有",
  epic: "史诗",
};

// ---------------------------------------------------------------------------
// 技能卡（24 张，升级时三选一，永久加成）
// ---------------------------------------------------------------------------

export interface SkillCard {
  id: string;
  name: string;
  emoji: string;
  stage: string;
  desc: string;
  rarity: Rarity;
  stats: Partial<Record<StatKey, number>>;
}

export const SKILL_CARDS: SkillCard[] = [
  { id: "master-lang", name: "母版语冻结", emoji: "🧭", stage: "立项", desc: "定死源文方向", rarity: "epic", stats: { decision: 3 } },
  { id: "quality-gate", name: "质量门", emoji: "🚪", stage: "立项", desc: "一道有否决权的关卡", rarity: "rare", stats: { decision: 2 } },
  { id: "tone-meeting", name: "定调会", emoji: "🗣️", stage: "立项", desc: "拍板/落地/记录分开", rarity: "common", stats: { decision: 1 } },
  { id: "trend-analysis", name: "势分析", emoji: "📈", stage: "立项", desc: "先看产业成熟度", rarity: "common", stats: { decision: 1, efficiency: 1 } },
  { id: "glossary", name: "术语表", emoji: "📚", stage: "术语", desc: "一个词一个译法", rarity: "epic", stats: { terminology: 3 } },
  { id: "term-hit", name: "术语命中检查", emoji: "🎯", stage: "术语", desc: "机检指定译法", rarity: "rare", stats: { terminology: 2 } },
  { id: "term-extract", name: "术语抽取", emoji: "🕵️", stage: "术语", desc: "先提专有名词", rarity: "common", stats: { terminology: 1 } },
  { id: "family-naming", name: "家族命名规则", emoji: "👨‍👩‍👧", stage: "术语", desc: "同族词统一处理", rarity: "rare", stats: { terminology: 2 } },
  { id: "context-translate", name: "上下文翻译", emoji: "🖼️", stage: "翻译", desc: "带截图一起翻", rarity: "epic", stats: { translation: 3 } },
  { id: "mt-engine", name: "机翻引擎", emoji: "🤖", stage: "翻译", desc: "机器先翻 80%", rarity: "rare", stats: { translation: 2 } },
  { id: "four-kit", name: "四件套", emoji: "🎁", stage: "翻译", desc: "全量表+术语+风格+清单", rarity: "epic", stats: { translation: 2, terminology: 1 } },
  { id: "bilingual", name: "双语对照", emoji: "🔤", stage: "翻译", desc: "源文译文并排", rarity: "common", stats: { translation: 1 } },
  { id: "incremental", name: "增量流水线", emoji: "🔁", stage: "效率", desc: "只翻新增不重翻", rarity: "epic", stats: { efficiency: 3 } },
  { id: "batch-script", name: "批量脚本", emoji: "📜", stage: "效率", desc: "一批一批跑", rarity: "rare", stats: { efficiency: 2 } },
  { id: "parallel", name: "并行翻译", emoji: "👥", stage: "效率", desc: "多语种同时推进", rarity: "common", stats: { efficiency: 1 } },
  { id: "auto-writeback", name: "自动回写", emoji: "💾", stage: "效率", desc: "改完自动回写", rarity: "rare", stats: { efficiency: 2 } },
  { id: "lqa-review", name: "LQA 审校", emoji: "🔍", stage: "QA", desc: "审 AI 粗翻", rarity: "epic", stats: { qa: 3 } },
  { id: "mqm-score", name: "MQM 打分", emoji: "📊", stage: "QA", desc: "七维归类折分", rarity: "rare", stats: { qa: 2 } },
  { id: "native-review", name: "母语评审", emoji: "🌍", stage: "QA", desc: "真玩家抓翻译腔", rarity: "rare", stats: { qa: 2 } },
  { id: "spot-check", name: "抽查", emoji: "🎲", stage: "QA", desc: "按词数抽样", rarity: "common", stats: { qa: 1 } },
  { id: "placeholder-guard", name: "占位符保护", emoji: "🛡️", stage: "安全", desc: "原样保留不丢失", rarity: "epic", stats: { safety: 3 } },
  { id: "omission-check", name: "漏译检测", emoji: "🚫", stage: "安全", desc: "漏译一抓一个准", rarity: "rare", stats: { safety: 2 } },
  { id: "pseudo-l10n", name: "伪本地化测试", emoji: "🧪", stage: "安全", desc: "测界面容不容得下", rarity: "rare", stats: { safety: 2 } },
  { id: "compliance-list", name: "合规清单", emoji: "✅", stage: "安全", desc: "平台合规逐条勾", rarity: "common", stats: { safety: 1 } },
];

// ---------------------------------------------------------------------------
// 员工（可重复招募）
// ---------------------------------------------------------------------------

export interface Employee {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  production: number;   // 产能/秒（每个）
  statBonus: Partial<Record<StatKey, number>>;
  baseCost: number;     // 第一个的招募成本
  costGrowth: number;   // 每个递增系数
}

export const EMPLOYEES: Employee[] = [
  { id: "translator", name: "译员", emoji: "👨‍💻", desc: "基础产能 1/秒", production: 1, statBonus: {}, baseCost: 50, costGrowth: 1.35 },
  { id: "senior", name: "高级译员", emoji: "🧑‍🎓", desc: "产能 3/秒", production: 3, statBonus: { translation: 1 }, baseCost: 250, costGrowth: 1.4 },
  { id: "reviewer", name: "审校", emoji: "🔍", desc: "产能 0.5 + 质检", production: 0.5, statBonus: { qa: 1 }, baseCost: 400, costGrowth: 1.4 },
  { id: "terminologist", name: "术语专员", emoji: "📚", desc: "产能 0.5 + 术语", production: 0.5, statBonus: { terminology: 1 }, baseCost: 400, costGrowth: 1.4 },
  { id: "engineer", name: "本地化工程师", emoji: "⚙️", desc: "产能 6/秒", production: 6, statBonus: { efficiency: 1 }, baseCost: 1200, costGrowth: 1.45 },
  { id: "pm", name: "项目经理", emoji: "🗂️", desc: "产能 2 + 决策", production: 2, statBonus: { decision: 1 }, baseCost: 700, costGrowth: 1.42 },
];

export function employeeCost(emp: Employee, count: number): number {
  return Math.ceil(emp.baseCost * Math.pow(emp.costGrowth, count));
}

// ---------------------------------------------------------------------------
// 语种
// ---------------------------------------------------------------------------

export interface Language {
  id: string;
  name: string;
  emoji: string;
  unlockCost: number;
  mult: number;  // 订单价值倍率
}

export const LANGUAGES: Language[] = [
  { id: "zh", name: "中文", emoji: "🇨🇳", unlockCost: 0, mult: 1 },
  { id: "en", name: "英文", emoji: "🇬🇧", unlockCost: 100, mult: 1.2 },
  { id: "ja", name: "日文", emoji: "🇯🇵", unlockCost: 400, mult: 1.5 },
  { id: "ko", name: "韩文", emoji: "🇰🇷", unlockCost: 1200, mult: 2 },
  { id: "es", name: "西语", emoji: "🇪🇸", unlockCost: 3000, mult: 2.8 },
  { id: "ar", name: "阿拉伯语", emoji: "🇸🇦", unlockCost: 7000, mult: 4 },
];

// ---------------------------------------------------------------------------
// 订单类型
// ---------------------------------------------------------------------------

export interface OrderType {
  id: string;
  name: string;
  emoji: string;
  baseWork: number;
  baseReward: number;
  baseRep: number;
  statReq: Partial<Record<StatKey, number>>;
}

export const ORDER_TYPES: OrderType[] = [
  { id: "ui", name: "UI 文本", emoji: "🔘", baseWork: 12, baseReward: 25, baseRep: 2, statReq: {} },
  { id: "marketing", name: "营销文案", emoji: "📣", baseWork: 30, baseReward: 80, baseRep: 4, statReq: { translation: 2 } },
  { id: "dialogue", name: "台词叙事", emoji: "🎭", baseWork: 80, baseReward: 260, baseRep: 8, statReq: { translation: 4, qa: 2 } },
  { id: "legal", name: "法律合规", emoji: "⚖️", baseWork: 200, baseReward: 900, baseRep: 18, statReq: { safety: 4, decision: 3 } },
];

export interface Order {
  id: string;
  langId: string;
  langName: string;
  langEmoji: string;
  typeId: string;
  typeName: string;
  typeEmoji: string;
  work: number;
  progress: number;
  reward: number;
  rep: number;
  statReq: Partial<Record<StatKey, number>>;
}

// ---------------------------------------------------------------------------
// 科技（多级）
// ---------------------------------------------------------------------------

export interface Tech {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  baseCost: number;
  costGrowth: number;
  maxLevel: number;
}

export const TECHS: Tech[] = [
  { id: "prod", name: "产能提升", emoji: "⚡", desc: "总产能 +50%/级", baseCost: 200, costGrowth: 2.2, maxLevel: 20 },
  { id: "slot", name: "订单槽位", emoji: "📦", desc: "同时进行的订单 +1/级", baseCost: 500, costGrowth: 3, maxLevel: 5 },
  { id: "gold", name: "金币加成", emoji: "💰", desc: "订单收益 +25%/级", baseCost: 300, costGrowth: 2.5, maxLevel: 20 },
  { id: "rep", name: "声誉加成", emoji: "⭐", desc: "声誉获取 +25%/级", baseCost: 300, costGrowth: 2.5, maxLevel: 20 },
  { id: "auto", name: "自动收单", emoji: "🤖", desc: "完成后自动收金币", baseCost: 1500, costGrowth: 3, maxLevel: 1 },
  { id: "offline", name: "离线时长", emoji: "🌙", desc: "离线收益上限 +1 小时/级", baseCost: 400, costGrowth: 2, maxLevel: 8 },
];

export function techCost(tech: Tech, level: number): number {
  return Math.ceil(tech.baseCost * Math.pow(tech.costGrowth, level));
}

// ---------------------------------------------------------------------------
// 存档与计算
// ---------------------------------------------------------------------------

export interface SaveState {
  gold: number;
  rep: number;
  level: number;
  exp: number;
  employees: Record<string, number>;
  skills: string[];
  languages: string[];
  tech: Record<string, number>;
  activeOrders: Order[];
  lastSeen: number;
  totalDelivered: number;
  totalGold: number;
}

export const SAVE_KEY = "aiqihang:studio:save";

export const XP_PER_LEVEL = 30;

export function defaultSave(): SaveState {
  return {
    gold: 0,
    rep: 0,
    level: 1,
    exp: 0,
    employees: { translator: 1 },
    skills: [],
    languages: ["zh"],
    tech: {},
    activeOrders: [],
    lastSeen: Date.now(),
    totalDelivered: 0,
    totalGold: 0,
  };
}

export function employeeCount(save: SaveState, id: string): number {
  return save.employees[id] ?? 0;
}

/** 总产能/秒（员工 × 科技产能加成） */
export function totalProduction(save: SaveState): number {
  let prod = 0;
  for (const emp of EMPLOYEES) {
    prod += emp.production * (save.employees[emp.id] ?? 0);
  }
  const prodLevel = save.tech["prod"] ?? 0;
  return prod * (1 + prodLevel * 0.5);
}

/** 员工带来的属性加成 + 技能卡属性 */
export function totalStats(save: SaveState): Record<StatKey, number> {
  const stats: Record<StatKey, number> = {
    translation: 0, terminology: 0, qa: 0, efficiency: 0, decision: 0, safety: 0,
  };
  for (const emp of EMPLOYEES) {
    const n = save.employees[emp.id] ?? 0;
    for (const [k, v] of Object.entries(emp.statBonus)) {
      stats[k as StatKey] += (v ?? 0) * n;
    }
  }
  for (const sid of save.skills) {
    const card = SKILL_CARDS.find((c) => c.id === sid);
    if (card) {
      for (const [k, v] of Object.entries(card.stats)) {
        stats[k as StatKey] += v ?? 0;
      }
    }
  }
  return stats;
}

/** 订单槽位（默认 2 + 科技） */
export function orderSlots(save: SaveState): number {
  return 2 + (save.tech["slot"] ?? 0);
}

/** 金币加成 */
export function goldMultiplier(save: SaveState): number {
  return 1 + (save.tech["gold"] ?? 0) * 0.25;
}

/** 声誉加成 */
export function repMultiplier(save: SaveState): number {
  return 1 + (save.tech["rep"] ?? 0) * 0.25;
}

/** 离线收益上限（秒） */
export function offlineCap(save: SaveState): number {
  return (1 + (save.tech["offline"] ?? 0)) * 3600;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------------------
// 抽卡（升级时三选一，稀有度加权）
// ---------------------------------------------------------------------------

function weightedCard(cards: SkillCard[]): SkillCard {
  const weights: Record<Rarity, number> = { common: 60, rare: 30, epic: 10 };
  const total = cards.reduce((s, c) => s + weights[c.rarity], 0);
  let r = Math.random() * total;
  for (const c of shuffle(cards)) {
    r -= weights[c.rarity];
    if (r <= 0) return c;
  }
  return cards[cards.length - 1];
}

export function drawCards(ownedIds: Set<string>, count = 3): SkillCard[] {
  const pool = SKILL_CARDS.filter((c) => !ownedIds.has(c.id));
  if (pool.length === 0) return [];
  const picked: SkillCard[] = [];
  const used = new Set<string>();
  while (picked.length < count && used.size < pool.length) {
    const c = weightedCard(pool);
    if (!used.has(c.id)) {
      used.add(c.id);
      picked.push(c);
    }
  }
  return picked;
}

// ---------------------------------------------------------------------------
// 订单生成
// ---------------------------------------------------------------------------

export function generateOrder(save: SaveState): Order {
  const langs = LANGUAGES.filter((l) => save.languages.includes(l.id));
  const lang = langs[Math.floor(Math.random() * langs.length)] ?? LANGUAGES[0];
  // 高级类型在声誉高后更常出现
  const repTier = Math.floor(save.rep / 20);
  const availableTypes = ORDER_TYPES.filter((t, i) => i <= Math.min(repTier + 1, ORDER_TYPES.length - 1));
  const type = availableTypes[Math.floor(Math.random() * availableTypes.length)] ?? ORDER_TYPES[0];
  const difficulty = 1 + Math.random() * 0.6; // 难度波动 1~1.6
  return {
    id: `o${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    langId: lang.id,
    langName: lang.name,
    langEmoji: lang.emoji,
    typeId: type.id,
    typeName: type.name,
    typeEmoji: type.emoji,
    work: Math.ceil(type.baseWork * lang.mult * difficulty),
    progress: 0,
    reward: Math.ceil(type.baseReward * lang.mult * difficulty * goldMultiplier(save)),
    rep: Math.ceil(type.baseRep * repMultiplier(save)),
    statReq: type.statReq,
  };
}

export function meetsReq(stats: Record<StatKey, number>, req: Partial<Record<StatKey, number>>): boolean {
  for (const [k, v] of Object.entries(req)) {
    if ((stats[k as StatKey] ?? 0) < (v ?? 0)) return false;
  }
  return true;
}

export function reputationLevel(rep: number): number {
  return Math.floor(rep / 20) + 1;
}
