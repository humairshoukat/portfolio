import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0a] px-6 text-[#ededed]">
      <div className="w-full max-w-lg rounded-[14px] border border-white/[0.08] bg-[#121212] p-7">
        <p className="font-mono text-xs text-[#34d399]">404 // not found</p>
        <h1 className="mt-3 text-2xl font-medium tracking-tight text-[#ededed]">
          This page does not exist.
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#8f8f8f]">
          The requested page could not be found. Return to the portfolio home
          page, browse the API documentation, or inspect the machine-readable
          Markdown dossier.
        </p>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link href="/" className="btn-primary h-10 px-4 text-xs">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>
          <Link href="/docs" className="btn-ghost h-10 px-4 text-xs">
            <span>API Docs</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <a href="/llms.txt" className="btn-ghost h-10 px-4 text-xs">
            <span>llms.txt</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
