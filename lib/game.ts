/**
 * 知识小游戏：题库 + 抽题引擎
 * ==============================
 * 题型 5 种：
 *  - choice-meaning / choice-term：四选一（选意思 / 选术语）
 *  - truefalse：判断对错
 *  - match：术语↔解释 点击配对
 *  - order：流程步骤排序
 * 游戏类型 3 种：闯关（分关卡）/ 限时挑战 / 无尽模式。
 * 随机性：选择题错误选项每次从同关其他概念随机借，排序题打乱，配对题右列打乱。
 */

export interface Concept {
  term: string;
  meaning: string;
  source: string;
}

/** 排序题用的流程（每关 2 个） */
export interface Flow {
  title: string;
  steps: string[];
  source: string;
}

export interface GameStage {
  id: number;
  emoji: string;
  name: string;
  desc: string;
  concepts: Concept[];
  flows: Flow[];
}

export type QuestionType = "choice-meaning" | "choice-term" | "truefalse" | "match" | "order";

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  /** choice / truefalse 用 */
  options: string[];
  answer: number;
  /** match 用 */
  matchLeft?: string[];
  matchRight?: string[];
  matchCorrect?: number[];
  /** order 用 */
  orderItems?: string[];
  orderCorrect?: number[];
  explanation: string;
  source: string;
  stageName: string;
}

// ---------------------------------------------------------------------------
// 题库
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
      { term: "角色设定", meaning: "给 AI 一个身份（「你是资深译审」），让它按这个视角和语气回答", source: "adv-system-prompt" },
      { term: "少样本", meaning: "举几个例子让 AI 照猫画虎，比抽象解释更管用", source: "prompt-advanced" },
      { term: "温度", meaning: "控制 AI 输出的随机性，越低越稳定，越高越发散", source: "prompt-advanced" },
      { term: "上下文窗口", meaning: "一次能塞给 AI 的最大信息量，超出的部分它看不到", source: "context-memory" },
      { term: "工具权限", meaning: "给 AI 工具时，明确限制它能做什么、不能做什么", source: "tools-and-permissions" },
      { term: "沙箱", meaning: "让 AI 在受控环境里运行，防止它乱动你的文件和系统", source: "tools-and-permissions" },
      { term: "评测", meaning: "用一组题反复测 AI 表现，看改提示词后有没有真的变好", source: "adv-agent-ops" },
      { term: "止损", meaning: "给 Agent 设停止条件，避免它陷入无限循环", source: "adv-agent-ops" },
    ],
    flows: [
      { title: "让 AI 做好一件小事", steps: ["说清目标", "给足上下文", "指定输出格式", "检查结果"], source: "start-here" },
      { title: "搭一个 Agent", steps: ["定目标", "给工具", "设权限边界", "设停止条件"], source: "agent-basics" },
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
      { term: "语域", meaning: "文本的正式程度：口语、书面、正式——译错语域会显得不专业", source: "l10n-basics" },
      { term: "语言膨胀率", meaning: "译文相对源文的长度比例，德语俄语天生偏高", source: "lang-length-rtl" },
      { term: "伪本地化", meaning: "用假译文（故意加长/加特殊字符）占位，测试界面容不容得下", source: "mlt-qa" },
      { term: "语境截图", meaning: "给译者看的界面截图，帮 TA 理解这段文本在哪个位置、干什么用", source: "l10n-translate" },
      { term: "一致性检查", meaning: "核对同一术语全项目是否用了同一个译法", source: "mlt-qa" },
      { term: "空状态", meaning: "界面里「暂无数据」「没有结果」这类文本，最容易被漏翻", source: "l10n-extract" },
      { term: "拼接句", meaning: "代码里把几段拼成的句子，翻译时要识别完整语义而不是逐段翻", source: "l10n-extract" },
      { term: "RTL 文本", meaning: "阿拉伯语等从右往左的文本，混排英文数字时方向会切换", source: "lang-length-rtl" },
    ],
    flows: [
      { title: "一次正经的翻译", steps: ["建术语表", "带上下文", "机翻初稿", "人工校订"], source: "l10n-translate" },
      { title: "交付前检查", steps: ["查占位符", "查术语一致", "查漏译", "查格式"], source: "mlt-delivery" },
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
      { term: "差异对比", meaning: "对比新旧源文，找出哪些是新增、哪些是变更", source: "inc-full-vs-delta" },
      { term: "术语命中", meaning: "检查译文是否用了术语表指定的译法", source: "inc-qa" },
      { term: "占位符校验", meaning: "检查 {0}、%s 是否原样保留、位置对不对", source: "inc-qa" },
      { term: "长度校验", meaning: "检查译文长度是否超过该语种的预算", source: "inc-qa" },
      { term: "夹带英文", meaning: "中译文里混入未翻译的英文——通常是漏译的征兆", source: "inc-qa" },
      { term: "专有名词豁免", meaning: "技能名、品牌名保留英文不算「夹带」，要设豁免规则", source: "inc-qa" },
      { term: "回滚", meaning: "把译文恢复到上一版，判据是「有没有硬伤 + 能不能定位原因」", source: "metric-trend" },
      { term: "快照", meaning: "每次改动前存一份，方便出问题时回滚", source: "inc-lock" },
    ],
    flows: [
      { title: "增量流水线四步", steps: ["算增量", "四件套翻译", "机检 QA", "锁定回写"], source: "inc-full-vs-delta" },
      { title: "锁定回写流程", steps: ["确认译文", "写回全量表", "冻结本批", "记快照"], source: "inc-lock" },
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
      { term: "七维", meaning: "MQM 的七个错误分类维度，从术语到格式，覆盖所有错误类型", source: "lqa-dimensions" },
      { term: "归一化", meaning: "把错误数折成「单位文本的分数」的算法，两套口径差 10 倍", source: "metric-score" },
      { term: "严重度", meaning: "错误分 minor/major/critical 三档，critical 单条即 FAIL", source: "metric-score" },
      { term: "放行闸门", meaning: "综合判定「发不发」的最后一道关，看三行不看一个数", source: "lqa-run-flow" },
      { term: "误报", meaning: "机器报错但其实是正确的（如韩语分写规则），要默认关闭", source: "lang-korean" },
      { term: "漏报", meaning: "机器没报但其实是错的——所以机检之外还要有人读", source: "inc-qa" },
      { term: "母语评审", meaning: "让目标语玩家通读译文，抓住译者自己「闻不到」的翻译腔", source: "l10n-decide-gate" },
      { term: "置信度", meaning: "每个判断标注「有多确定」，低置信度的必须人审", source: "lqa-ai-vs-human" },
    ],
    flows: [
      { title: "LQA 审校六闸门", steps: ["定方向", "查术语", "查语义", "查结构", "给放行结论"], source: "lqa-dimensions" },
      { title: "放行判定三行", steps: ["算质量分", "查 Critical", "查未决项", "给结论"], source: "lqa-run-flow" },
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
      { term: "母版语冻结", meaning: "把源文方向写死并记录冻结时点，方向不定不许动手", source: "l10n-decide-direction" },
      { term: "验收漏斗", meaning: "文化专员→翻译→校审→母语玩家 层层过滤，验收要有真玩家", source: "l10n-decide-gate" },
      { term: "供应商", meaning: "承接翻译的外包方，负责落地译法、自证质量", source: "l10n-decide-ownership" },
      { term: "甲方", meaning: "定方向、给预算、最终签字的一方，不插手每个词的译法", source: "l10n-decide-ownership" },
      { term: "语种负责人", meaning: "统筹某个语种、验收、仲裁的那个人", source: "l10n-decide-ownership" },
      { term: "势", meaning: "产业成熟度和用户规模，立项先看它，再看差异化", source: "l10n-decide-position" },
      { term: "差异化", meaning: "避开内卷的独特定位，顺势是为了有本钱做不一样的东西", source: "l10n-decide-position" },
      { term: "同步能力", meaning: "多语种同时交付的组织能力，最慢的语种决定整体工期", source: "l10n-decide-ship" },
    ],
    flows: [
      { title: "本地化立项四步", steps: ["看势", "问差异化", "定母版语", "立质量门"], source: "l10n-decide-position" },
      { title: "供应商验收漏斗", steps: ["文化专员拆解", "翻译出稿", "校审把关", "母语玩家评审"], source: "l10n-decide-gate" },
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
      { term: "复合词", meaning: "德语把多个词拼成一个，导致译文特别长", source: "lang-length-rtl" },
      { term: "变体", meaning: "同一语言的地区版本，西语、阿语都有——先声明再做", source: "lang-spanish" },
      { term: "性别变位", meaning: "阿拉伯语名词、动词按性别变化，性别错了整句别扭", source: "lang-length-rtl" },
      { term: "镜像布局", meaning: "RTL 界面整体翻转，标点、图标朝向都要跟着换", source: "lang-length-rtl" },
      { term: "截断", meaning: "译文太长被界面切掉，只能真机上看，不能只看文本", source: "genre-ui" },
      { term: "抽样分层", meaning: "混杂文本按类型分层抽，避免 UI 短条淹没长文本", source: "metric-sampling" },
      { term: "短样本", meaning: "少于 250 词的文本不评分数，转成逐条审", source: "metric-sampling" },
      { term: "趋势", meaning: "多批分数的走势比单批更可信，但要先确认口径没变", source: "metric-trend" },
    ],
    flows: [
      { title: "建质量通过线", steps: ["跑代表性样本", "回看历史批次", "划一条线", "持续校准"], source: "metric-passline" },
      { title: "度量闭环", steps: ["算分", "定线", "抽样", "读趋势"], source: "metric-trend" },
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
  return `q${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}-${seq}`;
}

function makeChoice(
  concept: Concept,
  stage: GameStage,
  type: "choice-meaning" | "choice-term",
  others: Concept[]
): Question {
  const wrongs = others.filter((c) => c.term !== concept.term);
  if (type === "choice-meaning") {
    const distractors = pick(wrongs.map((c) => c.meaning), 3);
    const options = shuffle([concept.meaning, ...distractors]);
    return {
      id: qid(), type, prompt: `「${concept.term}」是什么意思？`, options,
      answer: options.indexOf(concept.meaning),
      explanation: `「${concept.term}」= ${concept.meaning}`,
      source: concept.source, stageName: stage.name,
    };
  }
  const distractors = pick(wrongs.map((c) => c.term), 3);
  const options = shuffle([concept.term, ...distractors]);
  return {
    id: qid(), type, prompt: `下面哪个词指的是「${concept.meaning}」？`, options,
    answer: options.indexOf(concept.term),
    explanation: `「${concept.meaning}」说的是「${concept.term}」。`,
    source: concept.source, stageName: stage.name,
  };
}

function makeTrueFalse(concept: Concept, stage: GameStage, others: Concept[]): Question {
  const wrong = pick(others.filter((c) => c.term !== concept.term), 1)[0];
  const isTrue = Math.random() < 0.5;
  const shown = isTrue ? concept.meaning : wrong.meaning;
  return {
    id: qid(), type: "truefalse",
    prompt: `「${concept.term}」指的是「${shown}」——这句话对吗？`,
    options: ["对", "错"], answer: isTrue ? 0 : 1,
    explanation: isTrue
      ? `正确。「${concept.term}」= ${concept.meaning}`
      : `不对。「${concept.term}」是「${concept.meaning}」，题里那句话说的是「${wrong.term}」。`,
    source: concept.source, stageName: stage.name,
  };
}

function makeMatch(stage: GameStage, count = 4): Question {
  const chosen = pick(stage.concepts, count);
  const left = chosen.map((c) => c.term);
  const correct = chosen.map((_, i) => i);
  const right = shuffle(chosen).map((c) => c.meaning);
  // 打乱后 right 的顺序 = correct 映射（correct[i] = 第 i 个 left 对应的 right 索引）
  const matchCorrect = chosen.map((c) => right.indexOf(c.meaning));
  return {
    id: qid(), type: "match",
    prompt: "把左边的术语和右边的解释配对（先点左边，再点右边）",
    options: [], answer: -1,
    matchLeft: left, matchRight: right, matchCorrect,
    explanation: chosen.map((c) => `「${c.term}」= ${c.meaning}`).join("；"),
    source: chosen[0]?.source ?? stage.concepts[0].source, stageName: stage.name,
  };
}

function makeOrder(stage: GameStage): Question {
  const flow = pick(stage.flows, 1)[0] ?? { title: "", steps: [], source: "" };
  const correct = flow.steps.map((_, i) => i);
  const items = shuffle(flow.steps);
  const orderCorrect = flow.steps.map((s) => items.indexOf(s));
  return {
    id: qid(), type: "order",
    prompt: `把「${flow.title}」的正确顺序排出来（按先后点）`,
    options: [], answer: -1,
    orderItems: items, orderCorrect,
    explanation: `正确顺序：${flow.steps.join(" → ")}`,
    source: flow.source, stageName: stage.name,
  };
}

const SIMPLE_TYPES: QuestionType[] = ["choice-meaning", "choice-term", "truefalse"];

/**
 * 生成一关一轮题目：混合题型，8 题。
 * - 6 道单概念题（choice / truefalse）
 * - 1 道配对 + 1 道排序
 */
export function generateRound(stageId: number, count = 8): Question[] {
  const stage = GAME_STAGES.find((s) => s.id === stageId) ?? GAME_STAGES[0];
  const concepts = stage.concepts;
  const simpleCount = Math.max(2, count - 2);
  const chosen = pick(concepts, Math.min(simpleCount, concepts.length));
  const simple: Question[] = chosen.map((c, i) => {
    const t = SIMPLE_TYPES[i % SIMPLE_TYPES.length];
    if (t === "truefalse") return makeTrueFalse(c, stage, concepts);
    return makeChoice(c, stage, t as "choice-meaning" | "choice-term", concepts);
  });
  const match = makeMatch(stage, 4);
  const order = makeOrder(stage);
  return shuffle([...simple, match, order]);
}

/** 跨关卡抽题（限时/无尽模式用），可指定要哪些关卡 */
export function generateMixed(count = 20, stageIds?: number[]): Question[] {
  const stages = GAME_STAGES.filter((s) => !stageIds || stageIds.includes(s.id));
  const pool: Concept[] = stages.flatMap((s) => s.concepts);
  const chosen = pick(pool, Math.min(count, pool.length));
  const out: Question[] = [];
  chosen.forEach((c, i) => {
    const stage = stages.find((s) => s.concepts.some((x) => x.term === c.term)) ?? stages[0];
    const others = pool;
    const t = SIMPLE_TYPES[i % SIMPLE_TYPES.length];
    if (t === "truefalse") out.push(makeTrueFalse(c, stage, others));
    else out.push(makeChoice(c, stage, t as "choice-meaning" | "choice-term", others));
  });
  return shuffle(out);
}

export function isStageUnlocked(stageId: number, best: Record<number, number>): boolean {
  if (stageId === 1) return true;
  return (best[stageId - 1] ?? 0) >= 0.66;
}

export function starsFor(ratio: number): number {
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.66) return 2;
  return 1;
}
