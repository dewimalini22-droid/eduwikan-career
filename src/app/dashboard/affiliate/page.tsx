"use client";

import { Banknote, Check, Clock, Copy, Link2, MousePointerClick, ShoppingCart, Wallet, XCircle } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useMember } from "@/components/dashboard/member-context";
import { Badge, Button, Card, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { CONTACT, PRODUCT_META, formatRupiah } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { Affiliate, AffiliateCommission, AffiliatePayout, AffiliateSettings } from "@/lib/types";
import { formatDate } from "@/lib/utils";

type Stats = { clicks: number; clicks_30d: number; sales: number; unpaid: number; paid: number };
const CODE_RE = /^[a-z0-9][a-z0-9-]{2,23}$/;

export default function AffiliatePage() {
  const { user, profile } = useMember();
  const [aff, setAff] = useState<Affiliate | null | undefined>(undefined);
  const [settings, setSettings] = useState<AffiliateSettings | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const [a, s] = await Promise.all([
      supabase.from("affiliates").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("affiliate_settings").select("commission_percent,min_payout,is_open").maybeSingle(),
    ]);
    setAff((a.data as Affiliate) ?? null);
    setSettings((s.data as AffiliateSettings) ?? { commission_percent: 20, min_payout: 50000, is_open: true });
  }, [user.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  if (aff === undefined || !settings) return <Spinner />;

  return (
    <div className="animate-fade-up">
      <PageHeader title="Affiliate Eduwikan" description={`Bagikan link kamu, dapet komisi ${aff?.commission_percent ?? settings.commission_percent}% tiap ada yang beli produk Eduwikan lewat link itu.`} />
      {!aff ? (
        <JoinForm settings={settings} suggested={(profile?.full_name || user.email || "").split(/[\s@]/)[0]} onDone={load} />
      ) : aff.status === "approved" ? (
        <ApprovedView aff={aff} settings={settings} onSaved={load} />
      ) : (
        <Card className="flex items-start gap-4 p-6">
          {aff.status === "pending" ? <Clock className="h-6 w-6 shrink-0 text-amber-500" /> : <XCircle className="h-6 w-6 shrink-0 text-red-500" />}
          <div>
            <p className="font-bold text-navy-dark">
              {aff.status === "pending" ? "Pendaftaranmu lagi dicek admin" : aff.status === "rejected" ? "Pendaftaran affiliate belum disetujui" : "Akun affiliate kamu lagi dinonaktifkan"}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {aff.status === "pending"
                ? "Biasanya nggak lama kok. Begitu disetujui, link affiliate kamu langsung muncul di sini."
                : `Kalau ada pertanyaan, chat admin di WhatsApp ${CONTACT.whatsappLabel} ya.`}
            </p>
            {aff.admin_note && aff.status !== "pending" && <p className="mt-3 rounded-lg bg-light px-3 py-2 text-sm text-slate-600">Catatan admin: {aff.admin_note}</p>}
          </div>
        </Card>
      )}
    </div>
  );
}

function PayoutFields({ f, setF }: { f: PayoutForm; setF: (f: PayoutForm) => void }) {
  return (
    <>
      <Field label="Terima komisi lewat">
        <Select value={f.payout_method} onChange={(e) => setF({ ...f, payout_method: e.target.value as PayoutForm["payout_method"] })}>
          <option value="bank">Transfer bank</option>
          <option value="ewallet">E-wallet</option>
        </Select>
      </Field>
      <Field label={f.payout_method === "bank" ? "Nama bank" : "Nama e-wallet"}>
        <Input value={f.payout_provider} onChange={(e) => setF({ ...f, payout_provider: e.target.value })} placeholder={f.payout_method === "bank" ? "BCA, Mandiri, BRI..." : "DANA, GoPay, OVO..."} />
      </Field>
      <Field label={f.payout_method === "bank" ? "Nomor rekening" : "Nomor HP e-wallet"}>
        <Input value={f.payout_account} onChange={(e) => setF({ ...f, payout_account: e.target.value })} inputMode="numeric" />
      </Field>
      <Field label="Atas nama">
        <Input value={f.payout_name} onChange={(e) => setF({ ...f, payout_name: e.target.value })} />
      </Field>
    </>
  );
}

type PayoutForm = { payout_method: "bank" | "ewallet"; payout_provider: string; payout_account: string; payout_name: string };

function validPayout(f: PayoutForm) {
  if (!f.payout_provider.trim() || !f.payout_account.trim() || f.payout_name.trim().length < 3) return "Lengkapi data penerima komisi dulu ya.";
  return null;
}

function JoinForm({ settings, suggested, onDone }: { settings: AffiliateSettings; suggested: string; onDone: () => void }) {
  const { user } = useMember();
  const toast = useToast();
  const [code, setCode] = useState(suggested.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 20));
  const [promo, setPromo] = useState("");
  const [p, setP] = useState<PayoutForm>({ payout_method: "bank", payout_provider: "", payout_account: "", payout_name: "" });
  const [saving, setSaving] = useState(false);

  if (!settings.is_open) {
    return (
      <Card className="p-6">
        <p className="font-bold text-navy-dark">Pendaftaran affiliate lagi ditutup</p>
        <p className="mt-1 text-sm text-slate-500">Pantau Instagram {CONTACT.instagramHandle} buat info pembukaan berikutnya ya.</p>
      </Card>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const c = code.trim().toLowerCase();
    if (!CODE_RE.test(c)) return toast.error("Kode 3-24 karakter: huruf kecil, angka, atau tanda minus.");
    const err = validPayout(p);
    if (err) return toast.error(err);
    setSaving(true);
    const { error } = await createClient()
      .from("affiliates")
      .insert({ user_id: user.id, code: c, promo_note: promo.trim() || null, ...p });
    setSaving(false);
    if (error) return toast.error(error.message.includes("duplicate") || error.message.includes("unique") ? "Kode itu udah dipakai orang lain, coba yang lain." : error.message);
    toast.success("Pendaftaran terkirim! Tunggu dicek admin ya.");
    onDone();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card className="bg-navy p-6 text-white">
        <p className="text-sm font-semibold text-brand-yellow">Cara kerjanya</p>
        <ol className="mt-4 space-y-4 text-sm text-white/85">
          {[
            "Daftar di sini, terus tunggu disetujui admin.",
            "Kamu dapet link khusus, misalnya eduwikan.id/?ref=kodemu.",
            `Ada yang klik link itu terus beli dalam 30 hari? Kamu dapet komisi ${settings.commission_percent}% dari harga produk.`,
            `Komisi dikirim ke rekening atau e-wallet kamu (minimal ${formatRupiah(settings.min_payout)}).`,
          ].map((t, i) => (
            <li key={t} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-yellow text-xs font-extrabold text-navy-dark">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </Card>
      <Card className="p-6">
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Kode affiliate" hint={`Link kamu nanti: ${typeof window !== "undefined" ? window.location.origin : ""}/?ref=${code || "kodemu"}`}>
              <Input value={code} onChange={(e) => setCode(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} maxLength={24} />
            </Field>
          </div>
          <PayoutFields f={p} setF={setP} />
          <div className="sm:col-span-2">
            <Field label="Mau promosi lewat mana? (opsional)">
              <Textarea value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="Contoh: TikTok @namaku (5rb followers), grup WA kampus" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="navy" loading={saving} className="w-full">
              Daftar Jadi Affiliate
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function ApprovedView({ aff, settings, onSaved }: { aff: Affiliate; settings: AffiliateSettings; onSaved: () => void }) {
  const toast = useToast();
  const [stats, setStats] = useState<Stats | null>(null);
  const [rows, setRows] = useState<AffiliateCommission[]>([]);
  const [payouts, setPayouts] = useState<AffiliatePayout[]>([]);
  const [copied, setCopied] = useState(false);
  const [p, setP] = useState<PayoutForm>({
    payout_method: aff.payout_method ?? "bank",
    payout_provider: aff.payout_provider ?? "",
    payout_account: aff.payout_account ?? "",
    payout_name: aff.payout_name ?? "",
  });
  const [saving, setSaving] = useState(false);
  const link = `${process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== "undefined" ? window.location.origin : "")}/?ref=${aff.code}`;
  const pct = aff.commission_percent ?? settings.commission_percent;

  useEffect(() => {
    const supabase = createClient();
    Promise.all([
      supabase.rpc("my_affiliate_stats"),
      supabase.from("affiliate_commissions").select("*").eq("affiliate_id", aff.user_id).order("created_at", { ascending: false }).limit(50),
      supabase.from("affiliate_payouts").select("*").eq("affiliate_id", aff.user_id).order("paid_at", { ascending: false }),
    ]).then(([s, c, po]) => {
      setStats((s.data as Stats) ?? { clicks: 0, clicks_30d: 0, sales: 0, unpaid: 0, paid: 0 });
      setRows((c.data ?? []) as AffiliateCommission[]);
      setPayouts((po.data ?? []) as AffiliatePayout[]);
    });
  }, [aff.user_id]);

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success("Link disalin. Tinggal share!");
    setTimeout(() => setCopied(false), 2000);
  }

  async function savePayout(e: FormEvent) {
    e.preventDefault();
    const err = validPayout(p);
    if (err) return toast.error(err);
    setSaving(true);
    const { error } = await createClient().from("affiliates").update(p).eq("user_id", aff.user_id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Data penerima komisi disimpan.");
    onSaved();
  }

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-card sm:p-8">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-brand-yellow/15 blur-2xl" />
        <p className="relative flex items-center gap-2 text-sm font-semibold text-brand-yellow">
          <Link2 className="h-4 w-4" /> Link affiliate kamu · komisi {pct}%
        </p>
        <div className="relative mt-3 flex flex-col gap-3 sm:flex-row">
          <code className="flex-1 truncate rounded-xl bg-white/10 px-4 py-3 text-[15px] font-semibold">{link}</code>
          <Button variant="primary" onClick={copy}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Disalin" : "Salin Link"}
          </Button>
        </div>
        <p className="relative mt-3 text-xs text-white/60">Tips: link ini bisa ditaruh di bio, caption, atau dikirim ke grup. Komisi kecatat kalau pembeli beli dalam 30 hari setelah klik.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon={MousePointerClick} label="Klik link" value={stats ? String(stats.clicks) : "-"} hint={stats ? `${stats.clicks_30d} dalam 30 hari` : ""} />
        <Stat icon={ShoppingCart} label="Penjualan" value={stats ? String(stats.sales) : "-"} />
        <Stat icon={Wallet} label="Saldo belum dibayar" value={stats ? formatRupiah(stats.unpaid) : "-"} hint={`Dicairkan minimal ${formatRupiah(settings.min_payout)}`} highlight />
        <Stat icon={Banknote} label="Sudah ditransfer" value={stats ? formatRupiah(stats.paid) : "-"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden">
          <h2 className="border-b border-navy-100/70 px-6 py-4 font-bold text-navy-dark">Riwayat Komisi</h2>
          {rows.length === 0 ? (
            <p className="px-6 py-8 text-sm text-slate-500">Belum ada penjualan. Yuk share link kamu!</p>
          ) : (
            <ul className="divide-y divide-navy-100/60">
              {rows.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 px-6 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-navy-dark">
                      {PRODUCT_META[r.product]?.emoji} {PRODUCT_META[r.product]?.short ?? r.product} terjual
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(r.created_at, true)} · {r.percent}% dari {formatRupiah(r.order_amount)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-navy-dark">{formatRupiah(r.amount)}</p>
                    <Badge tone={r.status === "paid" ? "green" : r.status === "unpaid" ? "yellow" : "gray"}>{r.status === "paid" ? "Ditransfer" : r.status === "unpaid" ? "Belum dibayar" : "Batal"}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {payouts.length > 0 && (
            <>
              <h3 className="border-y border-navy-100/70 bg-light px-6 py-3 text-sm font-bold text-navy-dark">Transfer dari Eduwikan</h3>
              <ul className="divide-y divide-navy-100/60">
                {payouts.map((po) => (
                  <li key={po.id} className="flex justify-between px-6 py-3 text-sm">
                    <span className="text-slate-600">
                      {formatDate(po.paid_at)}
                      {po.transfer_note ? ` · ${po.transfer_note}` : ""}
                    </span>
                    <span className="font-bold text-emerald-700">{formatRupiah(po.amount)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-bold text-navy-dark">Data Penerima Komisi</h2>
          <form onSubmit={savePayout} className="mt-4 space-y-4">
            <PayoutFields f={p} setF={setP} />
            <Button type="submit" variant="navy" loading={saving} className="w-full">
              Simpan
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, hint, highlight }: { icon: typeof Wallet; label: string; value: string; hint?: string; highlight?: boolean }) {
  return (
    <Card className={`p-5 ${highlight ? "ring-2 ring-brand-yellow" : ""}`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 text-2xl font-extrabold text-navy-dark">{value}</p>
      <p className="text-sm text-slate-500">{label}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </Card>
  );
}
