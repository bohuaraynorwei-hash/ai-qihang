import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "知识小游戏",
  description:
    "六种玩法的本地化知识游戏：闯关、限时、无尽、翻牌记忆、快闪判断、爬塔生存。题库随机出题、答错给归因，背板没用。",
};

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
