import type { Metadata } from "next";
import { Playground } from "@/components/playground/Playground";

export const metadata: Metadata = {
  title: "Playground — RenderOps",
  description: "Test prompts and stream responses from your model.",
};

export default function PlaygroundPage() {
  return <Playground />;
}
