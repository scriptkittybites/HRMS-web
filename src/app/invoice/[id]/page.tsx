import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { InvoicePrintBar } from "@/components/booking/InvoicePrintBar";
import { DaffodilCrest } from "@/components/ui/DaffodilCrest";
import { QrCodeSvg } from "@/components/ui/QrCodeSvg";
import { formatBDT } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface InvoiceRecord {
  id: string;
  booking_ref: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  check_in: string;
  check_out: string;
  status: string;
  locked_nightly_rate: number;
  locked_discount_percent: number;
  subtotal: number;
  vat_amount: number;
  total_amount: number;
  created_at: string;
  room_number: string;
  floor: number;
  category_name: string;
}

async function InvoiceLoader({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;

  if (!UUID_REGEX.test(id)) {
    notFound();
  }

  const supabase = await createClient();
  let invoice: InvoiceRecord | null = null;

  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "get_booking_invoice",
    { p_booking_id: id }
  );

  if (!rpcError && Array.isArray(rpcData) && rpcData.length > 0) {
    invoice = rpcData[0] as InvoiceRecord;
  } else {
    // Fallback for authenticated staff if get_booking_invoice RPC has not been run yet
    const { data: row } = await supabase
      .from("bookings")
      .select(
        "id, booking_ref, guest_name, guest_email, guest_phone, check_in, check_out, status, locked_nightly_rate, locked_discount_percent, subtotal, vat_amount, total_amount, created_at, rooms!inner(room_number, floor, room_categories!inner(name))"
      )
      .eq("id", id)
      .maybeSingle();

    if (row) {
      const roomObj = Array.isArray(row.rooms) ? row.rooms[0] : row.rooms;
      const rawCat = roomObj?.room_categories;
      const catObj = Array.isArray(rawCat) ? rawCat[0] : rawCat;

      invoice = {
        id: row.id,
        booking_ref: row.booking_ref,
        guest_name: row.guest_name,
        guest_email: row.guest_email,
        guest_phone: row.guest_phone,
        check_in: row.check_in,
        check_out: row.check_out,
        status: row.status,
        locked_nightly_rate: Number(row.locked_nightly_rate),
        locked_discount_percent: Number(row.locked_discount_percent),
        subtotal: Number(row.subtotal),
        vat_amount: Number(row.vat_amount),
        total_amount: Number(row.total_amount),
        created_at: row.created_at,
        room_number: roomObj?.room_number ?? "—",
        floor: roomObj?.floor ?? 1,
        category_name: catObj?.name ?? "Suite",
      };
    }
  }

  if (!invoice) {
    notFound();
  }

  const nights = Math.max(
    1,
    Math.round(
      (new Date(invoice.check_out).getTime() -
        new Date(invoice.check_in).getTime()) /
        (1000 * 60 * 60 * 24)
    ) || 1
  );

  const lockedBase = Number(invoice.locked_nightly_rate);
  const lockedDiscount = Number(invoice.locked_discount_percent);
  const grossBeforeDiscount = Number((lockedBase * nights).toFixed(2));
  const discountDeduction = Number(
    (grossBeforeDiscount - Number(invoice.subtotal)).toFixed(2)
  );
  const issuedDate = new Date(invoice.created_at).toISOString().split("T")[0];

  return (
    <div className="space-y-6">
      <InvoicePrintBar />

      <article className="max-w-4xl w-full mx-auto rounded-3xl border border-border bg-surface text-ink p-8 sm:p-12 shadow-2xl space-y-8 print:rounded-none print:border-neutral-300 print:bg-white print:text-black print:shadow-none print:p-6">
        {/* Letterhead */}
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-8 border-b border-border print:border-neutral-300">
          <div className="flex items-start gap-4">
            <DaffodilCrest className="w-12 h-12 text-gold shrink-0 print:text-amber-800" />
            <div className="space-y-1">
              <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-[0.18em] uppercase">
                THE DAFFODIL
              </h1>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-gold print:text-amber-800">
                Grand Hotel &amp; Residences · Dhaka
              </p>
              <p className="text-xs text-muted print:text-neutral-600">
                Plot 42, Gulshan Avenue, Diplomatic Enclave, Dhaka 1212 · BIN:
                004928173-0101
              </p>
            </div>
          </div>

          <div className="sm:text-right space-y-1">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-gold print:text-amber-800">
              Official 15% VAT Tax Invoice
            </p>
            <p className="font-mono text-lg font-semibold">
              {invoice.booking_ref}
            </p>
            <p className="font-mono text-xs text-muted print:text-neutral-600">
              Issued: {issuedDate} · Status:{" "}
              <span className="uppercase font-semibold">{invoice.status}</span>
            </p>
          </div>
        </header>

        {/* Guest & Suite Metadata */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-8 border-b border-border print:border-neutral-300">
          <div className="space-y-1.5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold print:text-amber-800">
              Billed To Guest
            </p>
            <p className="font-serif text-2xl font-semibold">
              {invoice.guest_name}
            </p>
            <p className="text-sm text-muted print:text-neutral-700">
              {invoice.guest_email}
            </p>
            <p className="font-mono text-xs text-muted print:text-neutral-700">
              {invoice.guest_phone}
            </p>
          </div>

          <div className="space-y-1.5 sm:text-right">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold print:text-amber-800">
              Residence Details
            </p>
            <p className="font-serif text-2xl font-semibold">
              Suite {invoice.room_number} · {invoice.category_name}
            </p>
            <p className="font-mono text-xs text-muted print:text-neutral-700">
              Floor 0{invoice.floor} · {nights}{" "}
              {nights === 1 ? "Night" : "Nights"}
            </p>
            <p className="font-mono text-xs text-muted print:text-neutral-700">
              Stay: {invoice.check_in} → {invoice.check_out}
            </p>
          </div>
        </section>

        {/* Itemized Locked Tariff & 15% VAT Ledger */}
        <section className="space-y-4">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border print:border-neutral-300 font-mono text-xs uppercase tracking-[0.18em] text-muted print:text-neutral-600">
                <th className="py-3">Description</th>
                <th className="py-3 text-right">Rate / Qty</th>
                <th className="py-3 text-right">Amount (BDT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 print:divide-neutral-200 text-sm">
              <tr>
                <td className="py-4">
                  <p className="font-medium">
                    Accommodation — {invoice.category_name} (Suite{" "}
                    {invoice.room_number})
                  </p>
                  <p className="text-xs text-muted print:text-neutral-600">
                    Locked nightly base tariff snapshot at reservation
                  </p>
                </td>
                <td className="py-4 text-right font-mono text-xs">
                  {formatBDT(lockedBase)} × {nights}
                </td>
                <td className="py-4 text-right font-mono font-medium">
                  {formatBDT(grossBeforeDiscount)}
                </td>
              </tr>

              {lockedDiscount > 0 && (
                <tr>
                  <td className="py-4">
                    <p className="font-medium">
                      Locked Seasonal Privilege ({lockedDiscount}% Off)
                    </p>
                    <p className="text-xs text-muted print:text-neutral-600">
                      Applied automatically at booking confirmation
                    </p>
                  </td>
                  <td className="py-4 text-right font-mono text-xs">
                    −{lockedDiscount}%
                  </td>
                  <td
                    className="py-4 text-right font-mono font-medium print:text-emerald-700"
                    style={{ color: "var(--status-available)" }}
                  >
                    −{formatBDT(discountDeduction)}
                  </td>
                </tr>
              )}

              <tr>
                <td className="py-4 font-medium">Net Accommodation Subtotal</td>
                <td className="py-4 text-right font-mono text-xs">—</td>
                <td className="py-4 text-right font-mono font-medium">
                  {formatBDT(Number(invoice.subtotal))}
                </td>
              </tr>

              <tr>
                <td className="py-4">
                  <p className="font-medium">Bangladesh Government VAT (15%)</p>
                  <p className="text-xs text-muted print:text-neutral-600">
                    Statutory hospitality VAT on net accommodation
                  </p>
                </td>
                <td className="py-4 text-right font-mono text-xs">15.00%</td>
                <td className="py-4 text-right font-mono font-medium">
                  {formatBDT(Number(invoice.vat_amount))}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="pt-4 border-t-2 border-gold/50 print:border-neutral-800 flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-muted print:text-neutral-700">
              Total Locked Payable (BDT)
            </span>
            <span className="font-mono text-2xl sm:text-3xl font-bold text-gold print:text-black">
              {formatBDT(Number(invoice.total_amount))}
            </span>
          </div>
        </section>

        {/* Verification QR & Certification Footer */}
        <footer className="pt-8 border-t border-border print:border-neutral-300 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1 max-w-lg">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-gold print:text-amber-800">
              Immutable Tariff Guarantee
            </p>
            <p className="text-xs text-muted print:text-neutral-600 leading-relaxed">
              This invoice reflects the exact BDT rate and seasonal discount
              locked at booking time. Subsequent tariff updates never alter this
              document.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="p-1.5 rounded-xl bg-white border border-border">
              <QrCodeSvg value={`/invoice/${invoice.id}`} size={68} />
            </div>
            <div className="font-mono text-[11px] text-muted print:text-neutral-600">
              <p className="font-semibold text-ink print:text-black">
                Verified Folio
              </p>
              <p>{invoice.booking_ref}</p>
            </div>
          </div>
        </footer>
      </article>
    </div>
  );
}

export default function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="min-h-screen bg-canvas text-ink px-4 sm:px-8 py-10 print:bg-white print:p-0">
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto h-[540px] rounded-3xl border border-border bg-surface/60 animate-pulse flex items-center justify-center font-mono text-xs uppercase tracking-[0.24em] text-muted">
            Generating Official 15% VAT Invoice...
          </div>
        }
      >
        <InvoiceLoader params={params} />
      </Suspense>
    </main>
  );
}
