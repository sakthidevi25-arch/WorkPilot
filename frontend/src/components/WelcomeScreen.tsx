import { ArrowUpRight, BookOpenCheck, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { WELCOME_CARDS, type WelcomeCard } from "../lib/constants";

interface WelcomeScreenProps {
  onSelectCard: (card: WelcomeCard) => void;
}

export default function WelcomeScreen({ onSelectCard }: WelcomeScreenProps) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="animate-fade-up text-center">
        <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-brand-500/20 to-sky-500/20 blur-2xl" />
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-sky-500 shadow-[0_18px_40px_-24px_rgba(115,87,232,0.9)]">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E0F5] bg-white px-3 py-1 text-[11px] font-medium text-brand-600 shadow-sm">
          <Sparkles className="h-3 w-3" />
          AI Engineering Partner
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#28243D] sm:text-3xl">
          Your AI Engineering Partner
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-[#77738D]">
          Build smarter. Debug faster. Ship confidently.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {WELCOME_CARDS.map((card, index) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => onSelectCard(card)}
              className="group animate-fade-up rounded-2xl border border-[#E5E0F5] bg-white p-4 text-left shadow-[0_16px_40px_-28px_rgba(40,36,61,0.18)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_50px_-28px_rgba(115,87,232,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.gradient}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-3 flex items-start justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#28243D]">{card.title}</h2>
                <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9b97b5] transition group-hover:text-brand-600" />
              </div>
              <p className="mt-1 text-xs leading-5 text-[#77738D]">{card.description}</p>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <BookOpenCheck className="h-3.5 w-3.5" />
          Citations for every document answer
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Zap className="h-3.5 w-3.5" />
          Tools run deterministically
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" />
          Demo-safe by default
        </span>
      </div>
    </div>
  );
}
