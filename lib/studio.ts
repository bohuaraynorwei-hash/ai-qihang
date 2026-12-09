/**
 * 模拟经营游戏「本地化工作室」：卡牌构筑 + 任务推进
 * ======================================================
 * 玩法：
 * 1. 你是本地化工作室负责人，要帮一款游戏成功上线（走完 10 个阶段任务）。
 * 2. 每回合「三选一」抽一张技能卡，加入你的流程，提升 6 项属性。
 * 3. 任务有属性门槛，达标才能推进；经验满升级（额外抽卡）。
 * 4. 每 5 级「三选一」一个 AI 辅助工具（强力增益）。
 * 5. 走完 10 个任务 = 游戏上线，用时越少星级越高。
 */

export type StatKey = "decision" | "terminology" | "translation" | "efficiency" | "qa" | "safety";

export const STAT_LABEL: Record<StatKey, string> = {
  decision: "决策力",
  terminology: "术语一致",
  translation: "翻译质量",
  efficiency: "效率",
  qa: "质检",
  safety: "占位符安全",
};

export const STAT_EMOJI: Record<StatKey, string> = {
  decision: "🧭",
  terminology: "📚",
  translation: "✍️",
  efficiency: "⚙️",
  qa: "🔍",
  safety: "🛡️",
};

export type Rarity = "common" | "rare" | "epic";

export const RARITY_LABEL: Record<Rarity, string> = {
  common: "普通",
  rare: "稀有",
  epic: "史诗",
};

export interface SkillCard {
  id: string;
  name: string;
  emoji: string;
  stage: string;
  desc: string;
  rarity: Rarity;
  stats: Partial<Record<StatKey, number>>;
}

export interface AITool {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  stats: Partial<Record<StatKey, number>>;
}

export interface Task {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  require: Partial<Record<StatKey, number>>;
  exp: number;
  progress: number;
}

// ---------------------------------------------------------------------------
// 技能卡（24 张，6 类）
// ---------------------------------------------------------------------------

export const SKILL_CARDS: SkillCard[] = [
  // 立项 / 决策
  { id: "master-lang", name: "母版语冻结", emoji: "🧭", stage: "立项", desc: "定死源文方向，方向不错后面才对", rarity: "epic", stats: { decision: 3 } },
  { id: "quality-gate", name: "质量门", emoji: "🚪", stage: "立项", desc: "一道有否决权的关卡", rarity: "rare", stats: { decision: 2 } },
  { id: "tone-meeting", name: "定调会", emoji: "🗣️", stage: "立项", desc: "拍板/落地/记录分开写清", rarity: "common", stats: { decision: 1 } },
  { id: "trend-analysis", name: "势分析", emoji: "📈", stage: "立项", desc: "先看产业成熟度再立项", rarity: "common", stats: { decision: 1, efficiency: 1 } },

  // 术语
  { id: "glossary", name: "术语表", emoji: "📚", stage: "术语", desc: "一个词只对应一个译法", rarity: "epic", stats: { terminology: 3 } },
  { id: "term-hit", name: "术语命中检查", emoji: "🎯", stage: "术语", desc: "机检译文是否用了指定译法", rarity: "rare", stats: { terminology: 2 } },
  { id: "term-extract", name: "术语抽取", emoji: "🕵️", stage: "术语", desc: "从文本里先提专有名词", rarity: "common", stats: { terminology: 1 } },
  { id: "family-naming", name: "家族命名规则", emoji: "👨‍👩‍👧", stage: "术语", desc: "同族词统一处理，不各译各的", rarity: "rare", stats: { terminology: 2 } },

  // 翻译
  { id: "context-translate", name: "上下文翻译", emoji: "🖼️", stage: "翻译", desc: "带截图/前后文一起翻", rarity: "epic", stats: { translation: 3 } },
  { id: "mt-engine", name: "机翻引擎", emoji: "🤖", stage: "翻译", desc: "机器先翻 80%，人只改错的", rarity: "rare", stats: { translation: 2 } },
  { id: "four-kit", name: "四件套", emoji: "🎁", stage: "翻译", desc: "全量表+术语+风格+checklist 一起喂", rarity: "epic", stats: { translation: 2, terminology: 1 } },
  { id: "bilingual", name: "双语对照", emoji: "🔤", stage: "翻译", desc: "源文译文并排，方便比对", rarity: "common", stats: { translation: 1 } },

  // 效率
  { id: "incremental", name: "增量流水线", emoji: "🔁", stage: "效率", desc: "只翻新增，不重翻全量", rarity: "epic", stats: { efficiency: 3 } },
  { id: "batch-script", name: "批量脚本", emoji: "📜", stage: "效率", desc: "一批一批跑，不逐条手点", rarity: "rare", stats: { efficiency: 2 } },
  { id: "parallel", name: "并行翻译", emoji: "👥", stage: "效率", desc: "多语种同时推进", rarity: "common", stats: { efficiency: 1 } },
  { id: "auto-writeback", name: "自动回写", emoji: "💾", stage: "效率", desc: "改完自动写回全量表", rarity: "rare", stats: { efficiency: 2 } },

  // QA
  { id: "lqa-review", name: "LQA 审校", emoji: "🔍", stage: "QA", desc: "审 AI 粗翻，只找错不定级", rarity: "epic", stats: { qa: 3 } },
  { id: "mqm-score", name: "MQM 打分", emoji: "📊", stage: "QA", desc: "七维归类 + 严重度折分", rarity: "rare", stats: { qa: 2 } },
  { id: "native-review", name: "母语评审", emoji: "🌍", stage: "QA", desc: "让真玩家通读，抓翻译腔", rarity: "rare", stats: { qa: 2 } },
  { id: "spot-check", name: "抽查", emoji: "🎲", stage: "QA", desc: "按词数抽样，快速找问题", rarity: "common", stats: { qa: 1 } },

  // 安全
  { id: "placeholder-guard", name: "占位符保护", emoji: "🛡️", stage: "安全", desc: "{0} %s 原样保留不丢失", rarity: "epic", stats: { safety: 3 } },
  { id: "omission-check", name: "漏译检测", emoji: "🚫", stage: "安全", desc: "整句漏译一抓一个准", rarity: "rare", stats: { safety: 2 } },
  { id: "pseudo-l10n", name: "伪本地化测试", emoji: "🧪", stage: "安全", desc: "假译文占位，测界面容不容得下", rarity: "rare", stats: { safety: 2 } },
  { id: "compliance-list", name: "合规清单", emoji: "✅", stage: "安全", desc: "平台合规项逐条勾对", rarity: "common", stats: { safety: 1 } },
];

// ---------------------------------------------------------------------------
// AI 辅助工具（每 5 级三选一，强力增益）
// ---------------------------------------------------------------------------

export const AI_TOOLS: AITool[] = [
  { id: "ai-mt", name: "AI 机翻引擎", emoji: "🤖", desc: "机器翻译覆盖 80% 基础句", stats: { translation: 3 } },
  { id: "ai-glossary", name: "AI 术语库", emoji: "🧠", desc: "自动提取并锁定术语", stats: { terminology: 3 } },
  { id: "ai-qa", name: "AI 自动质检", emoji: "🔬", desc: "机检占位符/漏译/长度", stats: { qa: 2, safety: 2 } },
  { id: "ai-agent", name: "AI 审校 Agent", emoji: "🦾", desc: "自动跑完整审校流程", stats: { qa: 3 } },
  { id: "ai-pipeline", name: "AI 流水线", emoji: "⚡", desc: "增量→翻译→QA 一键跑", stats: { efficiency: 3 } },
  { id: "ai-decision", name: "AI 决策助手", emoji: "🎯", desc: "给放行结论和风险评估", stats: { decision: 3 } },
];

// ---------------------------------------------------------------------------
// 任务（10 个阶段，走完 = 上线）
// ---------------------------------------------------------------------------

export const TASKS: Task[] = [
  { id: "t1", name: "立项定调", emoji: "🧭", desc: "定母版语、立质量门", require: { decision: 2 }, exp: 10, progress: 10 },
  { id: "t2", name: "建术语表", emoji: "📚", desc: "锁定核心术语", require: { terminology: 3 }, exp: 12, progress: 10 },
  { id: "t3", name: "翻译第一批", emoji: "✍️", desc: "完成首版翻译", require: { translation: 3 }, exp: 15, progress: 10 },
  { id: "t4", name: "多语言扩展", emoji: "🌐", desc: "扩展到 N 种语言", require: { translation: 4, efficiency: 2 }, exp: 18, progress: 10 },
  { id: "t5", name: "机翻校订", emoji: "🔍", desc: "审校机器粗翻", require: { qa: 3 }, exp: 20, progress: 10 },
  { id: "t6", name: "增量流水线", emoji: "🔁", desc: "只翻增量、锁定回写", require: { terminology: 4, efficiency: 3 }, exp: 22, progress: 10 },
  { id: "t7", name: "LQA 审校", emoji: "📊", desc: "全面质检 + 打分", require: { qa: 5, safety: 3 }, exp: 25, progress: 10 },
  { id: "t8", name: "锁定回写", emoji: "🔒", desc: "冻结本批、写回全量表", require: { decision: 4, safety: 4 }, exp: 28, progress: 10 },
  { id: "t9", name: "合规检查", emoji: "✅", desc: "平台合规、零容错", require: { safety: 6 }, exp: 30, progress: 10 },
  { id: "t10", name: "正式上线", emoji: "🚀", desc: "多语种同步交付", require: { decision: 5, qa: 5, translation: 5 }, exp: 40, progress: 10 },
];

// ---------------------------------------------------------------------------
// 逻辑
// ---------------------------------------------------------------------------

export const XP_PER_LEVEL = 25;
export const AI_TOOL_LEVEL_INTERVAL = 5;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 按稀有度加权抽卡：common 60% / rare 30% / epic 10% */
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

/** 三选一：随机 3 张卡（不含已拥有），稀有度加权 */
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

/** AI 工具三选一 */
export function drawTools(ownedIds: Set<string>, count = 3): AITool[] {
  const pool = AI_TOOLS.filter((t) => !ownedIds.has(t.id));
  return shuffle(pool).slice(0, count);
}

export function sumStats(items: { stats: Partial<Record<StatKey, number>> }[]): Record<StatKey, number> {
  const total: Record<StatKey, number> = {
    decision: 0, terminology: 0, translation: 0, efficiency: 0, qa: 0, safety: 0,
  };
  for (const it of items) {
    for (const [k, v] of Object.entries(it.stats)) {
      total[k as StatKey] += v ?? 0;
    }
  }
  return total;
}

export function meetsRequirement(
  stats: Record<StatKey, number>,
  require: Partial<Record<StatKey, number>>
): { ok: boolean; unmet: { key: StatKey; need: number; have: number }[] } {
  const unmet: { key: StatKey; need: number; have: number }[] = [];
  for (const [k, v] of Object.entries(require)) {
    const key = k as StatKey;
    const have = stats[key] ?? 0;
    if (have < (v ?? 0)) unmet.push({ key, need: v ?? 0, have });
  }
  return { ok: unmet.length === 0, unmet };
}

export function starsForRounds(rounds: number): number {
  if (rounds <= 12) return 3;
  if (rounds <= 18) return 2;
  return 1;
}
