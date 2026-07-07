"use client";

import { useState } from "react";
import { StatusBar } from "@/components/dashboard/StatusBar";
import { DocsSidebar } from "./DocsSidebar";
import { DocsTopBar } from "./DocsTopBar";
import { DocsContent } from "./DocsContent";
import { DocsRightRail } from "./DocsRightRail";
import { DocsAgentProvider } from "./agent/DocsAgentContext";
import { AgentChatPanel } from "./agent/AgentChatPanel";
import { AskQuestionBar } from "./agent/AskQuestionBar";

const SCROLL_ID = "docs-scroll";

const COPY_SNIPPET = `npm install @renderops/sdk
export RENDEROPS_API_KEY=rk_live_...`;

export function DocsShell({ email, tier }: { email: string; tier: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState("introduction");

  function goToAnchor(anchor: string) {
    setActiveAnchor(anchor);
    document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function copySnippet() {
    navigator.clipboard?.writeText(COPY_SNIPPET).catch(() => {});
  }

  return (
    <DocsAgentProvider>
      <div className="font-ui min-h-screen bg-black text-white">
        <DocsSidebar
          email={email}
          tier={tier}
          collapsed={collapsed}
          onAnchor={goToAnchor}
          activeAnchor={activeAnchor}
        />
        <div
          className={`flex h-screen flex-col transition-[margin] duration-200 ${
            collapsed ? "ml-0" : "ml-64"
          }`}
        >
          <DocsTopBar onMenu={() => setCollapsed((c) => !c)} onCopySnippet={copySnippet} />
          <main id={SCROLL_ID} className="flex-1 overflow-y-auto">
            <div className="mx-auto flex max-w-[1180px]">
              <div className="flex min-w-0 flex-1 flex-col">
                <DocsContent />
                <AskQuestionBar />
              </div>
              <DocsRightRail scrollRootId={SCROLL_ID} />
            </div>
          </main>
          <StatusBar />
        </div>
        <AgentChatPanel />
      </div>
    </DocsAgentProvider>
  );
}
