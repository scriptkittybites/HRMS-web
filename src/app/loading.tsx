import { DaffodilCrest } from "@/components/ui/DaffodilCrest";

export default function RootLoading() {
  return (
    <main className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center gap-4 px-6">
      <DaffodilCrest className="w-10 h-10 text-gold animate-pulse" />
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-muted">
        Illuminating THE DAFFODIL...
      </p>
    </main>
  );
}
