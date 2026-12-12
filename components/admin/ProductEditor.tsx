"use client";

import { useMemo, useRef, useState } from "react";
import { Alert, Box, Button, Chip, Divider, Drawer, FormControl, FormControlLabel, FormHelperText, IconButton, InputAdornment, InputLabel, MenuItem, Select, Stack, Switch, TextField, Typography } from "@mui/material";
import CloseRounded from "@mui/icons-material/CloseRounded";
import CloudUploadRounded from "@mui/icons-material/CloudUploadRounded";
import ImageOutlined from "@mui/icons-material/ImageOutlined";
import AddRounded from "@mui/icons-material/AddRounded";
import StarRounded from "@mui/icons-material/StarRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import type { Product, ProductVariant, StockStatus } from "@/lib/types";
import { categories } from "@/lib/products";
import { LOW_STOCK_AT, statusFromQty } from "@/lib/stock";

export const stockLabel: Record<StockStatus, string> = { in_stock: "In stock", low_stock: "Low stock", out_of_stock: "Out of stock", preorder: "Pre-order" };
const stockHint: Record<StockStatus, string> = { in_stock: "Customers can add it to the cart.", low_stock: "Shown as available, flag it for restocking.", out_of_stock: "Add to cart is disabled.", preorder: "Orderable, stock arrives later." };

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return <Box component="section" sx={{ py: 2.5 }}>
    <Typography sx={{ fontWeight: 700, fontSize: 13.5 }}>{title}</Typography>
    {hint && <Typography sx={{ fontSize: 12.5, color: "text.secondary", mb: 1.75 }}>{hint}</Typography>}
    <Stack spacing={2} sx={{ mt: hint ? 0 : 1.5 }}>{children}</Stack>
  </Box>;
}

async function resizeToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export default function ProductEditor({ product, existing, onClose, onSave }: { product: Product | null; existing: Product[]; onClose: () => void; onSave: (p: Product) => void }) {
  // Remount per product so the draft always starts clean.
  return <Drawer anchor="right" open={Boolean(product)} onClose={onClose} slotProps={{ paper: { sx: { width: { xs: "100%", sm: 540 }, display: "flex", flexDirection: "column" } } }}>
    {product && <EditorBody key={product.id || "new"} product={product} existing={existing} onClose={onClose} onSave={onSave} />}
  </Drawer>;
}

function EditorBody({ product, existing, onClose, onSave }: { product: Product; existing: Product[]; onClose: () => void; onSave: (p: Product) => void }) {
  const [draft, setDraft] = useState<Product>(() => ({ ...product, images: product.images?.length ? product.images : product.image ? [product.image] : [], variants: product.variants ?? [] }));
  const [linkInput, setLinkInput] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [imageError, setImageError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [track, setTrack] = useState(typeof product.stockQty === "number");
  const isNew = !product.id;
  const dirty = JSON.stringify(draft) !== JSON.stringify({ ...product, images: product.images?.length ? product.images : product.image ? [product.image] : [], variants: product.variants ?? [] });
  const images = draft.images ?? [];
  const variants = draft.variants ?? [];
  const setImages = (list: string[]) => setDraft((d) => ({ ...d, images: list, image: list[0] ?? "" }));
  const setVariants = (list: ProductVariant[]) => setDraft((d) => ({ ...d, variants: list }));
  const set = <K extends keyof Product>(key: K, value: Product[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const errors = useMemo(() => {
    const e: Partial<Record<"name" | "code" | "price" | "qty", string>> = {};
    if (!draft.name.trim()) e.name = "Enter a product name";
    if (!draft.code.trim()) e.code = "Enter a product code";
    else if (existing.some((p) => p.id !== draft.id && p.code.toLowerCase() === draft.code.trim().toLowerCase())) e.code = "This code is already used by another product";
    if (draft.price !== null && draft.price < 0) e.price = "Price cannot be negative";
    if (track && (draft.stockQty == null || draft.stockQty < 0)) e.qty = "Enter how many units you have (0 or more)";
    return e;
  }, [draft, existing, track]);
  const show = (k: keyof typeof errors) => (submitted ? errors[k] : undefined);

  function requestClose() { if (!dirty || window.confirm("Discard your unsaved changes?")) onClose(); }
  function submit() {
    setSubmitted(true);
    if (Object.keys(errors).length) return;
    const cleanVariants = variants.filter((v) => v.label.trim()).map((v) => ({ ...v, label: v.label.trim() }));
    onSave({ ...draft, stockQty: track ? Math.floor(draft.stockQty ?? 0) : null, stockStatus: track ? statusFromQty(Math.floor(draft.stockQty ?? 0), draft.stockStatus) : draft.stockStatus, name: draft.name.trim(), code: draft.code.trim().toUpperCase(), description: draft.description.trim(), images, image: images[0] ?? "", variants: cleanVariants, variantLabel: cleanVariants.length ? (draft.variantLabel?.trim() || "Option") : undefined, highlights: (draft.highlights ?? []).map((h) => h.trim()).filter(Boolean) });
  }
  async function pickFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = 5 - images.length;
    if (room <= 0) return setImageError("You can add up to 5 photos.");
    const added: string[] = [];
    for (const file of Array.from(files).slice(0, room)) {
      if (!file.type.startsWith("image/")) { setImageError("Only image files (JPG, PNG, WebP) can be added."); continue; }
      try {
        const res = await fetch("/admin/api/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl: await resizeToDataUrl(file) }) });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) { setImageError(data.error ?? "Photo upload failed."); continue; }
        added.push(data.url);
      } catch { setImageError("One image could not be uploaded."); }
    }
    if (added.length) { setImages([...images, ...added]); if (files.length > room) setImageError("Only 5 photos are allowed. Extra files were skipped."); else setImageError(""); }
  }
  function addLink() {
    const url = linkInput.trim();
    if (!url) return;
    if (images.length >= 5) return setImageError("You can add up to 5 photos.");
    setImages([...images, url]); setLinkInput(""); setImageError("");
  }

  return <>
    <Stack direction="row" sx={{ alignItems: "center",  px: 3, py: 2, borderBottom: "1px solid #e5e7e9" }}>
      <Box sx={{ flex: 1 }}><Typography variant="h6" sx={{ fontSize: 17 }}>{isNew ? "Add product" : "Edit product"}</Typography><Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>{isNew ? "Fill in the details. It appears on the website when you save." : `Editing ${product.code}`}</Typography></Box>
      <IconButton onClick={requestClose} aria-label="Close"><CloseRounded /></IconButton>
    </Stack>

    <Box sx={{ flex: 1, overflowY: "auto", px: 3 }}>
      <Section title="Basic information">
        <TextField label="Product name" required autoFocus value={draft.name} onChange={(e) => set("name", e.target.value)} error={Boolean(show("name"))} helperText={show("name") ?? "Shown on cards and the product page, e.g. Domestic tip switch"} />
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField label="Product code (SKU)" required value={draft.code} onChange={(e) => set("code", e.target.value)} error={Boolean(show("code"))} helperText={show("code") ?? "Unique, e.g. HT-SW-101"} sx={{ flex: 1 }} />
          <FormControl sx={{ flex: 1 }}><InputLabel>Category</InputLabel><Select label="Category" value={draft.category} onChange={(e) => set("category", e.target.value)}>{categories.slice(1).map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</Select></FormControl>
        </Stack>
      </Section>
      <Divider />
      <Section title="Pricing and availability">
        <TextField label="Price" type="number" value={draft.price ?? ""} onChange={(e) => set("price", e.target.value === "" ? null : Number(e.target.value))} error={Boolean(show("price"))} helperText={show("price") ?? "Leave empty to show “Ask for price” on the website"} slotProps={{ input: { startAdornment: <InputAdornment position="start">LKR</InputAdornment> }, htmlInput: { min: 0, step: 50 } }} />
        <Box sx={{ border: "1px solid #dfe3e6", borderRadius: 2, p: 1.75, bgcolor: "#fafbfb" }}>
          <FormControlLabel sx={{ m: 0, mb: track ? 1.5 : 0, alignItems: "flex-start" }} control={<Switch checked={track} onChange={(e) => { setTrack(e.target.checked); if (e.target.checked && draft.stockQty == null) set("stockQty", 0); }} />} label={<Box><Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>Count stock for this product</Typography><Typography sx={{ fontSize: 12, color: "text.secondary" }}>Recommended. Stock goes down as orders arrive, and you get an alert at {LOW_STOCK_AT} or fewer.</Typography></Box>} />
          {track ? <Stack spacing={1.5}>
            <TextField label="Quantity in stock" type="number" value={draft.stockQty ?? ""} onChange={(e) => set("stockQty", e.target.value === "" ? null : Math.max(0, Math.floor(Number(e.target.value))))} error={Boolean(show("qty"))} helperText={show("qty") ?? "Number of units you have right now"} slotProps={{ htmlInput: { min: 0, step: 1, inputMode: "numeric" } }} />
            {(() => { const st = statusFromQty(draft.stockQty ?? 0, draft.stockStatus); return <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}><Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>Shown on the website as</Typography><Chip size="small" label={stockLabel[st]} color={st === "in_stock" ? "success" : st === "low_stock" ? "warning" : st === "preorder" ? "info" : "default"} variant="outlined" /></Stack>; })()}
            {(draft.stockQty ?? 0) === 0 && <FormControl size="small"><InputLabel>When none are left</InputLabel><Select label="When none are left" value={draft.stockStatus === "preorder" ? "preorder" : "out_of_stock"} onChange={(e) => set("stockStatus", e.target.value as StockStatus)}><MenuItem value="out_of_stock">Out of stock (cannot be ordered)</MenuItem><MenuItem value="preorder">Pre-order (can still be ordered)</MenuItem></Select></FormControl>}
          </Stack> : <FormControl><InputLabel>Availability</InputLabel><Select label="Availability" value={draft.stockStatus} onChange={(e) => set("stockStatus", e.target.value as StockStatus)}>{Object.entries(stockLabel).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}</Select><FormHelperText>{stockHint[draft.stockStatus]}</FormHelperText></FormControl>}
        </Box>
        <TextField label="Warranty (optional)" value={draft.warranty ?? ""} onChange={(e) => set("warranty", e.target.value)} placeholder="e.g. 1 year" />
      </Section>
      <Divider />
      <Section title="Photos" hint={`Add up to 5 photos. The first one is the main photo shown on cards. (${images.length}/5)`}>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(92px,1fr))", gap: 1.25 }}>
          {images.map((src, i) => <Box key={src.slice(-40) + i} sx={{ position: "relative", aspectRatio: "1", borderRadius: 2, overflow: "hidden", border: i === 0 ? "2px solid #c91f2d" : "1px solid #e1e3e5", bgcolor: "#f4f5f6" }}>
            <Box component="img" src={src} alt={`Photo ${i + 1}`} sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            {i === 0 && <Chip size="small" label="Main" sx={{ position: "absolute", left: 4, top: 4, height: 20, bgcolor: "#c91f2d", color: "#fff", fontSize: 10.5 }} />}
            <Stack direction="row" sx={{ position: "absolute", right: 4, bottom: 4, gap: 0.5 }}>
              {i !== 0 && <IconButton size="small" aria-label="Make main photo" title="Make main" onClick={() => setImages([images[i], ...images.filter((_, j) => j !== i)])} sx={{ bgcolor: "#fffffff0", p: 0.5, "&:hover": { bgcolor: "#fff" } }}><StarRounded sx={{ fontSize: 16 }} /></IconButton>}
              <IconButton size="small" aria-label="Remove photo" title="Remove" onClick={() => setImages(images.filter((_, j) => j !== i))} sx={{ bgcolor: "#fffffff0", p: 0.5, "&:hover": { bgcolor: "#fff", color: "error.main" } }}><DeleteOutlineRounded sx={{ fontSize: 16 }} /></IconButton>
            </Stack>
          </Box>)}
          {images.length < 5 && <Box component="button" type="button" onClick={() => fileRef.current?.click()} sx={{ aspectRatio: "1", borderRadius: 2, border: "1.5px dashed #c9cfd3", bgcolor: "#fafbfb", color: "#6b737a", cursor: "pointer", display: "grid", placeItems: "center", font: "inherit", fontSize: 12, fontWeight: 700, "&:hover": { borderColor: "#c91f2d", color: "#c91f2d", bgcolor: "#fff7f8" } }}><Stack spacing={0.5} sx={{ alignItems: "center" }}>{images.length ? <CloudUploadRounded /> : <ImageOutlined />}<span>Add photos</span></Stack></Box>}
        </Box>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { void pickFiles(e.target.files); e.target.value = ""; }} />
        <Stack direction="row" spacing={1}><TextField size="small" fullWidth label="or paste an image link" value={linkInput} onChange={(e) => setLinkInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addLink(); } }} placeholder="https://… or /products/name.jpg" /><Button variant="outlined" onClick={addLink} disabled={!linkInput.trim()}>Add</Button></Stack>
        {imageError && <Alert severity="warning" sx={{ py: 0 }}>{imageError}</Alert>}
      </Section>
      <Divider />
      <Section title="Variants" hint="Optional. Use for colours, sizes or ratings, up to 5. Customers pick one before adding to cart.">
        {variants.length > 0 && <TextField label="Option name" value={draft.variantLabel ?? ""} onChange={(e) => set("variantLabel", e.target.value)} placeholder="e.g. Colour, Size, Wattage" />}
        {variants.map((v, i) => <Stack key={v.id} direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ alignItems: { sm: "center" } }}>
          <TextField label={`Variant ${i + 1}`} value={v.label} onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, label: e.target.value } : x))} placeholder="e.g. White" sx={{ flex: 1.3 }} />
          <TextField label="Price (optional)" type="number" value={v.price ?? ""} onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, price: e.target.value === "" ? null : Number(e.target.value) } : x))} slotProps={{ input: { startAdornment: <InputAdornment position="start">LKR</InputAdornment> }, htmlInput: { min: 0 } }} sx={{ flex: 1 }} />
          <IconButton aria-label={`Remove variant ${i + 1}`} onClick={() => setVariants(variants.filter((x) => x.id !== v.id))} sx={{ "&:hover": { color: "error.main" } }}><DeleteOutlineRounded /></IconButton>
        </Stack>)}
        {variants.length < 5 && <Button variant="outlined" startIcon={<AddRounded />} sx={{ alignSelf: "flex-start" }} onClick={() => setVariants([...variants, { id: crypto.randomUUID().slice(0, 8), label: "", price: null }])}>Add variant</Button>}
        {variants.length > 0 && <FormHelperText sx={{ mt: -1 }}>Leave a variant’s price empty to use the product price.</FormHelperText>}
      </Section>
      <Divider />
      <Section title="Description">
        <TextField label="Description" multiline minRows={4} value={draft.description} onChange={(e) => set("description", e.target.value.slice(0, 600))} helperText={`${draft.description.length}/600 · Mention size, wattage, material or what it is used for`} />
        <TextField label="Key features (one per line)" multiline minRows={3} value={(draft.highlights ?? []).join("\n")} onChange={(e) => set("highlights", e.target.value.split("\n").slice(0, 8))} helperText="Shown as a tick list on the product page. Up to 8 lines." />
      </Section>
      <Divider />
      <Section title="Visibility" hint="Control where this product is highlighted on the website.">
        <FormControlLabel control={<Switch checked={Boolean(draft.featured)} onChange={(e) => set("featured", e.target.checked)} />} label={<Box><Typography sx={{ fontSize: 14, fontWeight: 650 }}>Featured product</Typography><Typography sx={{ fontSize: 12, color: "text.secondary" }}>Listed first and shown in Featured products</Typography></Box>} sx={{ alignItems: "flex-start", ml: 0, "& .MuiSwitch-root": { mr: 1 } }} />
        <FormControlLabel control={<Switch checked={Boolean(draft.newArrival)} onChange={(e) => set("newArrival", e.target.checked)} />} label={<Box><Typography sx={{ fontSize: 14, fontWeight: 650 }}>New arrival</Typography><Typography sx={{ fontSize: 12, color: "text.secondary" }}>Adds a “New” badge and lists it under New arrivals</Typography></Box>} sx={{ alignItems: "flex-start", ml: 0, "& .MuiSwitch-root": { mr: 1 } }} />
      </Section>
    </Box>

    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center",  px: 3, py: 2, borderTop: "1px solid #e5e7e9", bgcolor: "#fafbfb" }}>
      {dirty ? <Chip size="small" label="Unsaved changes" color="warning" variant="outlined" /> : <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>No changes yet</Typography>}
      <Box sx={{ flex: 1 }} />
      <Button color="inherit" onClick={requestClose}>Cancel</Button>
      <Button variant="contained" onClick={submit} disabled={!isNew && !dirty}>{isNew ? "Publish product" : "Save changes"}</Button>
    </Stack>
  </>;
}
