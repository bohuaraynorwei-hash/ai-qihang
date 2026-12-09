import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "知识小游戏",
  description:
    "边玩边记的本地化知识测试：按课程分 6 关，随机出题、答错给归因。背板没用，得真懂。",
};

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
