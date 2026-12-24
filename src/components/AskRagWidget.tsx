"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import type { ProfileData } from "@/data/profile";
import { answerPortfolioQuestion, type RagAnswer } from "@/lib/rag";

interface AskRagWidgetProps {
  profile: ProfileData;
  externalQuestion?: { text: string; nonce: number } | null;
}

const SUGGESTED_QUESTIONS = [
  "What does he build?",
  "Where has he worked?",
  "Is he available?",
  "What is his tech stack?",
] as const;

export function AskRagWidget({
  profile,
  externalQuestion,
}: AskRagWidgetProps) {
  const [activeQuestion, setActiveQuestion] = useState<string>(
    SUGGESTED_QUESTIONS[0]
  );
  const [result, setResult] = useState<RagAnswer>(() =>
    answerPortfolioQuestion(SUGGESTED_QUESTIONS[0], profile)
  );
  const [inputValue, setInputValue] = useState<string>("");

  useEffect(() => {
    if (!externalQuestion?.text) return;
    setActiveQuestion(externalQuestion.text);
    setResult(answerPortfolioQuestion(externalQuestion.text, profile));
    setInputValue("");
  }, [externalQuestion, profile]);

  const runQuestion = (question: string) => {
    const clean = question.trim();
    if (!clean) return;
    setActiveQuestion(clean);
    setResult(answerPortfolioQuestion(clean, profile));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!inputValue.trim()) return;
    runQuestion(inputValue);
    setInputValue("");
  };

  return (
    <div className="overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#121212]">
      {/* Answer Area */}
      <div className="p-6 sm:p-7" aria-live="polite">
        <p className="font-mono text-[13px] text-[#8f8f8f]">
          <span aria-hidden="true" className="mr-2 text-[#8f8f8f]">
            ›
          </span>
          <span>{result.question}</span>
        </p>

        <p
          key={`${result.question}-${result.source}`}
          className="animate-fade-in mt-4 text-[16px] leading-[1.6] text-[#ededed] sm:text-[17px]"
        >
          {result.answer}
        </p>

        {/* Source Citation Pill(s) */}
        <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="text-[#8f8f8f]">
            {result.sources.length > 1 ? "sources:" : "source:"}
          </span>
          {result.sources.map((src) => {
            const isExternal =
              src.href.endsWith(".pdf") || src.href.startsWith("/llms");
            return isExternal ? (
              <a
                key={src.label}
                href={src.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[3px] bg-[#34d399] px-1.5 py-0.5 font-mono text-[12px] font-medium text-[#0a0a0a] transition-opacity hover:opacity-90"
              >
                {src.label}
              </a>
            ) : (
              <Link
                key={src.label}
                href={src.href}
                className="rounded-[3px] bg-[#34d399] px-1.5 py-0.5 font-mono text-[12px] font-medium text-[#0a0a0a] transition-opacity hover:opacity-90"
              >
                {src.label}
              </Link>
            );
          })}
        </div>

        {/* Suggested Question Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((q) => {
            const isActive =
              activeQuestion.toLowerCase() === q.toLowerCase();
            return (
              <button
                key={q}
                type="button"
                onClick={() => runQuestion(q)}
                className={`h-9 rounded-full px-4 text-[13px] font-medium transition-colors ${
                  isActive
                    ? "bg-[#ededed] text-[#0a0a0a]"
                    : "border border-white/[0.14] bg-transparent text-[#8f8f8f] hover:border-white/[0.28] hover:text-[#ededed]"
                }`}
              >
                {q}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-3 border-t border-white/[0.08] px-6 py-3.5"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Or type your own question..."
          className="h-10 flex-1 bg-transparent text-[14px] text-[#ededed] placeholder:text-[#8f8f8f] focus:outline-none"
          aria-label="Ask a question about Humair Shoukat"
        />
        <button
          type="submit"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#ededed] text-[#0a0a0a] transition-opacity hover:opacity-90"
          aria-label="Ask question"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
