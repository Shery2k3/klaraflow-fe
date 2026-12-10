import type { Metadata } from "next";
import { DemoWorkspace } from "@/features/unicore/demo-workspace";

export const metadata: Metadata = {
  title: "UniCore | Campus desk",
  description: "An interactive university operations simulation.",
};

export default function DemoPage() {
  return <DemoWorkspace />;
}
