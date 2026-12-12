"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Card, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import type { Order, Product, StockStatus } from "@/lib/types";

/* ---------- tokens (one brand hue + reserved status colours, all labelled in text) ---------- */
const RED = "#c91f2d";
const INK = "#1b2125";
const MUTED = "#687078";
const GRID = "#e8ebed";
const SURFACE = "#ffffff";
const GREEN = "#1f7a46";
const AMBER = "#e0a100";
const BLUE = "#1565c0";
const GREY = "#9aa3a9";

const lkr = (n: number) => `LKR ${Math.round(n).toLocaleString("en-LK")}`;
const compact = (n: number) => (n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${+(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(Math.round(n)));
const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(d);
const baseId = (id: string) => id.split(":")[0];

type Period = "7" | "30" | "90" | "all";
const periodLabel: Record<Period, string> = { "7": "Last 7 days", "30": "Last 30 days", "90": "Last 90 days", all: "All time" };
const statusOrder: Order["status"][] = ["new", "contacted", "confirmed", "preparing", "dispatched", "delivered", "cancelled"];
const stockMeta: { key: StockStatus; label: string; color: string }[] = [
  { key: "in_stock", label: "In stock", color: GREEN }, { key: "low_stock", label: "Low stock", color: AMBER },
  { key: "preorder", label: "Pre-order", color: BLUE }, { key: "out_of_stock", label: "Out of stock", color: RED },
];

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function Panel({ title, sub, action, children, sx }: { title: string; sub?: string; action?: React.ReactNode; children: React.ReactNode; sx?: object }) {
  return <Card sx={{ p: 2.5, display: "flex", flexDirection: "column", ...sx }}>
    <Stack direction="row" sx={{ alignItems: "flex-start", gap: 1, mb: 1.5 }}>
      <Box sx={{ flex: 1, minWidth: 0 }}><Typography variant="h6" sx={{ fontSize: 15 }}>{title}</Typography>{sub && <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{sub}</Typography>}</Box>{action}
    </Stack>{children}
  </Card>;
}

/* ---------- Trend: one measure, one axis, line + soft area, crosshair tooltip ---------- */
type Point = { label: string; short: string; value: number };
function Trend({ points, money, noun }: { points: Point[]; money: boolean; noun: string }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const H = 240, m = { t: 12, r: 12, b: 26, l: 46 };
  const w = Math.max(width, 280), iw = w - m.l - m.r, ih = H - m.t - m.b;
  const max = Math.max(...points.map((p) => p.value), 0);
  const top = max === 0 ? 5 : niceCeil(max);
  const x = (i: number) => m.l + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw);
  const y = (v: number) => m.t + ih - (v / top) * ih;
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const area = `${line} L${x(points.length - 1).toFixed(1)},${m.t + ih} L${x(0).toFixed(1)},${m.t + ih} Z`;
  const ticks = [0, 1, 2, 3, 4, 5].map((i) => (top / 5) * i);
  const step = Math.max(1, Math.ceil(points.length / (w < 480 ? 4 : 7)));
  const fmt = (v: number) => (money ? `LKR ${compact(v)}` : String(Math.round(v)));
  const hp = hover == null ? null : points[hover];

  return <Box ref={ref} sx={{ position: "relative", width: "100%" }}>
    {width > 0 && <svg width={w} height={H} role="img" aria-label={`${noun} per day. ${points.length} days, highest ${fmt(max)}.`} style={{ display: "block", overflow: "visible" }}
      onMouseLeave={() => setHover(null)}
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const px = e.clientX - r.left; const i = Math.round(((px - m.l) / iw) * (points.length - 1)); setHover(Math.min(points.length - 1, Math.max(0, i))); }}>
      <defs><linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={RED} stopOpacity=".18" /><stop offset="100%" stopColor={RED} stopOpacity="0" /></linearGradient></defs>
      {ticks.map((t) => <g key={t}><line x1={m.l} x2={w - m.r} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth={1} /><text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill={MUTED}>{fmt(t)}</text></g>)}
      {points.map((p, i) => i % step === 0 && <text key={i} x={x(i)} y={H - 6} textAnchor="middle" fontSize={11} fill={MUTED}>{p.short}</text>)}
      <path d={area} fill="url(#trendFill)" />
      <path d={line} fill="none" stroke={RED} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {hp && hover != null && <g><line x1={x(hover)} x2={x(hover)} y1={m.t} y2={m.t + ih} stroke={MUTED} strokeWidth={1} strokeDasharray="3 3" /><circle cx={x(hover)} cy={y(hp.value)} r={5} fill={RED} stroke={SURFACE} strokeWidth={2} /></g>}
    </svg>}
    {hp && hover != null && <Box sx={{ position: "absolute", top: 4, left: Math.min(Math.max(x(hover) - 70, 4), w - 150), width: 140, pointerEvents: "none", bgcolor: INK, color: "#fff", borderRadius: 1.5, px: 1.25, py: 0.75, boxShadow: "0 6px 18px rgba(0,0,0,.2)" }}>
      <Typography sx={{ fontSize: 11, opacity: 0.75 }}>{hp.label}</Typography><Typography sx={{ fontSize: 13, fontWeight: 700 }}>{money ? lkr(hp.value) : `${hp.value} order${hp.value === 1 ? "" : "s"}`}</Typography>
    </Box>}
    {max === 0 && <Typography sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 13, color: "text.secondary", pointerEvents: "none" }}>No {noun.toLowerCase()} in this period yet</Typography>}
  </Box>;
}
function niceCeil(v: number) {
  const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

/* ---------- Horizontal bars: label left, thin bar, value right ---------- */
type Bar = { label: string; value: number; text: string; color?: string };
function HBars({ rows, empty }: { rows: Bar[]; empty: string }) {
  const max = Math.max(...rows.map((r) => r.value), 0);
  if (!rows.length || max === 0) return <Typography sx={{ fontSize: 13, color: "text.secondary", py: 3, textAlign: "center" }}>{empty}</Typography>;
  return <Stack spacing={1.4}>{rows.map((r) => <Box key={r.label} title={`${r.label}: ${r.text}`}>
    <Stack direction="row" sx={{ justifyContent: "space-between", gap: 1, mb: 0.5 }}><Typography noWrap sx={{ fontSize: 12.5, color: INK }}>{r.label}</Typography><Typography sx={{ fontSize: 12.5, fontWeight: 700, color: INK, flex: "none" }}>{r.text}</Typography></Stack>
    <Box sx={{ height: 8, bgcolor: "#f1f3f4", borderRadius: "4px" }}><Box sx={{ height: 8, width: `${Math.max(2, (r.value / max) * 100)}%`, bgcolor: r.color ?? RED, borderRadius: "4px", transition: "width .4s" }} /></Box>
  </Box>)}</Stack>;
}

/* ---------- Segmented bar (stock health) with 2px gaps and a labelled legend ---------- */
function Segments({ parts }: { parts: { label: string; value: number; color: string }[] }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  if (!total) return <Typography sx={{ fontSize: 13, color: "text.secondary", py: 3, textAlign: "center" }}>No products yet</Typography>;
  return <Box>
    <Box role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(", ")} sx={{ display: "flex", gap: "2px", height: 14, borderRadius: "7px", overflow: "hidden", mb: 2 }}>
      {parts.filter((p) => p.value).map((p) => <Box key={p.label} title={`${p.label}: ${p.value}`} sx={{ flex: p.value, bgcolor: p.color }} />)}
    </Box>
    <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 1.25 }}>
      {parts.map((p) => <Stack key={p.label} direction="row" spacing={1} sx={{ alignItems: "center" }}><Box sx={{ width: 10, height: 10, borderRadius: "3px", bgcolor: p.color, flex: "none" }} /><Typography sx={{ fontSize: 12.5, flex: 1 }}>{p.label}</Typography><Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>{p.value}</Typography></Stack>)}
    </Box>
  </Box>;
}

/* ---------- KPI tile with change vs previous period ---------- */
function Kpi({ label, value, sub, delta, icon, accent, onClick }: { label: string; value: string; sub?: string; delta?: number | null; icon: React.ReactNode; accent: string; onClick?: () => void }) {
  return <Card onClick={onClick} sx={{ p: 2.25, cursor: onClick ? "pointer" : "default", "&:hover": onClick ? { boxShadow: "0 6px 20px rgba(31,46,53,.08)" } : undefined }}>
    <Stack direction="row" sx={{ alignItems: "center", gap: 1.5 }}>
      <Box sx={{ width: 42, height: 42, borderRadius: 2, display: "grid", placeItems: "center", bgcolor: `${accent}1a`, color: accent, flex: "none" }}>{icon}</Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>{label}</Typography>
        <Typography noWrap sx={{ fontSize: 21, fontWeight: 700, lineHeight: 1.25 }}>{value}</Typography>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
          {delta != null && <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: delta >= 0 ? GREEN : RED }}>{delta >= 0 ? "▲" : "▼"} {Math.abs(Math.round(delta))}%</Typography>}
          {sub && <Typography sx={{ fontSize: 11.5, color: "text.secondary" }}>{sub}</Typography>}
        </Stack>
      </Box>
    </Stack>
  </Card>;
}

const Svg = ({ d }: { d: string }) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const ICON = { money: "M12 2v20M17 6.5C17 4.6 14.8 3.5 12 3.5S7 4.8 7 6.8c0 4.4 10 2.6 10 7.4 0 2-2.2 3.3-5 3.3s-5-1.1-5-3", bag: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0", avg: "M3 3v18h18M7 14l4-4 3 3 5-6", bell: "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" };

export default function Dashboard({ orders, products, go }: { orders: Order[]; products: Product[]; go: (section: "Orders" | "Products") => void }) {
  const [period, setPeriod] = useState<Period>("30");
  const [metric, setMetric] = useState<"revenue" | "orders">("revenue");

  const data = useMemo(() => {
    const now = new Date();
    const live = orders.filter((o) => o.status !== "cancelled");
    const firstOrder = orders.length ? new Date(Math.min(...orders.map((o) => +new Date(o.createdAt)))) : now;
    const days = period === "all" ? Math.min(180, Math.max(7, Math.ceil((+now - +firstOrder) / 86400000) + 1)) : Number(period);
    const keys: { key: string; date: Date }[] = [];
    for (let i = days - 1; i >= 0; i--) { const d = new Date(now.getTime() - i * 86400000); keys.push({ key: dayKey(d), date: d }); }
    const first = keys[0].key;
    const inRange = (o: Order) => dayKey(new Date(o.createdAt)) >= first;
    const cur = orders.filter(inRange), curLive = live.filter(inRange);
    const prevStart = dayKey(new Date(now.getTime() - days * 2 * 86400000));
    const prev = live.filter((o) => { const k = dayKey(new Date(o.createdAt)); return k >= prevStart && k < first; });
    const sum = (l: Order[]) => l.reduce((s, o) => s + o.subtotal, 0);
    const pct = (a: number, b: number) => (period === "all" || b === 0 ? null : ((a - b) / b) * 100);

    const perDay = new Map(keys.map((k) => [k.key, { rev: 0, n: 0 }]));
    for (const o of curLive) { const e = perDay.get(dayKey(new Date(o.createdAt))); if (e) { e.rev += o.subtotal; e.n += 1; } }
    const revenue: Point[] = keys.map((k) => ({ label: k.date.toLocaleDateString("en-LK", { weekday: "short", day: "numeric", month: "short" }), short: k.date.toLocaleDateString("en-LK", { day: "numeric", month: "short" }), value: perDay.get(k.key)!.rev }));
    const count: Point[] = keys.map((k) => ({ ...revenue[keys.indexOf(k)], value: perDay.get(k.key)!.n }));

    const status = statusOrder.map((s) => ({ label: s[0].toUpperCase() + s.slice(1), value: cur.filter((o) => o.status === s).length, text: String(cur.filter((o) => o.status === s).length), color: s === "delivered" ? GREEN : s === "cancelled" ? GREY : RED }));

    const byProduct = new Map<string, { name: string; units: number; rev: number }>();
    const byCategory = new Map<string, number>();
    const byDistrict = new Map<string, number>();
    for (const o of curLive) {
      for (const l of o.lines) {
        const id = baseId(l.product.id); const p = products.find((x) => x.id === id);
        const e = byProduct.get(id) ?? { name: p?.name ?? l.product.name.replace(/ \(.*\)$/, ""), units: 0, rev: 0 };
        e.units += l.quantity; e.rev += (l.product.price ?? 0) * l.quantity; byProduct.set(id, e);
        const cat = p?.category ?? l.product.category; byCategory.set(cat, (byCategory.get(cat) ?? 0) + (l.product.price ?? 0) * l.quantity);
      }
      const d = o.deliveryMethod === "pickup" ? "Store pickup" : o.district.trim() || "Unknown"; byDistrict.set(d, (byDistrict.get(d) ?? 0) + 1);
    }
    const top = [...byProduct.values()].sort((a, b) => b.units - a.units || b.rev - a.rev).slice(0, 6).map((p) => ({ label: p.name, value: p.units, text: `${p.units} sold` }));
    const cats = [...byCategory.entries()].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, v]) => ({ label, value: v, text: lkr(v) }));
    const dist = [...byDistrict.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, v]) => ({ label, value: v, text: `${v} order${v === 1 ? "" : "s"}` }));

    const rev = sum(curLive);
    return {
      revenue, count, status, top, cats, dist, rev, orderCount: curLive.length, cancelled: cur.length - curLive.length,
      avg: curLive.length ? rev / curLive.length : 0, revDelta: pct(rev, sum(prev)), ordDelta: pct(curLive.length, prev.length),
      avgDelta: pct(curLive.length ? rev / curLive.length : 0, prev.length ? sum(prev) / prev.length : 0),
    };
  }, [orders, products, period]);

  const newOrders = orders.filter((o) => o.status === "new").length;
  const stock = stockMeta.map((s) => ({ label: s.label, color: s.color, value: products.filter((p) => p.stockStatus === s.key).length }));

  return <Stack spacing={2.5}>
    <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1.5 }}>
      <Box><Typography sx={{ fontSize: 13, color: "text.secondary" }}>Showing orders placed in</Typography><Typography sx={{ fontWeight: 700 }}>{periodLabel[period]}</Typography></Box>
      <ToggleButtonGroup size="small" exclusive value={period} onChange={(_, v) => v && setPeriod(v)} aria-label="Time period" sx={{ bgcolor: "#fff", "& .MuiToggleButton-root": { textTransform: "none", fontSize: 12.5, px: 1.75, py: 0.6 }, "& .Mui-selected": { bgcolor: "#fdecee !important", color: `${RED} !important`, fontWeight: 700 } }}>
        {(Object.keys(periodLabel) as Period[]).map((p) => <ToggleButton key={p} value={p}>{p === "all" ? "All time" : `${p} days`}</ToggleButton>)}
      </ToggleButtonGroup>
    </Stack>

    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2,1fr)", lg: "repeat(4,1fr)" }, gap: 2 }}>
      <Kpi label="Revenue" value={lkr(data.rev)} delta={data.revDelta} sub={data.revDelta == null ? "Excludes cancelled" : "vs previous period"} icon={<Svg d={ICON.money} />} accent={GREEN} onClick={() => go("Orders")} />
      <Kpi label="Orders" value={String(data.orderCount)} delta={data.ordDelta} sub={data.cancelled ? `${data.cancelled} cancelled` : data.ordDelta == null ? "Excludes cancelled" : "vs previous period"} icon={<Svg d={ICON.bag} />} accent={BLUE} onClick={() => go("Orders")} />
      <Kpi label="Average order" value={lkr(data.avg)} delta={data.avgDelta} sub={data.avgDelta == null ? "Per order" : "vs previous period"} icon={<Svg d={ICON.avg} />} accent="#7b4fd6" />
      <Kpi label="Waiting for you" value={String(newOrders)} sub={newOrders === 1 ? "new order to handle" : "new orders to handle"} icon={<Svg d={ICON.bell} />} accent={RED} onClick={() => go("Orders")} />
    </Box>

    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "2fr 1fr" }, gap: 2 }}>
      <Panel title={metric === "revenue" ? "Revenue" : "Orders"} sub={`Per day · ${periodLabel[period].toLowerCase()} · cancelled orders excluded`}
        action={<ToggleButtonGroup size="small" exclusive value={metric} onChange={(_, v) => v && setMetric(v)} aria-label="Chart measure" sx={{ "& .MuiToggleButton-root": { textTransform: "none", fontSize: 12, px: 1.5, py: 0.4 }, "& .Mui-selected": { bgcolor: "#fdecee !important", color: `${RED} !important`, fontWeight: 700 } }}><ToggleButton value="revenue">Revenue</ToggleButton><ToggleButton value="orders">Orders</ToggleButton></ToggleButtonGroup>}>
        <Trend points={metric === "revenue" ? data.revenue : data.count} money={metric === "revenue"} noun={metric === "revenue" ? "Revenue" : "Orders"} />
      </Panel>
      <Panel title="Order status" sub={`Orders placed · ${periodLabel[period].toLowerCase()}`}>
        <HBars rows={data.status} empty="No orders in this period yet" />
      </Panel>
    </Box>

    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2,1fr)", xl: "repeat(4,1fr)" }, gap: 2 }}>
      <Panel title="Best sellers" sub="Units sold"><HBars rows={data.top} empty="No sales yet in this period" /></Panel>
      <Panel title="Sales by category" sub="Revenue"><HBars rows={data.cats} empty="No priced sales yet in this period" /></Panel>
      <Panel title="Where orders go" sub="Orders by district"><HBars rows={data.dist} empty="No orders in this period yet" /></Panel>
      <Panel title="Stock health" sub={`${products.length} products`} action={<Typography onClick={() => go("Products")} sx={{ fontSize: 12, color: RED, fontWeight: 700, cursor: "pointer" }}>Manage</Typography>}><Segments parts={stock} /></Panel>
    </Box>
  </Stack>;
}
