"use client";

import { Banknote, Check, Pencil, Save, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useUserNames } from "@/components/admin/use-user-names";
import { Badge, Button, Card, Field, Input, Modal, PageHeader, Select, Spinner } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { formatRupiah } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { Affiliate, AffiliateSettings, AffiliateStatus } from "@/lib/types";
import { formatDate } from "@/lib/utils";

type Summary = { affiliate_id: string; clicks: number; sales: number; unpaid: number; paid: number };

const STATUS: Record<AffiliateStatus, { label: string; tone: "yellow" | "green" | "red" | "gray" }> = {
  pending: { label: "Menunggu", tone: "yellow" },
  approved: { label: "Aktif", tone: "green" },
  rejected: { label: "Ditolak", tone: "red" },
  suspended: { label: "Dinonaktifkan", tone: "gray" },
};

export default function AdminAffiliatesPage() {
  const toast = useToast();
  const [list, setList] = useState<Affiliate[] | null>(null);
  const [sum, setSum] = useState<Record<string, Summary>>({});
  const [settings, setSettings] = useState<AffiliateSettings | null>(null);
  const [filter, setFilter] = useState<"all" | AffiliateStatus | "unpaid">("all");
  const [editing, setEditing] = useState<Affiliate | null>(null);
  const [paying, setPaying] = useState<Affiliate | null>(null);
  const names = useUserNames(list?.map((a) => a.user_id) ?? []);

  const load = useCallback(async () => {
    const supabase = createClient();
    const [a, s, st] = await Promise.all([
      supabase.from("affiliates").select("*").order("created_at", { ascending: false }),
      supabase.rpc("admin_affiliate_summary"),
      supabase.from("affiliate_settings").select("commission_percent,min_payout,is_open").maybeSingle(),
    ]);
    if (a.error) toast.error(a.error.message);
    setList((a.data ?? []) as Affiliate[]);
    const m: Record<string, Summary> = {};
    ((s.data ?? []) as Summary[]).forEach((x) => (m[x.affiliate_id] = { ...x, clicks: Number(x.clicks), sales: Number(x.sales), unpaid: Number(x.unpaid), paid: Number(x.paid) }));
    setSum(m);
    setSettings((st.data as AffiliateSettings) ?? { commission_percent: 20, min_payout: 50000, is_open: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const rows = useMemo(
    () => (list ?? []).filter((a) => (filter === "all" ? true : filter === "unpaid" ? (sum[a.user_id]?.unpaid ?? 0) > 0 : a.status === filter)),
    [list, filter, sum],
  );

  async function setStatus(a: Affiliate, status: AffiliateStatus) {
    const { error } = await createClient().from("affiliates").update({ status }).eq("user_id", a.user_id);
    if (error) return toast.error(error.message);
    toast.success(status === "approved" ? `${a.code} disetujui.` : "Status diperbarui.");
    load();
  }

  const totalUnpaid = Object.values(sum).reduce((t, x) => t + x.unpaid, 0);

  return (
    <div className="animate-fade-up">
      <PageHeader title="Affiliate" description="Setujui pendaftar, atur komisi, dan catat transfer komisi ke affiliate." />
      {!settings || !list ? (
        <Spinner />
      ) : (
        <>
          <SettingsCard initial={settings} totalUnpaid={totalUnpaid} />
          <div className="mb-4 mt-8 flex items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-navy-dark">Daftar Affiliate</h2>
            <div className="w-60 shrink-0">
            <Select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
              <option value="all">Semua</option>
              <option value="pending">Menunggu persetujuan</option>
              <option value="approved">Aktif</option>
              <option value="unpaid">Ada komisi belum dibayar</option>
              <option value="suspended">Dinonaktifkan</option>
              <option value="rejected">Ditolak</option>
            </Select>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-navy-100/70 bg-white shadow-soft">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-light text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Affiliate</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Komisi</th>
                  <th className="px-4 py-3">Klik</th>
                  <th className="px-4 py-3">Terjual</th>
                  <th className="px-4 py-3">Belum dibayar</th>
                  <th className="px-4 py-3">Sudah dibayar</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100/60">
                {rows.map((a) => {
                  const s = sum[a.user_id];
                  return (
                    <tr key={a.user_id} className="hover:bg-light/50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-navy-dark">{names[a.user_id] ?? "-"}</p>
                        <p className="font-mono text-xs text-slate-500">?ref={a.code}</p>
                        {a.promo_note && <p className="mt-1 max-w-xs text-xs text-slate-500">“{a.promo_note}”</p>}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={STATUS[a.status].tone}>{STATUS[a.status].label}</Badge>
                        <p className="mt-1 text-xs text-slate-400">{formatDate(a.created_at)}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{a.commission_percent ?? settings.commission_percent}%{a.commission_percent !== null && <span className="text-xs text-slate-400"> (khusus)</span>}</td>
                      <td className="px-4 py-3 text-slate-600">{s?.clicks ?? 0}</td>
                      <td className="px-4 py-3 text-slate-600">{s?.sales ?? 0}</td>
                      <td className="px-4 py-3 font-bold text-navy-dark">{formatRupiah(s?.unpaid ?? 0)}</td>
                      <td className="px-4 py-3 text-slate-600">{formatRupiah(s?.paid ?? 0)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          {a.status === "pending" && (
                            <>
                              <Button size="sm" variant="primary" onClick={() => setStatus(a, "approved")}>
                                <Check className="h-3.5 w-3.5" /> Setujui
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => setStatus(a, "rejected")}>
                                <X className="h-3.5 w-3.5" /> Tolak
                              </Button>
                            </>
                          )}
                          {(s?.unpaid ?? 0) > 0 && (
                            <Button size="sm" variant="navy" onClick={() => setPaying(a)}>
                              <Banknote className="h-3.5 w-3.5" /> Bayar
                            </Button>
                          )}
                          <button onClick={() => setEditing(a)} title="Edit" aria-label="Edit" className="rounded-lg p-2 text-slate-500 hover:bg-light hover:text-navy">
                            <Pencil className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                      Belum ada affiliate.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
      {editing && <EditModal a={editing} name={names[editing.user_id]} onClose={() => setEditing(null)} onSaved={load} />}
      {paying && <PayModal a={paying} name={names[paying.user_id]} amount={sum[paying.user_id]?.unpaid ?? 0} onClose={() => setPaying(null)} onSaved={load} />}
    </div>
  );
}

function SettingsCard({ initial, totalUnpaid }: { initial: AffiliateSettings; totalUnpaid: number }) {
  const toast = useToast();
  const [f, setF] = useState({ commission_percent: String(initial.commission_percent), min_payout: String(initial.min_payout), is_open: initial.is_open });
  const [saving, setSaving] = useState(false);

  async function save() {
    const pct = parseInt(f.commission_percent, 10);
    if (!(pct >= 0 && pct <= 90)) return toast.error("Persen komisi 0 sampai 90.");
    setSaving(true);
    const { error } = await createClient()
      .from("affiliate_settings")
      .update({ commission_percent: pct, min_payout: parseInt(f.min_payout, 10) || 0, is_open: f.is_open })
      .eq("id", true);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Pengaturan affiliate disimpan.");
  }

  return (
    <Card className="grid gap-5 p-6 lg:grid-cols-[1fr_auto] lg:items-end">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Komisi (%)" hint="Berlaku buat penjualan baru">
          <Input inputMode="numeric" value={f.commission_percent} onChange={(e) => setF({ ...f, commission_percent: e.target.value.replace(/\D/g, "") })} />
        </Field>
        <Field label="Minimal pencairan (Rp)" hint={formatRupiah(parseInt(f.min_payout, 10) || 0)}>
          <Input inputMode="numeric" value={f.min_payout} onChange={(e) => setF({ ...f, min_payout: e.target.value.replace(/\D/g, "") })} />
        </Field>
        <label className="flex items-center gap-2 self-center text-sm font-semibold text-navy-dark sm:pt-6">
          <input type="checkbox" checked={f.is_open} onChange={(e) => setF({ ...f, is_open: e.target.checked })} className="h-4 w-4 accent-navy" />
          Pendaftaran affiliate dibuka
        </label>
      </div>
      <div className="flex items-center gap-4">
        <p className="text-sm text-slate-500">
          Total belum dibayar: <b className="text-navy-dark">{formatRupiah(totalUnpaid)}</b>
        </p>
        <Button variant="navy" onClick={save} loading={saving}>
          <Save className="h-4 w-4" /> Simpan
        </Button>
      </div>
    </Card>
  );
}

function EditModal({ a, name, onClose, onSaved }: { a: Affiliate; name?: string; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({ status: a.status, commission_percent: a.commission_percent === null ? "" : String(a.commission_percent), admin_note: a.admin_note ?? "", code: a.code });
  const [saving, setSaving] = useState(false);

  async function save() {
    const pct = f.commission_percent === "" ? null : parseInt(f.commission_percent, 10);
    if (pct !== null && !(pct >= 0 && pct <= 90)) return toast.error("Persen komisi 0 sampai 90.");
    if (!/^[a-z0-9][a-z0-9-]{2,23}$/.test(f.code)) return toast.error("Kode 3-24 karakter: huruf kecil, angka, atau minus.");
    setSaving(true);
    const { error } = await createClient()
      .from("affiliates")
      .update({ status: f.status, commission_percent: pct, admin_note: f.admin_note.trim() || null, code: f.code })
      .eq("user_id", a.user_id);
    setSaving(false);
    if (error) return toast.error(error.message.includes("unique") ? "Kode sudah dipakai." : error.message);
    toast.success("Affiliate diperbarui.");
    onClose();
    onSaved();
  }

  return (
    <Modal open onClose={onClose} title={`Edit affiliate ${name ?? a.code}`}>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Status">
            <Select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as AffiliateStatus })}>
              {Object.entries(STATUS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Komisi khusus (%)" hint="Kosong = ikut pengaturan umum">
            <Input inputMode="numeric" value={f.commission_percent} onChange={(e) => setF({ ...f, commission_percent: e.target.value.replace(/\D/g, "") })} />
          </Field>
        </div>
        <Field label="Kode referral" hint="Hati-hati: link lama berhenti berfungsi kalau kode diganti.">
          <Input value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} />
        </Field>
        <Field label="Catatan buat affiliate" hint="Ditampilkan ke affiliate kalau ditolak atau dinonaktifkan.">
          <Input value={f.admin_note} onChange={(e) => setF({ ...f, admin_note: e.target.value })} />
        </Field>
        <div className="rounded-xl bg-light p-4 text-sm">
          <p className="font-semibold text-navy-dark">Rekening penerima</p>
          <p className="mt-1 text-slate-600">
            {a.payout_provider ?? "-"} · {a.payout_account ?? "-"} · a.n. {a.payout_name ?? "-"}
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button variant="navy" onClick={save} loading={saving}>
            Simpan
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function PayModal({ a, name, amount, onClose, onSaved }: { a: Affiliate; name?: string; amount: number; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function pay() {
    setSaving(true);
    const { data, error } = await createClient().rpc("admin_pay_affiliate", { p_affiliate: a.user_id, p_note: note });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(`Tercatat: ${formatRupiah(Number(data) || 0)} sudah ditransfer ke ${name ?? a.code}.`);
    onClose();
    onSaved();
  }

  return (
    <Modal open onClose={onClose} title="Catat transfer komisi">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Transfer dulu <b className="text-navy-dark">{formatRupiah(amount)}</b> ke rekening ini lewat m-banking atau e-wallet kamu, baru klik tombol di bawah.
        </p>
        <div className="rounded-xl bg-light p-4">
          <p className="text-xs text-slate-500">{a.payout_method === "ewallet" ? "E-wallet" : "Bank"}</p>
          <p className="mt-1 text-lg font-extrabold text-navy-dark">{a.payout_provider ?? "-"} · {a.payout_account ?? "-"}</p>
          <p className="text-sm text-slate-600">a.n. {a.payout_name ?? "-"}</p>
        </div>
        <Field label="Catatan transfer (opsional)">
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="mis. BCA 5/12, ref 123456" />
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button variant="navy" onClick={pay} loading={saving}>
            <Banknote className="h-4 w-4" /> Sudah Saya Transfer
          </Button>
        </div>
      </div>
    </Modal>
  );
}
