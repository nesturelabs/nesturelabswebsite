"use client";

import { Component, type ReactNode } from "react";
import type { SiteContent } from "@nesturelabs/content";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { RoboSpider } from "./RoboSpider";

/** If the spider ever throws, the visitor gets the plain chat button instead of a broken page. */
class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.error("[robospider] fell back to the chat button:", err);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** The AI chat: carried by the robot spider, or the original round button when it's switched off in Site Content. */
export function RoboSpiderMount({ companyName, chatSpider }: { companyName: string; chatSpider: SiteContent["chatSpider"] }) {
  const plain = <ChatWidget companyName={companyName} />;
  if (chatSpider.enabled === "off") return plain;
  return (
    <Boundary fallback={plain}>
      <RoboSpider companyName={companyName} greeting={chatSpider.greeting} hints={chatSpider.hints} />
    </Boundary>
  );
}
