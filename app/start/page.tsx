import type { Metadata } from "next";
import Link from "next/link";
import { getLesson } from "@/lib/curriculum";

export const metadata: Metadata = {
  title: "新手指引",
  description:
    "5 分钟搞懂本地化是什么、新手最容易踩的坑、以及一条 5 步上手路径。完全零基础也能看懂。",
};

/** 新手 5 步最短路径：精选现有课程，按零基础顺序 */
const PATH = [
  {
    slug: "start-here",
    step: "第 1 步",
    goal: "先用起来",
    why: "别急着学理论。15 分钟让 AI 帮你做一件真实的小事，建立「这玩意儿真的能用」的感觉。",
  },
  {
    slug: "l10n-basics",
    step: "第 2 步",
    goal: "搞懂「本地化 ≠ 翻译」",
    why: "先把几个词搞清楚：翻译、本地化、源文、术语、占位符。词不懂，后面全是懵的。",
  },
  {
    slug: "l10n-translate",
    step: "第 3 步",
    goal: "做第一次正经翻译",
    why: "学会「术语一致 + 带上下文」，这是本地化翻译和随便翻的本质区别。",
  },
  {
    slug: "lqa-what-is",
    step: "第 4 步",
    goal: "学会「审」而不是「译」",
    why: "AI 已经把 80% 翻完了，你的角色是审稿人：找错、定级、放行。这是现在最值钱的技能。",
  },
  {
    slug: "inc-full-vs-delta",
    step: "第 5 步",
    goal: "跑通一个小流程",
    why: "全量表 vs 增量表，是本地化从「手工活」变成「流水线」的分水岭。",
  },
];

const MYTHS = [
  {
    emoji: "🈯",
    title: "以为「找翻译」就够了",
    truth:
      "直接翻会术语漂移、占位符丢失、语气不统一。真正要的是：术语表 + 上下文 + 风格指导，三样一起给 AI。",
  },
  {
    emoji: "🚀",
    title: "以为「翻完就能上线」",
    truth:
      "翻完只是第一步。还要审校（找错）、质检（机检）、锁定（回写）。跳过这些，上线后全是 bug。",
  },
  {
    emoji: "🤖",
    title: "以为「AI 翻完就不用人了」",
    truth:
      "AI 能翻对 80% 的基础句，但语气、文化梗、双关、翻译腔——这些它判不了，必须人把关。",
  },
];

const THREE_QUESTIONS = [
  {
    q: "母版语是什么？",
    a: "所有翻译以哪个语言为准（英文？中文？）。方向没定，后面全白做。",
    href: "/learn/l10n-decide-direction",
  },
  {
    q: "目标语是什么？",
    a: "要翻成哪几种语言。不同语种是不同的尺子（日语借汉字、韩语弃汉字）。",
    href: "/learn/lang-overview",
  },
  {
    q: "文本是什么类型？",
    a: "UI（怕长）、台词（怕出戏）、营销（怕平庸）、法律（怕歧义）——四种文本四套标准。",
    href: "/learn/genre-overview",
  },
];

const FAQ = [
  {
    q: "我完全没碰过翻译，能学吗？",
    a: "能。这套指引就是给零基础的。你不需要会翻译，需要的是学会「用 AI 翻 + 自己把关」。",
  },
  {
    q: "我要先学多久才能上手？",
    a: "第 1 步 15 分钟就能出结果。走到第 3 步（做第一次翻译）大概 1 小时。不用学完 60 课才开始。",
  },
  {
    q: "AI 翻译的质量能直接用吗？",
    a: "基础文本（UI、说明）常常能直接用；但台词、营销、文化梗需要人把关。判断标准在第 4 步。",
  },
  {
    q: "这和大厂的本地化流程一样吗？",
    a: "思路一样，规模不同。大厂是 5 人团队 + 多轮验收，你一个人可以先用这套流程跑小项目，再放大。",
  },
];

export default function StartPage() {
  return (
    <div className="container" style={{ paddingTop: 40 }}>
      {/* Hero */}
      <section className="section">
        <div style={{ maxWidth: 720 }}>
          <div className="eyebrow">新手指引</div>
          <h1 className="section-title" style={{ fontSize: "clamp(26px,3.6vw,40px)" }}>
            5 分钟搞懂：本地化到底是什么
          </h1>
          <p className="section-desc" style={{ fontSize: 16, lineHeight: 1.8 }}>
            一句话：<strong>本地化不是「把文字翻成另一种语言」，而是让另一种语言的玩家觉得「这就是为我做的」。</strong>
            <br />
            文字只是其中一小块，还有术语、文化、界面、质检。你不用学会翻译，你要学会的是——<strong>用 AI 翻，然后自己把关。</strong>
          </p>
          <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
            <Link href="/learn/start-here" className="btn btn-primary">
              从第 1 课开始 →
            </Link>
            <Link href="/learn" className="btn btn-ghost">
              看完整学习路径
            </Link>
          </div>
        </div>
      </section>

      {/* 翻译 ≠ 本地化 */}
      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">先分清一件事</div>
            <h2 className="section-title">翻译 ≠ 本地化</h2>
          </div>
        </div>
        <div className="grid grid-2">
          <div className="card">
            <div className="card-title" style={{ fontSize: 16 }}>🈶 翻译</div>
            <p className="card-desc">
              把 A 语言变成 B 语言，尽量字对字。一句「保存」翻成 Save，就完了。
              <br />
              <br />
              它只解决「看得懂」，不解决「用起来对不对」。
            </p>
          </div>
          <div className="card">
            <div className="card-title" style={{ fontSize: 16 }}>🌍 本地化</div>
            <p className="card-desc">
              让目标语言玩家觉得「这就是为我做的」：
              <br />
              · 术语统一（同一个词全片一个译法）
              <br />
              · 文化适配（梗、单位、日期都要换）
              <br />
              · 界面适配（长度、排版、方向）
              <br />
              · 质量把关（占位符、漏译、一致性）
            </p>
          </div>
        </div>
      </section>

      {/* 误区 */}
      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">先避开</div>
            <h2 className="section-title">新手最容易踩的 3 个坑</h2>
          </div>
        </div>
        <div className="grid grid-3">
          {MYTHS.map((m) => (
            <div key={m.title} className="card">
              <div style={{ fontSize: 28, marginBottom: 8 }}>{m.emoji}</div>
              <div className="card-title" style={{ fontSize: 16 }}>{m.title}</div>
              <p className="card-desc" style={{ fontSize: 14 }}>{m.truth}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 步路径 */}
      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">建议路线</div>
            <h2 className="section-title">新手 5 步，每步都有明确收获</h2>
            <p className="section-desc">
              不用走完 60 课。先走这 5 步，每一步学完都能立刻用上。
            </p>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {PATH.map((p) => {
            const lesson = getLesson(p.slug);
            if (!lesson) return null;
            return (
              <Link
                key={p.slug}
                href={`/learn/${p.slug}`}
                className="card hoverable"
                style={{ display: "flex", gap: 18, alignItems: "flex-start", textDecoration: "none" }}
              >
                <span
                  style={{
                    flex: "none",
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    display: "grid",
                    placeItems: "center",
                    fontSize: 12,
                    fontWeight: 800,
                    color: "#fff",
                    background: "linear-gradient(135deg,#0071e3,#5856d6)",
                    marginTop: 2,
                  }}
                >
                  {p.step.replace("第 ", "").replace(" 步", "")}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 11.5, color: "var(--muted-2)", fontWeight: 700 }}>
                      {p.step}
                    </span>
                    <span className="card-title" style={{ fontSize: 16 }}>{p.goal}</span>
                    <span style={{ fontSize: 12, color: "var(--muted-2)", marginLeft: "auto" }}>
                      {lesson.minutes} 分钟 · {lesson.title}
                    </span>
                  </div>
                  <p className="card-desc" style={{ fontSize: 14, marginTop: 6 }}>{p.why}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 三个问题 */}
      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">动手之前</div>
            <h2 className="section-title">先回答这 3 个问题</h2>
            <p className="section-desc">
              这是本地化一切决策的起点。答不清也没关系，点进去会教你怎么想。
            </p>
          </div>
        </div>
        <div className="grid grid-3">
          {THREE_QUESTIONS.map((t) => (
            <Link key={t.q} href={t.href} className="card hoverable">
              <div className="card-title" style={{ fontSize: 16 }}>{t.q}</div>
              <p className="card-desc" style={{ fontSize: 14 }}>{t.a}</p>
              <span className="link-arrow" style={{ display: "inline-block", marginTop: 8 }}>
                看这课 →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">可能想问</div>
            <h2 className="section-title">新手常见问题</h2>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {FAQ.map((f) => (
            <div key={f.q} className="card" style={{ padding: "16px 18px" }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>{f.q}</div>
              <p style={{ fontSize: 14, color: "var(--ink-soft)", margin: 0 }}>{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 收尾 CTA */}
      <section className="section" style={{ textAlign: "center", paddingBottom: 60 }}>
        <h2 className="section-title">准备好了吗？</h2>
        <p className="section-desc">15 分钟后，你会完成第一件「交给 AI 的本地化小事」。</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 18, flexWrap: "wrap" }}>
          <Link href="/learn/start-here" className="btn btn-primary">
            开始第 1 步 →
          </Link>
          <Link href="/#quiz" className="btn btn-ghost">
            先做个 3 问诊断
          </Link>
        </div>
      </section>
    </div>
  );
}
