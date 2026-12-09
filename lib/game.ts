/**
 * 知识小游戏：题库 + 抽题引擎
 * ==============================
 * 设计目标（对应需求）：
 * 1. 不做填词 —— 只用「四选一」和「判断对错」两种题型，强卡片视觉。
 * 2. 随机且丰富，无法背板 —— 题目从「概念卡」动态生成：
 *    选择题的 3 个错误选项每次都从同关其他概念里随机借，
 *    判断题的「错误说法」也从别的概念随机拼，所以每次选项组合都不同。
 * 3. 按课程分阶段 —— 6 个关卡对应课程的 11 个阶段（合并）。
 * 4. 每题带「错误归因」—— explanation 说明正确概念是什么、为什么错。
 */

export interface Concept {
  /** 术语 / 概念名 */
  term: string;
  /** 一句白话解释 */
  meaning: string;
  /** 对应课程 slug（用于「出自哪一课」） */
  source: string;
}

export interface GameStage {
  id: number;
  emoji: string;
  name: string;
  desc: string;
  concepts: Concept[];
}

export type QuestionType = "choice-meaning" | "choice-term" | "truefalse";

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  /** 正确选项 index（truefalse 时：0=对，1=错） */
  answer: number;
  /** 错误归因 / 正确答案解释 */
  explanation: string;
  source: string;
  stageName: string;
}

// ---------------------------------------------------------------------------
// 题库：6 关，对应课程 11 阶段
// ---------------------------------------------------------------------------

export const GAME_STAGES: GameStage[] = [
  {
    id: 1,
    emoji: "🧭",
    name: "AI 基本功",
    desc: "会用 AI 干活：提问、上下文、Agent、Skill",
    concepts: [
      { term: "提示词", meaning: "你给 AI 的指令，说清楚「要什么、给什么、按什么格式」，它才答得好", source: "prompt-basics" },
      { term: "上下文", meaning: "AI 当前「记得」的内容，超出窗口就被忘掉，所以要一次给全", source: "context-memory" },
      { term: "Agent", meaning: "会自己动手的 AI：能规划步骤、调用工具、循环直到完成任务", source: "agent-basics" },
      { term: "Skill", meaning: "把一套好用的提示词+规则存成技能包，随时复用", source: "skill-basics" },
      { term: "幻觉", meaning: "AI 一本正经地编造不存在的事实，涉及数字/出处时最危险", source: "safety" },
      { term: "系统提示词", meaning: "给 AI 定「人设和规则」的那段话，决定它的语气、边界、输出格式", source: "adv-system-prompt" },
      { term: "结构化输出", meaning: "让 AI 交「能直接用的作业」——指定 JSON/表格格式，而不是一段废话", source: "adv-structured-output" },
      { term: "占位符", meaning: "文本里 {0}、%s 这类运行时才填入的变量，翻译时必须原样保留", source: "l10n-extract" },
      { term: "MCP", meaning: "让 AI 连接外部工具/数据源的一套协议，相当于给 AI 接「插头」", source: "eco-hook-skill-mcp-plugin" },
      { term: "Hook", meaning: "在 AI 做事前后拦截的钩子，用来强制策略、拒绝越权操作", source: "eco-hook-skill-mcp-plugin" },
      { term: "零样本", meaning: "不举例子直接让 AI 干活；拿不准时「给例子」比「多解释」更有效", source: "prompt-advanced" },
      { term: "工具调用", meaning: "让 AI 调用写好的函数/工具去查数据、算结果，而不是靠记忆猜", source: "tools-and-permissions" },
    ],
  },
  {
    id: 2,
    emoji: "🈶",
    name: "翻译与术语",
    desc: "翻译≠本地化：术语表、上下文、机翻校订",
    concepts: [
      { term: "本地化", meaning: "让目标语言玩家觉得「这就是为我做的」——不止文字，还有术语、文化、界面、质检", source: "l10n-basics" },
      { term: "术语表", meaning: "锁定「一个词只对应一个译法」的表，避免同一个词前后翻得不一样", source: "l10n-extract" },
      { term: "上下文翻译", meaning: "把文本所在的场景（截图/前后文）一起给 AI，避免孤句误翻", source: "l10n-translate" },
      { term: "机翻校订", meaning: "机器先翻一版，人只改「错的地方」，而不是从零重翻（MTPE）", source: "l10n-mtpe" },
      { term: "源文", meaning: "要翻译的原始文本，所有译文的基准", source: "l10n-basics" },
      { term: "漏译", meaning: "整句或整段没翻、原样漏掉——属于必须打回的硬伤", source: "l10n-translate" },
      { term: "多语言对照", meaning: "一份源文同时出 N 种语言，排在一张表里方便对比一致性", source: "mlt-parallel" },
      { term: "专有名词", meaning: "技能名、地名、人名这类词，通常保留官方写法或音译，不硬翻", source: "l10n-translate" },
      { term: "语境", meaning: "一个词所在的句子、场景、用途，决定它该怎么译", source: "l10n-translate" },
      { term: "术语漂移", meaning: "同一个词在不同地方译法不一致，玩家会以为是两个东西", source: "l10n-basics" },
      { term: "交付清单", meaning: "交稿前逐项勾对的检查单：占位符、术语、格式、遗漏", source: "mlt-delivery" },
      { term: "风格指导", meaning: "规定人称、语气、标点的一份约定，让所有译文像同一个人写的", source: "inc-style-guide" },
    ],
  },
  {
    id: 3,
    emoji: "🔁",
    name: "增量流水线",
    desc: "全量表、增量、风格、checklist、锁定回写",
    concepts: [
      { term: "全量表", meaning: "项目所有文本的唯一真相来源，一行一条文本", source: "inc-full-vs-delta" },
      { term: "增量表", meaning: "这一轮更新后「新增或变更」的那批文本，只翻增量能省钱、保持稳定", source: "inc-full-vs-delta" },
      { term: "锁定", meaning: "把确认过的译文写回全量表并冻结，下一轮不再动它", source: "inc-lock" },
      { term: "回写", meaning: "把改好的译文写回全量表，让表始终是最新真相", source: "inc-lock" },
      { term: "checklist", meaning: "给 AI 的「检查清单」：翻译前逐项自检占位符、术语、漏译", source: "inc-glossary-checklist" },
      { term: "四件套", meaning: "全量表 + 术语表 + 风格指导 + checklist 一次喂给 AI，术语自然对齐", source: "inc-generate" },
      { term: "独立 QA", meaning: "翻译之外的第二道关：用确定性规则机检，不靠同一个模型自己查自己", source: "inc-qa" },
      { term: "机检", meaning: "用脚本查占位符、漏译、术语、长度——确定性规则，不调模型", source: "inc-qa" },
      { term: "幂等", meaning: "同一批数据跑两次结果一样，锁定后不会重复报「变更」", source: "inc-lock" },
      { term: "上下文记忆", meaning: "把全量表带进提示词，AI 才能继承旧译法、不重新猜术语", source: "inc-generate" },
      { term: "key", meaning: "每一条文本的唯一标识，翻译和回写都靠它定位", source: "inc-full-vs-delta" },
      { term: "冻结", meaning: "把某部分内容锁定不再改，避免返工；字符串/语义/UI 要分开冻", source: "l10n-decide-ship" },
    ],
  },
  {
    id: 4,
    emoji: "🔍",
    name: "LQA 审校",
    desc: "审 AI 粗翻：合格标准、判定维度、放行",
    concepts: [
      { term: "LQA", meaning: "语言质量保证：审校机器译文，只找错、定级、给放行结论，不重写译文", source: "lqa-what-is" },
      { term: "MQM", meaning: "译文质量评估框架，把错误归成七维、折成严重度、归一成分数", source: "lqa-dimensions" },
      { term: "Critical", meaning: "致命错误——丢占位符、漏整句、语义翻反，单条就能否定整批", source: "lqa-ship-standard" },
      { term: "翻译腔", meaning: "语法对、意思对，但读起来不像人话——机器判不了，必须人读", source: "lqa-ai-vs-human" },
      { term: "escalate", meaning: "升级交人：机器判不了时标清「缺什么、谁定、期限」，不硬猜", source: "lqa-ai-vs-human" },
      { term: "reason_code", meaning: "决策记录里的固定错误代码（如占位符缺失），不许现场自造", source: "lqa-run-flow" },
      { term: "放行三行", meaning: "放行只看三行：质量分 / Critical 数 / 未决数，任一超线就不放", source: "lqa-run-flow" },
      { term: "宽度预算", meaning: "译文长度上限，按语种设（德语膨胀 20-35%），超了要 escalate", source: "lang-length-rtl" },
      { term: "硬伤", meaning: "功能性错误：标签/占位符/漏译/语义翻反，零容忍，直接打回", source: "lqa-ship-standard" },
      { term: "证据", meaning: "决策记录里必须能被原文/数字复核的依据，不能写「感觉不对」", source: "lqa-run-flow" },
      { term: "双关", meaning: "靠谐音/典故的创意，机器翻不了，成功改写反而会被「精确性」扣分", source: "genre-marketing" },
      { term: "一致性", meaning: "同类词用同一套规则处理——这是产品属性，不是单条译文属性", source: "case-wukong" },
    ],
  },
  {
    id: 5,
    emoji: "🧩",
    name: "决策与案例",
    desc: "母版语、质量门、反向本地化、回译",
    concepts: [
      { term: "母版语", meaning: "所有翻译以哪个语言为准，方向错了后面全白做——立项第一个要冻结的决定", source: "l10n-decide-direction" },
      { term: "质量门", meaning: "一道有否决权、无例外条款的关卡，翻译之前先立，不过关就发不出去", source: "l10n-decide-gate" },
      { term: "定调", meaning: "项目里「谁有权定方向」这件事，要把拍板/落地/记录三件事分开写", source: "l10n-decide-direction" },
      { term: "反向本地化", meaning: "目标语不是翻译而是重写——像对马岛把英文母版按 13 世纪日本重写", source: "case-tsushima" },
      { term: "回译", meaning: "英文搭骨架、中文回填文言（homecoming），代价是中文里渗进英文句法", source: "case-totalwar" },
      { term: "认知脚手架", meaning: "介绍新概念先挂到对方已有的量上（杀气条→体力条），再给定义", source: "case-phantomblade" },
      { term: "势 × 差异化", meaning: "立项先看产业成熟度（势），再问差异在哪——只讲一边都会翻车", source: "l10n-decide-position" },
      { term: "同步发行", meaning: "所有语种同一时点交付，是被玩家诉求倒逼出来的能力，不是口号", source: "l10n-decide-ship" },
      { term: "年代关", meaning: "历史题材里，词要过「这个年代存在吗」这一关，年代优先于语感", source: "case-tsushima" },
      { term: "拼音门槛", meaning: "专名音译保留拼音有质感，但玩家难记——核心玩家划算，大众品类不划算", source: "case-totalwar" },
      { term: "画面自解释", meaning: "玩家能靠画面看懂，才敢音译（龙→Loong）；看不懂就找对等物", source: "case-wukong" },
      { term: "文学性不外运", meaning: "中文的典故/诗句给中文读者，英文侧只交付「信息+承诺」，删掉不硬翻", source: "case-phantomblade" },
    ],
  },
  {
    id: 6,
    emoji: "🌐",
    name: "语种·体裁·度量",
    desc: "每个语种一把尺、四种体裁、质量分数",
    concepts: [
      { term: "长度膨胀", meaning: "译文比源文长（德语俄语 20-35%），是排版问题不是翻译问题", source: "lang-length-rtl" },
      { term: "RTL", meaning: "从右往左的语种（阿拉伯/希伯来），整个界面是镜像的，还要管性别和变体", source: "lang-length-rtl" },
      { term: "es-419", meaning: "拉美西语变体，和西班牙西语在词汇/人称/数字格式上都不同", source: "lang-spanish" },
      { term: "振假名", meaning: "日语汉字上方标读音的假名，让日本玩家「看得见也念得出」", source: "lang-japanese" },
      { term: "分写", meaning: "韩语用空格分词，规则复杂、误报多——检查时默认关闭，只开有把握的", source: "lang-korean" },
      { term: "敬语层级", meaning: "韩语/日语的礼貌等级，先定全局基调再抽查，不逐条判", source: "lang-korean" },
      { term: "时长对位", meaning: "台词的译文长度要对上配音时长，不能用宽度规则代替（那是错层）", source: "genre-dialogue" },
      { term: "错误密度", meaning: "质量分数量的其实是「单位文本里错误有多密」，不是「好不好」", source: "metric-score" },
      { term: "通过线", meaning: "「多少分算过」靠历史数据划，不拍脑袋——没有行业标准只有量级参照", source: "metric-passline" },
      { term: "抽样", meaning: "评质量按词数抽不按条数抽，少于 250 词转逐条审，混杂文本分层", source: "metric-sampling" },
      { term: "零容错", meaning: "法律/合规文本的数字、义务主体、限定词错一个就是事故", source: "genre-legal" },
      { term: "卖点重写", meaning: "营销文案允许脱离字面整体重写，卖的是欲望不是词典", source: "genre-marketing" },
    ],
  },
];

// ---------------------------------------------------------------------------
// 抽题引擎
// ---------------------------------------------------------------------------

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

let seq = 0;
function qid(): string {
  seq += 1;
  return `q${Date.now().toString(36)}-${seq}`;
}

/** 从单个概念生成一道题（type 随机分配） */
function makeQuestion(
  concept: Concept,
  stage: GameStage,
  type: QuestionType,
  otherConcepts: Concept[]
): Question {
  const wrongs = otherConcepts.filter((c) => c.term !== concept.term);

  if (type === "choice-meaning") {
    const distractors = pick(wrongs.map((c) => c.meaning), 3);
    const options = shuffle([concept.meaning, ...distractors]);
    return {
      id: qid(),
      type,
      prompt: `「${concept.term}」是什么意思？`,
      options,
      answer: options.indexOf(concept.meaning),
      explanation: `「${concept.term}」= ${concept.meaning}`,
      source: concept.source,
      stageName: stage.name,
    };
  }

  if (type === "choice-term") {
    const distractors = pick(wrongs.map((c) => c.term), 3);
    const options = shuffle([concept.term, ...distractors]);
    return {
      id: qid(),
      type,
      prompt: `下面哪个词指的是「${concept.meaning}」？`,
      options,
      answer: options.indexOf(concept.term),
      explanation: `「${concept.meaning}」说的是「${concept.term}」。`,
      source: concept.source,
      stageName: stage.name,
    };
  }

  // truefalse：用另一个概念的 meaning 冒充
  const wrong = pick(wrongs, 1)[0];
  const isTrue = Math.random() < 0.5;
  const shownMeaning = isTrue ? concept.meaning : wrong.meaning;
  const answer = isTrue ? 0 : 1;
  return {
    id: qid(),
    type,
    prompt: `「${concept.term}」指的是「${shownMeaning}」——这句话对吗？`,
    options: ["对", "错"],
    answer,
    explanation: isTrue
      ? `正确。「${concept.term}」= ${concept.meaning}`
      : `不对。「${concept.term}」是「${concept.meaning}」，题里那句话说的是「${wrong.term}」。`,
    source: concept.source,
    stageName: stage.name,
  };
}

const TYPES: QuestionType[] = ["choice-meaning", "choice-term", "truefalse"];

/**
 * 为一关生成一轮题目。
 * - 从该关 concepts 里随机抽 count 个（不重复）
 * - 每个 concept 随机分配题型
 * - 干扰项每次都从同关其他 concept 随机借 → 无法背板
 */
export function generateRound(stageId: number, count = 8): Question[] {
  const stage = GAME_STAGES.find((s) => s.id === stageId) ?? GAME_STAGES[0];
  const concepts = stage.concepts;
  const n = Math.min(count, concepts.length);
  const chosen = pick(concepts, n);
  return chosen.map((c, i) => {
    // 题型轮转 + 随机，保证一轮里三种题型都出现
    const type = i % 3 === 0 ? TYPES[Math.floor(Math.random() * TYPES.length)] : TYPES[i % TYPES.length];
    return makeQuestion(c, stage, type, concepts);
  });
}

/** 关卡解锁：上一关至少拿 2 星（正确率 ≥ 66%）才解锁下一关 */
export function isStageUnlocked(stageId: number, best: Record<number, number>): boolean {
  if (stageId === 1) return true;
  const prev = best[stageId - 1];
  return (prev ?? 0) >= 0.66;
}

/** 按正确率算星：≥90% 三星，≥66% 两星，否则一星 */
export function starsFor(ratio: number): number {
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.66) return 2;
  return 1;
}
