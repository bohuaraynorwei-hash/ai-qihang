import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "知识小游戏",
  description:
    "七种玩法的本地化知识游戏：闯关、限时、无尽、翻牌记忆、快闪判断、爬塔生存、模拟经营。题库随机、答错归因，背板没用。",
};

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
