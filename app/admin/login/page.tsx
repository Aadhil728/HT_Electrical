import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/AdminLoginForm";
import Icon from "@/components/Icons";
import { credentialsConfigured, isAdminAuthenticated } from "@/lib/admin-auth";

export const metadata = { title: "Sign in" };

const features = [
  { icon: "box", title: "Products and stock", text: "Add, edit and price items across every category." },
  { icon: "cart", title: "Customer orders", text: "Review new WhatsApp orders as they arrive." },
  { icon: "truck", title: "Delivery and pickup", text: "Keep availability and delivery details current." },
] as const;

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) redirect("/admin");
  const demo = process.env.NODE_ENV === "production" ? undefined : { email: process.env.ADMIN_EMAIL ?? "admin@htelectrical.lk", password: process.env.ADMIN_PASSWORD ?? "ChangeMe123!" };
  return <main className="al-page">
    <aside className="al-side">
      <Link href="/" className="al-brand" aria-label="HT Electrical home"><Image src="/brand/logo-cropped.png" alt="HT Electrical & Multi Center" width={616} height={191} priority /></Link>
      <div className="al-hero-copy"><span>Staff area</span><h1>Run your store from one place.</h1><p>Update products, review orders and keep the online catalogue ready for customers.</p></div>
      <ul className="al-features">{features.map((f) => <li key={f.title}><Icon name={f.icon} size={20} /><div><strong>{f.title}</strong><span>{f.text}</span></div></li>)}</ul>
      <div className="al-stats"><div><b>Malwana</b>Store location</div><div><b>Islandwide</b>Delivery</div><div><b>Mon–Sat</b>9:00 AM – 7:00 PM</div></div>
    </aside>
    <section className="al-main">
      <div className="al-main-top"><Link className="al-back" href="/"><Icon name="arrow" size={14} className="flip" />Back to online store</Link></div>
      <div className="al-center">
        <div className="al-card-head"><div><p>Welcome to <b>HT Admin</b></p><h2>Sign in</h2></div><Icon name="shield" size={26} /></div>
        <AdminLoginForm configured={credentialsConfigured()} demo={demo} />
        {demo && <div className="al-demo-card"><h2><Icon name="key" size={16} />Demo credentials<em>Development only</em></h2><dl><div><dt>Email</dt><dd>{demo.email}</dd></div><div><dt>Password</dt><dd>{demo.password}</dd></div></dl></div>}
        <p className="al-note"><Icon name="lock" size={13} />Authorised HT Electrical staff only.</p>
      </div>
      <p className="al-foot">© 2026 HT Electrical &amp; Multi Center</p>
    </section>
  </main>;
}
