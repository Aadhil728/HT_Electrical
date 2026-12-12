import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import InfoPage from "@/components/InfoPage";
import Icon from "@/components/Icons";

export const metadata: Metadata = { title: "About us", description: "HT Electrical & Multi Center is a lighting and domestic electrical showroom in Malwana, Sri Lanka with islandwide delivery." };

const values = [
  { icon: "tag", title: "Fair options", text: "A range of products for different needs and budgets, with honest advice on what suits your job." },
  { icon: "headset", title: "Real people", text: "Talk directly to our team before you order. We confirm stock, price and delivery with you personally." },
  { icon: "shield", title: "Genuine products", text: "Quality lighting and electrical items, with the manufacturer's warranty where one is supplied." },
  { icon: "truck", title: "Islandwide delivery", text: "We arrange delivery across Sri Lanka, or you can collect from our shop in Malwana." },
] as const;

export default function AboutPage() {
  return <InfoPage path="/about" title="About us" intro="Your local lighting and domestic electrical shop in Malwana, now available online.">
    <section className="info-story">
      <div className="story-img"><Image src="/products/wall-light.jpg" alt="Decorative wall lighting" fill sizes="(max-width: 900px) 100vw, 360px" /></div>
      <div>
        <h2>Who we are</h2>
        <p>HT Electrical &amp; Multi Center is a retail showroom in Malwana for decorative lighting and everyday domestic electrical products. Homeowners, electricians and contractors visit us for wall lights, ceiling lights, hanging lamps, outdoor lighting, fans, switches and sockets, breakers, bulbs and wiring.</p>
        <p>We also help customers plan decorative lighting for homes, shops and places of worship, and we are glad to talk you through the options before you buy.</p>
        <p>This website lets you browse our range from home, place an order request and confirm the details with our team on WhatsApp. No payment is taken online.</p>
      </div>
    </section>
    <section><h2>What we stand for</h2>
      <div className="info-values">{values.map((v) => <div key={v.title}><Icon name={v.icon} size={22} /><strong>{v.title}</strong><p>{v.text}</p></div>)}</div>
    </section>
    <section><h2>How ordering works</h2>
      <ol className="info-steps"><li><b>1</b><span><strong>Choose your products</strong>Browse the shop and add items to your cart.</span></li><li><b>2</b><span><strong>Place your order request</strong>Enter your details and receive an order ID.</span></li><li><b>3</b><span><strong>Confirm on WhatsApp</strong>Our team confirms stock, price, delivery and payment with you.</span></li><li><b>4</b><span><strong>Receive your order</strong>Pay on delivery, by bank transfer, or at the shop, as agreed.</span></li></ol>
    </section>
    <section><h2>Visit or contact us</h2>
      <div className="info-contact">
        <div><Icon name="pin" size={20} /><span><strong>Shop address</strong>No. 199/F2, Main Street, Pallam, Malwana, Sri Lanka</span></div>
        <div><Icon name="phone" size={20} /><span><strong>Phone / WhatsApp</strong><a href="tel:+94769130318">076 913 0318</a></span></div>
        <div><Icon name="clock" size={20} /><span><strong>Opening hours</strong>Monday to Saturday, 9:00 AM to 7:00 PM</span></div>
      </div>
      <p><Link href="/shop" className="primary-button">Start shopping</Link></p>
    </section>
  </InfoPage>;
}
