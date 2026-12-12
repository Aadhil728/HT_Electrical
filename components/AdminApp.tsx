"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Alert, Avatar, Tab, Tabs, Box, Button, Checkbox, Chip, CssBaseline, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle,
  Divider, Drawer, Fab, FormControl, IconButton, InputAdornment, InputLabel, Menu, MenuItem, Paper, Select, Snackbar, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, ThemeProvider,
  Tooltip, Typography, createTheme, useMediaQuery
} from "@mui/material";
import AddRounded from "@mui/icons-material/AddRounded";
import DashboardRounded from "@mui/icons-material/DashboardRounded";
import Inventory2Rounded from "@mui/icons-material/Inventory2Rounded";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import PrintRounded from "@mui/icons-material/PrintRounded";
import SettingsRounded from "@mui/icons-material/SettingsRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import EditOutlined from "@mui/icons-material/EditOutlined";
import ContentCopyRounded from "@mui/icons-material/ContentCopyRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import LogoutRounded from "@mui/icons-material/LogoutRounded";
import OpenInNewRounded from "@mui/icons-material/OpenInNewRounded";
import StarRounded from "@mui/icons-material/StarRounded";
import WarningAmberRounded from "@mui/icons-material/WarningAmberRounded";
import ShoppingBagRounded from "@mui/icons-material/ShoppingBagRounded";
import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import MenuRounded from "@mui/icons-material/MenuRounded";
import type { Order, Product, StockStatus } from "@/lib/types";
import { categories } from "@/lib/products";
import { openInvoice } from "@/lib/invoice";
import Dashboard from "./admin/Dashboard";
import ProductEditor, { stockLabel } from "./admin/ProductEditor";
import { LOW_STOCK_AT, isTracked } from "@/lib/stock";

const RED = "#c91f2d";
const LINE = "#e5e7e9";

const theme = createTheme({
  palette: { mode: "light", primary: { main: RED, dark: "#a31521", contrastText: "#fff" }, background: { default: "#f5f6f7", paper: "#fff" }, text: { primary: "#1e2227", secondary: "#687078" }, divider: LINE },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: "var(--font-manrope), 'Segoe UI', sans-serif", fontSize: 13,
    h4: { fontFamily: "var(--font-display), sans-serif", fontWeight: 600, fontSize: 24, letterSpacing: ".01em" },
    h6: { fontFamily: "var(--font-display), sans-serif", fontWeight: 600, fontSize: 17, letterSpacing: ".01em" },
    button: { textTransform: "none", fontWeight: 600, fontSize: 13 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { minHeight: 38, borderRadius: 9 } } },
    MuiTextField: { defaultProps: { variant: "outlined", size: "small" } },
    MuiFormControl: { defaultProps: { size: "small" } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 9, backgroundColor: "#fff" } } },
    MuiTableCell: { styleOverrides: { root: { borderColor: "#eceef0", padding: "10px 16px" }, head: { fontWeight: 700, fontSize: 12, color: "#687078", textTransform: "uppercase", letterSpacing: ".05em", backgroundColor: "#f9fafb", whiteSpace: "nowrap" } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 700, fontSize: 12 } } },
  },
});

function slugId(p: Product) {
  const base = `${p.name}-${p.code}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60);
  return `${base || "product"}-${Math.random().toString(36).slice(2, 6)}`;
}

const nav = [["Overview", DashboardRounded], ["Products", Inventory2Rounded], ["Orders", ReceiptLongRounded], ["Settings", SettingsRounded]] as const;
type Section = (typeof nav)[number][0];

const blankProduct: Product = { id: "", code: "", name: "", category: "Wall lights", price: null, image: "", description: "", stockStatus: "in_stock" };
const orderStatuses: Order["status"][] = ["new", "contacted", "confirmed", "preparing", "dispatched", "delivered", "cancelled"];
const stockColor: Record<StockStatus, "success" | "warning" | "default" | "info" | "error"> = { in_stock: "success", low_stock: "warning", out_of_stock: "error", preorder: "info" };
const orderColor: Record<Order["status"], "default" | "primary" | "info" | "warning" | "success" | "error"> = { new: "primary", contacted: "info", confirmed: "info", preparing: "warning", dispatched: "warning", delivered: "success", cancelled: "error" };
const lkr = (n: number) => `LKR ${n.toLocaleString("en-LK")}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type SortKey = "name" | "price" | "category";

function Card({ children, sx }: { children: React.ReactNode; sx?: object }) {
  return <Paper variant="outlined" sx={{ borderColor: LINE, borderRadius: 3, overflow: "hidden", ...sx }}>{children}</Paper>;
}

function Thumb({ src, size = 44 }: { src: string; size?: number }) {
  return <Box sx={{ width: size, height: size, borderRadius: 1.5, overflow: "hidden", bgcolor: "#f0f2f3", border: `1px solid ${LINE}`, flex: "none" }}>{src && <Box component="img" src={src} alt="" loading="lazy" sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}</Box>;
}

export default function AdminApp({ logoutAction }: { logoutAction: () => Promise<void> }) {
  const compact = useMediaQuery(theme.breakpoints.down("md"));
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [stockOn, setStockOn] = useState(true);
  const [stockEdit, setStockEdit] = useState<Product | null>(null);
  const [stockValue, setStockValue] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [section, setSection] = useState<Section>("Overview");
  const [navOpen, setNavOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [notice, setNotice] = useState("");
  const [deleteIds, setDeleteIds] = useState<string[] | null>(null);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [orderTab, setOrderTab] = useState<"all" | "active" | "delivered" | "cancelled">("all");
  const [oQuery, setOQuery] = useState("");
  const [oStatus, setOStatus] = useState("all");
  const [oSort, setOSort] = useState<{ key: "createdAt" | "id" | "name" | "subtotal"; dir: "asc" | "desc" }>({ key: "createdAt", dir: "desc" });
  const [oPage, setOPage] = useState(0);
  const [oRows, setORows] = useState(10);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  // product list state
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [stock, setStock] = useState("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "name", dir: "asc" });
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState(10);
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkAnchor, setBulkAnchor] = useState<HTMLElement | null>(null);

  async function api<T = unknown>(path: string, method: string, body?: unknown): Promise<T> {
    const res = await fetch(path, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    if (res.status === 401) { window.location.href = "/admin/login"; throw new Error("Please sign in again."); }
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
    return data;
  }
  const fail = (e: unknown) => setNotice(e instanceof Error ? e.message : "Something went wrong.");

  async function loadData() {
    try {
      const d = await api<{ products: Product[]; orders: Order[]; stockReady?: boolean }>("/admin/api/data", "GET");
      setStockOn(d.stockReady !== false);
      setProducts(d.products); setOrders(d.orders); knownOrders.current = new Set(d.orders.map((o) => o.id)); setLoadError("");
    } catch (e) { setLoadError(e instanceof Error ? e.message : "Could not load data."); } finally { setLoading(false); }
  }
  useEffect(() => { const t = window.setTimeout(loadData, 0); return () => window.clearTimeout(t); }, []);

  // Live orders: check for new orders every few seconds while this tab is open, and straight away when you return to it.
  const knownOrders = useRef<Set<string> | null>(null);
  const productsRef = useRef<Product[]>([]);
  useEffect(() => { productsRef.current = products; }, [products]);
  useEffect(() => {
    let stopped = false;
    async function poll() {
      if (stopped || document.hidden) return;
      try {
        const res = await fetch("/admin/api/data?only=orders", { cache: "no-store" });
        if (res.status === 401) { window.location.href = "/admin/login"; return; }
        if (!res.ok) return;
        const { orders: fresh } = (await res.json()) as { orders: Order[] };
        const known = knownOrders.current;
        const added = known ? fresh.filter((o) => !known.has(o.id)) : [];
        knownOrders.current = new Set(fresh.map((o) => o.id));
        setOrders(fresh);
        setViewOrder((v) => (v ? fresh.find((o) => o.id === v.id) ?? v : v));
        if (added.length) {
          const orderText = added.length === 1 ? `New order ${added[0].id} from ${added[0].name}` : `${added.length} new orders received`;
          setNotice(orderText);
          // New orders change stock: refresh the products and warn if something just ran low.
          fetch("/admin/api/data", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d: { products: Product[] } | null) => {
            if (!d) return;
            const before = new Map(productsRef.current.map((p) => [p.id, p.stockStatus]));
            const newly = d.products.filter((p) => (p.stockStatus === "low_stock" || p.stockStatus === "out_of_stock") && before.get(p.id) === "in_stock");
            setProducts(d.products);
            if (newly.length) setNotice(`${orderText}. Stock alert: ${newly.slice(0, 2).map((p) => `${p.name} (${p.stockStatus === "out_of_stock" ? "sold out" : `${p.stockQty} left`})`).join(", ")}${newly.length > 2 ? ` +${newly.length - 2} more` : ""}`);
          }).catch(() => {});
          try {
            const ctx = new AudioContext(); const osc = ctx.createOscillator(); const gain = ctx.createGain();
            osc.frequency.value = 880; gain.gain.setValueAtTime(0.0001, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02); gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
            osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.5);
          } catch { /* sound is optional */ }
        }
      } catch { /* try again on the next tick */ }
    }
    const timer = window.setInterval(poll, 8000);
    const wake = () => { if (!document.hidden) poll(); };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("focus", wake);
    return () => { stopped = true; window.clearInterval(timer); document.removeEventListener("visibilitychange", wake); window.removeEventListener("focus", wake); };
  }, []);

  async function saveProduct(p: Product) {
    const exists = products.some((x) => x.id === p.id);
    const product = exists ? p : { ...p, id: slugId(p) };
    try {
      const { product: saved } = await api<{ product: Product }>("/admin/api/products", "POST", product);
      setProducts((list) => (exists ? list.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...list]));
      setEditing(null);
      setNotice(exists ? "Product updated" : "Product published to the website");
    } catch (e) { fail(e); }
  }
  async function saveStock() {
    if (!stockEdit) return;
    const qty = Math.max(0, Math.floor(Number(stockValue)));
    if (stockValue.trim() === "" || Number.isNaN(qty)) return;
    try {
      await api("/admin/api/products", "PATCH", { id: stockEdit.id, stockQty: qty });
      await loadProductsOnly();
      setNotice(`${stockEdit.name}: ${qty} in stock`);
      setStockEdit(null);
    } catch (e) { fail(e); }
  }
  async function loadProductsOnly() {
    const d = await api<{ products: Product[] }>("/admin/api/data", "GET");
    setProducts(d.products);
    return d.products;
  }
  function duplicate(p: Product) {
    setEditing({ ...p, id: "", code: `${p.code}-COPY`, name: `${p.name} (copy)` });
  }
  async function confirmDelete() {
    if (!deleteIds) return;
    const ids = deleteIds;
    try {
      await api("/admin/api/products", "DELETE", { ids });
      setProducts((list) => list.filter((p) => !ids.includes(p.id)));
      setSelected((sel) => sel.filter((id) => !ids.includes(id)));
      setNotice(`${ids.length} product${ids.length > 1 ? "s" : ""} deleted`);
    } catch (e) { fail(e); }
    setDeleteIds(null);
  }
  async function bulkStock(status: StockStatus) {
    const ids = selected;
    setBulkAnchor(null);
    try {
      await api("/admin/api/products", "PATCH", { ids, stockStatus: status });
      setProducts((list) => list.map((p) => (ids.includes(p.id) ? { ...p, stockStatus: status } : p)));
      setNotice(`${ids.length} product${ids.length > 1 ? "s" : ""} set to ${stockLabel[status].toLowerCase()}`);
    } catch (e) { fail(e); }
  }
  function printInvoice(o: Order) {
    if (!openInvoice(o)) setNotice("Allow pop-ups for this site to open the invoice.");
  }
  async function setOrderStatus(id: string, status: Order["status"], reason?: string) {
    try {
      const { order } = await api<{ order: Order }>(`/admin/api/orders/${encodeURIComponent(id)}`, "PATCH", { status, reason });
      setOrders((list) => list.map((o) => (o.id === id ? order : o)));
      setViewOrder((v) => (v && v.id === id ? order : v));
      setNotice(status === "cancelled" ? "Order cancelled and kept in your records" : "Order status updated");
    } catch (e) { fail(e); }
  }
  // Cancelling asks for confirmation and an optional reason; everything else changes at once.
  function changeStatus(o: Order, status: Order["status"]) {
    if (status === "cancelled") { setCancelReason(""); setCancelTarget(o); return; }
    setOrderStatus(o.id, status);
  }
  function confirmCancel() {
    if (!cancelTarget) return;
    setOrderStatus(cancelTarget.id, "cancelled", cancelReason.trim());
    setCancelTarget(null);
  }
  const orderCounts = { all: orders.length, active: orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled").length, delivered: orders.filter((o) => o.status === "delivered").length, cancelled: orders.filter((o) => o.status === "cancelled").length };
  const shownOrders = useMemo(() => {
    const q = oQuery.trim().toLowerCase();
    const list = orders.filter((o) => (orderTab === "all" || (orderTab === "active" ? o.status !== "delivered" && o.status !== "cancelled" : o.status === orderTab))
      && (oStatus === "all" || o.status === oStatus)
      && (!q || `${o.id} ${o.name} ${o.phone} ${o.district} ${o.lines.map((l) => l.product.name).join(" ")}`.toLowerCase().includes(q)));
    const dir = oSort.dir === "asc" ? 1 : -1;
    return [...list].sort((x, y) => (oSort.key === "subtotal" ? x.subtotal - y.subtotal : String(x[oSort.key]).localeCompare(String(y[oSort.key]))) * dir);
  }, [orders, orderTab, oStatus, oQuery, oSort]);
  const pagedOrders = shownOrders.slice(oPage * oRows, oPage * oRows + oRows);
  const toggleOSort = (key: typeof oSort.key) => { setOSort((p) => ({ key, dir: p.key === key && p.dir === "asc" ? "desc" : key === "createdAt" || key === "subtotal" ? "desc" : "asc" })); setOPage(0); };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => (cat === "all" || p.category === cat) && (stock === "all" || (stock === "alerts" ? p.stockStatus === "low_stock" || p.stockStatus === "out_of_stock" : p.stockStatus === stock)) && (!q || `${p.name} ${p.code} ${p.category}`.toLowerCase().includes(q)));
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sort.key === "price") return ((a.price ?? Infinity) - (b.price ?? Infinity)) * dir || 0;
      return String(a[sort.key]).localeCompare(String(b[sort.key])) * dir;
    });
  }, [products, query, cat, stock, sort]);
  const pageRows = filtered.slice(page * rows, page * rows + rows);
  const allOnPage = pageRows.length > 0 && pageRows.every((p) => selected.includes(p.id));
  const filtersActive = query || cat !== "all" || stock !== "all";
  const toggleSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));

  const stockAlerts = products.filter((p) => p.stockStatus === "low_stock" || p.stockStatus === "out_of_stock").length;
  const lowStock = products.filter((p) => p.stockStatus === "low_stock" || p.stockStatus === "out_of_stock");
  const newOrders = orders.filter((o) => o.status === "new");
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\) /, "");
    document.title = newOrders.length ? `(${newOrders.length}) ${base}` : base;
  }, [newOrders.length]);

  const go = (s: Section) => { setSection(s); setNavOpen(false); };

  const sidebar = <Box sx={{ width: 248, height: "100%", display: "flex", flexDirection: "column", bgcolor: "#fff", color: "#3a4046", borderRight: `1px solid ${LINE}` }}>
    <Box sx={{ px: 2.75, pt: 2.75, pb: 1.5 }}><Image src="/brand/logo-cropped.png" alt="HT Electrical & Multi Center" width={616} height={191} priority style={{ width: 150, height: "auto", display: "block" }} /></Box>
    <Typography sx={{ px: 2.75, pt: 1.5, pb: 0.75, fontSize: 11, fontWeight: 800, letterSpacing: ".1em", color: "#8a9298" }}>MANAGE</Typography>
    <Stack spacing={0.5} sx={{ px: 1.5 }}>
      {nav.map(([label, Icon]) => {
        const active = section === label;
        return <Button key={label} onClick={() => go(label)} startIcon={<Icon sx={{ fontSize: 20 }} />} aria-current={active ? "page" : undefined}
          endIcon={(label === "Orders" && newOrders.length) || (label === "Products" && stockAlerts) ? <Box component="span" sx={{ bgcolor: RED, color: "#fff", minWidth: 16, height: 16, px: "4px", borderRadius: "8px", fontSize: "10px !important", fontWeight: 700, lineHeight: "16px", textAlign: "center", display: "inline-block" }}>{label === "Orders" ? newOrders.length : stockAlerts}</Box> : undefined}
          sx={{ justifyContent: "flex-start", px: 1.5, py: 1, color: active ? RED : "#4a5157", bgcolor: active ? "#fdecee" : "transparent", "&:hover": { bgcolor: active ? "#fbdfe2" : "#f4f6f7" }, "& .MuiButton-endIcon": { ml: "auto" } }}>{label}</Button>;
      })}
    </Stack>
    <Box sx={{ flex: 1 }} />
    <Box sx={{ p: 1.5 }}>
      <Button component={Link} href="/" target="_blank" fullWidth startIcon={<OpenInNewRounded sx={{ fontSize: 18 }} />} sx={{ justifyContent: "flex-start", color: "#4a5157", px: 1.5, "&:hover": { bgcolor: "#f4f6f7" } }}>View website</Button>
      <Divider sx={{ my: 1.5, borderColor: LINE }} />
      <Stack direction="row" spacing={1.25} sx={{ alignItems: "center",  px: 0.5 }}>
        <Avatar sx={{ bgcolor: RED, width: 34, height: 34, fontSize: 13, fontWeight: 800 }}>HT</Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}><Typography noWrap sx={{ fontSize: 13, fontWeight: 700, color: "text.primary" }}>Store admin</Typography><Typography noWrap sx={{ fontSize: 11.5, color: "text.secondary" }}>Signed in</Typography></Box>
        <Box component="form" action={logoutAction}><Tooltip title="Sign out"><IconButton type="submit" aria-label="Sign out" sx={{ color: "#6b737a" }}><LogoutRounded fontSize="small" /></IconButton></Tooltip></Box>
      </Stack>
    </Box>
  </Box>;

  const subtitle: Record<Section, string> = { Overview: "A quick look at your store today.", Products: "Manage the catalogue shown on your website.", Orders: "Orders placed on the website, before WhatsApp confirmation.", Settings: "Business information used across the store." };

  return <ThemeProvider theme={theme}><CssBaseline />
    <Box sx={{ display: "flex", minHeight: "100dvh", bgcolor: "background.default" }}>
      {!compact && <Drawer variant="permanent" slotProps={{ paper: { sx: { width: 248, border: 0 } } }}>{sidebar}</Drawer>}
      {compact && <Drawer open={navOpen} onClose={() => setNavOpen(false)} slotProps={{ paper: { sx: { border: 0 } } }}>{sidebar}</Drawer>}

      <Box component="main" sx={{ flex: 1, minWidth: 0, ml: compact ? 0 : "248px" }}>
        <Box component="header" sx={{ position: "sticky", top: 0, zIndex: 5, bgcolor: "rgba(245,246,247,.92)", backdropFilter: "blur(8px)", borderBottom: `1px solid ${LINE}`, px: { xs: 2, md: 4 }, py: 1.5, display: "flex", alignItems: "center", gap: 1.5 }}>
          {compact && <IconButton onClick={() => setNavOpen(true)} aria-label="Open menu" edge="start"><MenuRounded /></IconButton>}
          <Box sx={{ flex: 1, minWidth: 0 }}><Typography variant="h4" noWrap sx={{ fontSize: 21, lineHeight: 1.2 }}>{section}</Typography><Typography noWrap sx={{ fontSize: 12.5, color: "text.secondary" }}>{subtitle[section]}</Typography></Box>
          {section === "Products" && !compact && <Button variant="contained" startIcon={<AddRounded />} onClick={() => setEditing({ ...blankProduct })}>Add product</Button>}
        </Box>

        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1920, mx: "auto" }}>
          {loading && <Typography sx={{ color: "text.secondary", fontSize: 13, mb: 2 }}>Loading your store data…</Typography>}
          {loadError && <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={() => { setLoading(true); loadData(); }}>Retry</Button>}>{loadError}</Alert>}
          {!stockOn && <Alert severity="warning" sx={{ mb: 2 }}>Stock counting needs a one-time database update. Open Supabase, go to SQL Editor, and run <b>supabase/migrations/0002_stock_quantity.sql</b>. Until then products keep working with the old In stock / Out of stock setting.</Alert>}
          {stockAlerts > 0 && (section === "Overview" || section === "Products") && <Alert severity="warning" sx={{ mb: 2 }} action={section === "Products" ? (stock === "alerts" ? undefined : <Button color="inherit" size="small" onClick={() => { setStock("alerts"); setPage(0); }}>Show them</Button>) : <Button color="inherit" size="small" onClick={() => { go("Products"); setStock("alerts"); setPage(0); }}>Restock now</Button>}><b>{stockAlerts} product{stockAlerts === 1 ? " is" : "s are"} running low or sold out</b> ({LOW_STOCK_AT} or fewer left). Customers will see “Only N left”, and sold-out items cannot be ordered.</Alert>}
          {/* ---------- Overview ---------- */}
          {section === "Overview" && <Stack spacing={3}>
            <Dashboard orders={orders} products={products} go={(sec) => go(sec)} />
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1.5fr 1fr" }, gap: 2 }}>
              <Card>
                <Stack direction="row" sx={{ alignItems: "center",  px: 2.5, py: 1.75 }}><Typography variant="h6" sx={{ flex: 1 }}>Recent orders</Typography><Button size="small" onClick={() => go("Orders")}>View all</Button></Stack>
                <Divider />
                {orders.length ? orders.slice(0, 5).map((o) => <Stack key={o.id} direction="row" spacing={2} sx={{ alignItems: "center",  px: 2.5, py: 1.5, borderBottom: `1px solid #f0f1f2`, "&:last-child": { border: 0 } }}>
                  <Box sx={{ flex: 1, minWidth: 0 }}><Typography sx={{ fontWeight: 600, fontSize: 13 }} noWrap>{o.id}</Typography><Typography sx={{ fontSize: 12, color: "text.secondary" }} noWrap>{o.name} · {new Date(o.createdAt).toLocaleDateString("en-LK")}</Typography></Box>
                  <Typography sx={{ fontWeight: 600, fontSize: 13 }}>{lkr(o.subtotal)}</Typography><Chip size="small" label={cap(o.status)} color={orderColor[o.status]} variant="outlined" />
                </Stack>) : <Box sx={{ p: 5, textAlign: "center" }}><ReceiptLongRounded sx={{ fontSize: 40, color: "#b9bfc4" }} /><Typography sx={{ fontWeight: 700, mt: 1 }}>No orders yet</Typography><Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>New website orders will show up here.</Typography></Box>}
              </Card>
              <Card>
                <Stack direction="row" sx={{ alignItems: "center",  px: 2.5, py: 1.75 }}><Typography variant="h6" sx={{ flex: 1 }}>Needs attention</Typography></Stack>
                <Divider />
                {lowStock.length ? lowStock.slice(0, 6).map((p) => <Stack key={p.id} direction="row" spacing={1.5} sx={{ alignItems: "center",  px: 2.5, py: 1.25, borderBottom: "1px solid #f0f1f2", "&:last-child": { border: 0 } }}>
                  <Thumb src={p.image} size={38} /><Box sx={{ flex: 1, minWidth: 0 }}><Typography noWrap sx={{ fontSize: 13, fontWeight: 650 }}>{p.name}</Typography><Typography sx={{ fontSize: 11.5, color: "text.secondary" }}>{p.code}</Typography></Box>
                  <Chip size="small" label={isTracked(p) && p.stockQty > 0 ? `Only ${p.stockQty} left` : stockLabel[p.stockStatus]} color={stockColor[p.stockStatus]} variant="outlined" onClick={() => (isTracked(p) ? (setStockEdit(p), setStockValue(String(p.stockQty))) : setEditing({ ...p }))} />
                </Stack>) : <Box sx={{ p: 4, textAlign: "center" }}><CheckCircleRounded sx={{ fontSize: 36, color: "#1f7a46" }} /><Typography sx={{ fontWeight: 700, mt: 1 }}>All stocked up</Typography></Box>}
              </Card>
            </Box>
            <Card sx={{ p: 2.5, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2 }}>
              <Box sx={{ flex: 1, minWidth: 220 }}><Typography variant="h6">Quick actions</Typography><Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>Common tasks in one click.</Typography></Box>
              <Button variant="contained" startIcon={<AddRounded />} onClick={() => { go("Products"); setEditing({ ...blankProduct }); }}>Add product</Button>
              <Button variant="outlined" onClick={() => go("Orders")}>Review orders</Button>
              <Button variant="outlined" component={Link} href="/" target="_blank" endIcon={<OpenInNewRounded sx={{ fontSize: 16 }} />}>Open storefront</Button>
            </Card>
          </Stack>}

          {/* ---------- Products ---------- */}
          {section === "Products" && <Card>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} sx={{ p: 2, alignItems: { md: "center" } }}>
              <TextField value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} placeholder="Search by name, code or category" sx={{ flex: 1, minWidth: 200 }}
                slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded sx={{ color: "#8a9298" }} /></InputAdornment>, endAdornment: query ? <IconButton size="small" aria-label="Clear search" onClick={() => setQuery("")}><CloseRounded fontSize="small" /></IconButton> : undefined } }} />
              <FormControl sx={{ minWidth: 180 }}><InputLabel>Category</InputLabel><Select label="Category" value={cat} onChange={(e) => { setCat(e.target.value); setPage(0); }}><MenuItem value="all">All categories</MenuItem>{categories.slice(1).map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</Select></FormControl>
              <FormControl sx={{ minWidth: 150 }}><InputLabel>Availability</InputLabel><Select label="Availability" value={stock} onChange={(e) => { setStock(e.target.value); setPage(0); }}><MenuItem value="all">All</MenuItem><MenuItem value="alerts">Needs restocking</MenuItem>{Object.entries(stockLabel).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}</Select></FormControl>
              {filtersActive && <Button color="inherit" onClick={() => { setQuery(""); setCat("all"); setStock("all"); setPage(0); }}>Clear</Button>}
            </Stack>

            {selected.length > 0 && <Stack direction="row" spacing={1.5} sx={{ alignItems: "center",  px: 2, py: 1, bgcolor: "#fdecee", borderBlock: `1px solid #f6c9cd` }}>
              <Typography sx={{ fontWeight: 700, fontSize: 13 }}>{selected.length} selected</Typography>
              <Button size="small" variant="outlined" onClick={(e) => setBulkAnchor(e.currentTarget)}>Set availability</Button>
              <Button size="small" color="error" startIcon={<DeleteOutlineRounded />} onClick={() => setDeleteIds(selected)}>Delete</Button>
              <Box sx={{ flex: 1 }} /><Button size="small" color="inherit" onClick={() => setSelected([])}>Clear selection</Button>
              <Menu anchorEl={bulkAnchor} open={Boolean(bulkAnchor)} onClose={() => setBulkAnchor(null)}>{Object.entries(stockLabel).map(([v, l]) => <MenuItem key={v} onClick={() => bulkStock(v as StockStatus)}>{l}</MenuItem>)}</Menu>
            </Stack>}

            <TableContainer sx={{ minHeight: 240 }}>
              <Table stickyHeader size="small" aria-label="Products">
                <TableHead><TableRow>
                  <TableCell padding="checkbox" sx={{ pl: 1 }}><Checkbox size="small" checked={allOnPage} indeterminate={!allOnPage && pageRows.some((p) => selected.includes(p.id))} onChange={(e) => setSelected((s) => e.target.checked ? [...new Set([...s, ...pageRows.map((p) => p.id)])] : s.filter((id) => !pageRows.some((p) => p.id === id)))} slotProps={{ input: { "aria-label": "Select all on this page" } }} /></TableCell>
                  <TableCell sortDirection={sort.key === "name" ? sort.dir : false}><TableSortLabel active={sort.key === "name"} direction={sort.dir} onClick={() => toggleSort("name")}>Product</TableSortLabel></TableCell>
                  {!compact && <TableCell sortDirection={sort.key === "category" ? sort.dir : false}><TableSortLabel active={sort.key === "category"} direction={sort.dir} onClick={() => toggleSort("category")}>Category</TableSortLabel></TableCell>}
                  <TableCell align="right" sortDirection={sort.key === "price" ? sort.dir : false}><TableSortLabel active={sort.key === "price"} direction={sort.dir} onClick={() => toggleSort("price")}>Price</TableSortLabel></TableCell>
                  <TableCell>Stock</TableCell>
                  {!compact && <TableCell>Visibility</TableCell>}
                  <TableCell align="right">Actions</TableCell>
                </TableRow></TableHead>
                <TableBody>
                  {pageRows.map((p) => <TableRow key={p.id} hover selected={selected.includes(p.id)} sx={{ "&:last-child td": { border: 0 } }}>
                    <TableCell padding="checkbox" sx={{ pl: 1 }}><Checkbox size="small" checked={selected.includes(p.id)} onChange={() => setSelected((s) => s.includes(p.id) ? s.filter((id) => id !== p.id) : [...s, p.id])} slotProps={{ input: { "aria-label": `Select ${p.name}` } }} /></TableCell>
                    <TableCell><Stack direction="row" spacing={1.5} sx={{ alignItems: "center",  cursor: "pointer" }} onClick={() => setEditing({ ...p })}><Thumb src={p.image} /><Box sx={{ minWidth: 0 }}><Typography noWrap sx={{ fontWeight: 600, fontSize: 13, maxWidth: 280 }}>{p.name}</Typography><Typography sx={{ fontSize: 12, color: "text.secondary" }}>{p.code}</Typography></Box></Stack></TableCell>
                    {!compact && <TableCell sx={{ color: "text.secondary" }}>{p.category}</TableCell>}
                    <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>{p.price ? lkr(p.price) : <Typography component="span" sx={{ color: "text.secondary", fontSize: 12.5, fontWeight: 500 }}>Ask for price</Typography>}</TableCell>
                    <TableCell><Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      {isTracked(p) && <Tooltip title="Update stock"><Box component="button" type="button" onClick={() => { setStockEdit(p); setStockValue(String(p.stockQty)); }} aria-label={`Update stock for ${p.name}`} sx={{ border: "1px solid #dfe3e6", bgcolor: "#fff", borderRadius: 1.5, px: 1, minWidth: 40, height: 26, fontWeight: 700, fontSize: 13, cursor: "pointer", color: "inherit", "&:hover": { borderColor: RED } }}>{p.stockQty}</Box></Tooltip>}
                      <Chip size="small" label={isTracked(p) && p.stockQty > 0 && p.stockQty <= LOW_STOCK_AT ? `Only ${p.stockQty} left` : stockLabel[p.stockStatus]} color={stockColor[p.stockStatus]} variant={p.stockStatus === "out_of_stock" ? "filled" : "outlined"} onClick={() => (isTracked(p) ? (setStockEdit(p), setStockValue(String(p.stockQty))) : setEditing({ ...p }))} />
                    </Stack></TableCell>
                    {!compact && <TableCell><Stack direction="row" spacing={0.75}>{p.featured && <Chip size="small" icon={<StarRounded />} label="Featured" sx={{ bgcolor: "#fff3dc", color: "#8a5a00", "& .MuiChip-icon": { color: "#d99100" } }} />}{p.newArrival && <Chip size="small" label="New" sx={{ bgcolor: "#fdecee", color: RED }} />}{!p.featured && !p.newArrival && <Typography sx={{ fontSize: 12, color: "#9aa1a6" }}>—</Typography>}</Stack></TableCell>}
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      <Tooltip title="Edit"><IconButton size="small" aria-label={`Edit ${p.name}`} onClick={() => setEditing({ ...p })}><EditOutlined fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title="Duplicate"><IconButton size="small" aria-label={`Duplicate ${p.name}`} onClick={() => duplicate(p)}><ContentCopyRounded fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title="Delete"><IconButton size="small" aria-label={`Delete ${p.name}`} onClick={() => setDeleteIds([p.id])} sx={{ "&:hover": { color: "error.main" } }}><DeleteOutlineRounded fontSize="small" /></IconButton></Tooltip>
                    </TableCell>
                  </TableRow>)}
                  {!pageRows.length && <TableRow><TableCell colSpan={7} sx={{ border: 0 }}><Box sx={{ py: 7, textAlign: "center" }}><Inventory2Rounded sx={{ fontSize: 44, color: "#b9bfc4" }} /><Typography sx={{ fontWeight: 700, mt: 1 }}>{filtersActive ? "No products match your filters" : "No products yet"}</Typography><Typography sx={{ fontSize: 12.5, color: "text.secondary", mb: 2 }}>{filtersActive ? "Try a different search or clear the filters." : "Add your first product to show it on the website."}</Typography>{filtersActive ? <Button variant="outlined" onClick={() => { setQuery(""); setCat("all"); setStock("all"); }}>Clear filters</Button> : <Button variant="contained" startIcon={<AddRounded />} onClick={() => setEditing({ ...blankProduct })}>Add product</Button>}</Box></TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
            <Divider />
            <TablePagination component="div" count={filtered.length} page={page} onPageChange={(_, v) => setPage(v)} rowsPerPage={rows} onRowsPerPageChange={(e) => { setRows(Number(e.target.value)); setPage(0); }} rowsPerPageOptions={[10, 25, 50]} labelRowsPerPage="Rows" />
          </Card>}

          {/* ---------- Orders ---------- */}
          {section === "Orders" && <Card>
            <Tabs value={orderTab} onChange={(_, v) => { setOrderTab(v); setOPage(0); }} variant="scrollable" scrollButtons={false} sx={{ px: 1, borderBottom: `1px solid ${LINE}`, minHeight: 44, "& .MuiTab-root": { minHeight: 44, textTransform: "none", fontSize: 13, fontWeight: 600 } }}>
              {([["all", "All orders"], ["active", "Open"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]] as const).map(([k, l]) => <Tab key={k} value={k} label={<Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}><span>{l}</span><Box component="span" sx={{ px: 0.75, borderRadius: 8, fontSize: 11, fontWeight: 700, bgcolor: k === "cancelled" && orderCounts.cancelled ? "#fdecee" : "#eef0f2", color: k === "cancelled" && orderCounts.cancelled ? RED : "#4a5157" }}>{orderCounts[k]}</Box></Stack>} />)}
            </Tabs>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} sx={{ p: 2, alignItems: { md: "center" } }}>
              <TextField value={oQuery} onChange={(e) => { setOQuery(e.target.value); setOPage(0); }} placeholder="Search by order no., customer, phone, district or product" sx={{ flex: 1, minWidth: 200 }}
                slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded sx={{ color: "#8a9298" }} /></InputAdornment>, endAdornment: oQuery ? <IconButton size="small" aria-label="Clear search" onClick={() => { setOQuery(""); setOPage(0); }}><CloseRounded fontSize="small" /></IconButton> : undefined } }} />
              <FormControl sx={{ minWidth: 170 }}><InputLabel>Status</InputLabel><Select label="Status" value={oStatus} onChange={(e) => { setOStatus(e.target.value); setOPage(0); }}><MenuItem value="all">All statuses</MenuItem>{orderStatuses.map((st) => <MenuItem key={st} value={st}>{cap(st)}</MenuItem>)}</Select></FormControl>
              {(oQuery || oStatus !== "all") && <Button color="inherit" onClick={() => { setOQuery(""); setOStatus("all"); setOPage(0); }}>Clear</Button>}
            </Stack>
            <TableContainer>
              <Table size="small" aria-label="Orders">
                <TableHead><TableRow><TableCell sortDirection={oSort.key === "id" ? oSort.dir : false}><TableSortLabel active={oSort.key === "id"} direction={oSort.dir} onClick={() => toggleOSort("id")}>Order</TableSortLabel></TableCell><TableCell sortDirection={oSort.key === "name" ? oSort.dir : false}><TableSortLabel active={oSort.key === "name"} direction={oSort.dir} onClick={() => toggleOSort("name")}>Customer</TableSortLabel></TableCell>{!compact && <TableCell sortDirection={oSort.key === "createdAt" ? oSort.dir : false}><TableSortLabel active={oSort.key === "createdAt"} direction={oSort.dir} onClick={() => toggleOSort("createdAt")}>Date</TableSortLabel></TableCell>}{!compact && <TableCell>Items</TableCell>}<TableCell align="right" sortDirection={oSort.key === "subtotal" ? oSort.dir : false}><TableSortLabel active={oSort.key === "subtotal"} direction={oSort.dir} onClick={() => toggleOSort("subtotal")}>Total</TableSortLabel></TableCell><TableCell>Status</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
                <TableBody>
                  {pagedOrders.map((o) => <TableRow key={o.id} hover sx={{ "&:last-child td": { border: 0 }, ...(o.status === "cancelled" ? { bgcolor: "#fafafa", "& td": { color: "#8a9298" } } : {}) }}>
                    <TableCell sx={{ fontWeight: 700 }}>{o.id}</TableCell>
                    <TableCell><Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{o.name}</Typography><Typography sx={{ fontSize: 12, color: "text.secondary" }}>{o.phone}</Typography></TableCell>
                    {!compact && <TableCell sx={{ color: "text.secondary" }}>{new Date(o.createdAt).toLocaleString("en-LK", { dateStyle: "medium", timeStyle: "short" })}</TableCell>}
                    {!compact && <TableCell sx={{ color: "text.secondary", maxWidth: 260 }}><Typography noWrap sx={{ fontSize: 13 }}>{o.lines.reduce((n, l) => n + l.quantity, 0)} item{o.lines.reduce((n, l) => n + l.quantity, 0) === 1 ? "" : "s"} · {o.lines.map((l) => l.product.name).join(", ")}</Typography></TableCell>}
                    <TableCell align="right" sx={{ fontWeight: 700, textDecoration: o.status === "cancelled" ? "line-through" : "none" }}>{lkr(o.subtotal)}</TableCell>
                    <TableCell><Select size="small" value={o.status} onChange={(e) => changeStatus(o, e.target.value as Order["status"])} sx={{ minWidth: 130, fontSize: 13, ...(o.status === "cancelled" ? { color: RED, bgcolor: "#fdecee", fontWeight: 700 } : o.status === "delivered" ? { color: "#1f7a46", bgcolor: "#e4f5ea", fontWeight: 700 } : {}) }} aria-label="Order status">{orderStatuses.map((s) => <MenuItem key={s} value={s}>{cap(s)}</MenuItem>)}</Select></TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}><Button size="small" onClick={() => setViewOrder(o)}>View</Button><Button size="small" startIcon={<PrintRounded sx={{ fontSize: 16 }} />} onClick={() => printInvoice(o)}>Invoice</Button></TableCell>
                  </TableRow>)}
                  {!shownOrders.length && <TableRow><TableCell colSpan={7} sx={{ border: 0 }}><Box sx={{ py: 8, textAlign: "center" }}><ReceiptLongRounded sx={{ fontSize: 48, color: "#b9bfc4" }} /><Typography sx={{ fontWeight: 700, mt: 1 }}>{orders.length ? "No orders in this view" : "No orders yet"}</Typography><Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>Website orders appear here before the customer opens WhatsApp.</Typography></Box></TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination component="div" count={shownOrders.length} page={oPage} onPageChange={(_, v) => setOPage(v)} rowsPerPage={oRows} onRowsPerPageChange={(e) => { setORows(Number(e.target.value)); setOPage(0); }} rowsPerPageOptions={[10, 25, 50]} labelRowsPerPage="Rows" />
          </Card>}

          {/* ---------- Settings ---------- */}
          {section === "Settings" && <Card sx={{ p: { xs: 2, sm: 3 }, maxWidth: 720 }}>
            <Typography variant="h6">Business information</Typography>
            <Typography sx={{ color: "text.secondary", fontSize: 12.5, mt: 0.5, mb: 3 }}>These details are managed in the application configuration.</Typography>
            <Stack spacing={2}>
              <TextField label="Business name" value="HT Electrical & Multi Center" slotProps={{ input: { readOnly: true } }} />
              <TextField label="WhatsApp number" value="+94 76 913 0318" slotProps={{ input: { readOnly: true } }} />
              <TextField label="Store address" multiline value="No. 199/F2, Main Street, Pallam, Malwana" slotProps={{ input: { readOnly: true } }} />
              <Alert severity="info">Contact details are locked to prevent accidental changes. An editable settings page arrives with the database connection.</Alert>
            </Stack>
          </Card>}
        </Box>
      </Box>

      {compact && section === "Products" && <Fab color="primary" aria-label="Add product" onClick={() => setEditing({ ...blankProduct })} sx={{ position: "fixed", right: 20, bottom: 20 }}><AddRounded /></Fab>}

      <ProductEditor product={editing} existing={products} onClose={() => setEditing(null)} onSave={saveProduct} />

      <Dialog open={Boolean(deleteIds)} onClose={() => setDeleteIds(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Delete {deleteIds && deleteIds.length > 1 ? `${deleteIds.length} products` : "this product"}?</DialogTitle>
        <DialogContent><DialogContentText>{deleteIds && deleteIds.length === 1 ? `“${products.find((p) => p.id === deleteIds[0])?.name ?? ""}” will be removed from the website.` : "These products will be removed from the website."} This cannot be undone.</DialogContentText></DialogContent>
        <DialogActions sx={{ p: 2 }}><Button color="inherit" onClick={() => setDeleteIds(null)}>Cancel</Button><Button color="error" variant="contained" onClick={confirmDelete}>Delete</Button></DialogActions>
      </Dialog>

      <Dialog open={Boolean(stockEdit)} onClose={() => setStockEdit(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Update stock</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>{stockEdit?.name} · {stockEdit?.code}. Enter the number of units you have now (for example after a delivery from your supplier).</DialogContentText>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Button variant="outlined" onClick={() => setStockValue(String(Math.max(0, Number(stockValue || 0) - 1)))} aria-label="One less">−</Button>
            <TextField autoFocus fullWidth size="small" type="number" label="Units in stock" value={stockValue} onChange={(e) => setStockValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") saveStock(); }} slotProps={{ htmlInput: { min: 0, step: 1, inputMode: "numeric" } }} />
            <Button variant="outlined" onClick={() => setStockValue(String(Number(stockValue || 0) + 1))} aria-label="One more">+</Button>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>{[10, 25, 50].map((n) => <Button key={n} size="small" variant="text" onClick={() => setStockValue(String(Number(stockValue || 0) + n))}>+{n}</Button>)}</Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}><Button color="inherit" onClick={() => setStockEdit(null)}>Cancel</Button><Button variant="contained" onClick={saveStock}>Save stock</Button></DialogActions>
      </Dialog>

      <Dialog open={Boolean(cancelTarget)} onClose={() => setCancelTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Cancel order {cancelTarget?.id}?</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>The order stays in your records under “Cancelled”, with the date and reason. You can reopen it later by changing its status.</DialogContentText>
          <TextField autoFocus fullWidth size="small" label="Reason (optional)" placeholder="e.g. Customer changed mind, item out of stock" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}><Button color="inherit" onClick={() => setCancelTarget(null)}>Keep order</Button><Button color="error" variant="contained" onClick={confirmCancel}>Cancel order</Button></DialogActions>
      </Dialog>

      <Dialog open={Boolean(viewOrder)} onClose={() => setViewOrder(null)} maxWidth="sm" fullWidth>
        {viewOrder && <>
          <DialogTitle sx={{ fontWeight: 800 }}>Order {viewOrder.id}</DialogTitle>
          <DialogContent dividers>
            {viewOrder.status === "cancelled" && <Alert severity="error" sx={{ mb: 2 }}><b>Cancelled</b>{viewOrder.cancelledAt ? ` on ${new Date(viewOrder.cancelledAt).toLocaleString("en-LK", { dateStyle: "medium", timeStyle: "short" })}` : ""}{viewOrder.cancelReason ? ` — ${viewOrder.cancelReason}` : ""}. This order is kept in your records.</Alert>}
            <Stack spacing={0.5} sx={{ mb: 2 }}><Typography sx={{ fontWeight: 700 }}>{viewOrder.name} · {viewOrder.phone}</Typography><Typography sx={{ fontSize: 13, color: "text.secondary" }}>{cap(viewOrder.deliveryMethod)} · {viewOrder.district}{viewOrder.address ? ` · ${viewOrder.address}` : ""}</Typography>{viewOrder.notes && <Typography sx={{ fontSize: 13 }}>Note: {viewOrder.notes}</Typography>}</Stack>
            {viewOrder.lines.map((l) => <Stack key={l.product.id} direction="row" spacing={1.5} sx={{ alignItems: "center",  py: 1, borderTop: `1px solid ${LINE}` }}><Thumb src={l.product.image} size={40} /><Typography sx={{ flex: 1, fontSize: 13.5 }}>{l.product.name} × {l.quantity}</Typography><Typography sx={{ fontWeight: 600, fontSize: 13 }}>{l.product.price ? lkr(l.product.price * l.quantity) : "—"}</Typography></Stack>)}
            <Stack direction="row" sx={{ pt: 1.5, borderTop: `1px solid ${LINE}` }}><Typography sx={{ flex: 1, fontWeight: 800 }}>Total</Typography><Typography sx={{ fontWeight: 800 }}>{lkr(viewOrder.subtotal)}</Typography></Stack>
            <Typography sx={{ fontSize: 11, fontWeight: 800, letterSpacing: ".1em", color: "#8a9298", mt: 2, mb: 0.75 }}>STATUS HISTORY</Typography>
            {(viewOrder.history ?? [{ status: "new" as const, at: viewOrder.createdAt }]).map((h, i) => <Stack key={i} direction="row" spacing={1} sx={{ py: 0.4, fontSize: 12.5 }}><Chip size="small" color={orderColor[h.status]} label={cap(h.status)} sx={{ height: 20, fontSize: 11, minWidth: 84 }} /><Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>{new Date(h.at).toLocaleString("en-LK", { dateStyle: "medium", timeStyle: "short" })}{h.note ? ` · ${h.note}` : ""}</Typography></Stack>)}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}><Select size="small" value={viewOrder.status} onChange={(e) => changeStatus(viewOrder, e.target.value as Order["status"])} sx={{ minWidth: 150, mr: "auto" }}>{orderStatuses.map((s) => <MenuItem key={s} value={s}>{cap(s)}</MenuItem>)}</Select><Button onClick={() => setViewOrder(null)}>Close</Button><Button variant="contained" startIcon={<PrintRounded />} onClick={() => printInvoice(viewOrder)}>Invoice / Print</Button></DialogActions>
        </>}
      </Dialog>

      <Snackbar open={Boolean(notice)} autoHideDuration={3000} onClose={() => setNotice("")} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}><Alert severity="success" variant="filled" onClose={() => setNotice("")} sx={{ width: "100%" }}>{notice}</Alert></Snackbar>
    </Box>
  </ThemeProvider>;
}
