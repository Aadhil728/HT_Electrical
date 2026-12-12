import Image from "next/image";
import Link from "next/link";
import Icon from "./Icons";

const shop = [
  ["Wall lights", "wall-lights"], ["Ceiling lights", "ceiling-lights"], ["Hanging lights", "hanging-lights"], ["Outdoor lights", "outdoor-lights"],
  ["Fans", "fans"], ["Switches & sockets", "switches-and-sockets"], ["Breakers & MCB boxes", "breakers-and-mcb-boxes"], ["Wires & cables", "wires-and-cables"],
];

export default function StoreFooter() {
  return <footer className="store-footer">
    <div className="footer-perks"><div className="shop-container">
      <div><Icon name="truck" size={26} /><span><strong>Islandwide delivery</strong>Arranged across Sri Lanka</span></div>
      <div><Icon name="chat" size={26} /><span><strong>Order on WhatsApp</strong>Quick human confirmation</span></div>
      <div><Icon name="shield" size={26} /><span><strong>Genuine products</strong>Warranty where supplied</span></div>
      <div><Icon name="headset" size={26} /><span><strong>Expert guidance</strong>Call before you buy</span></div>
    </div></div>
    <div className="footer-cta"><div className="shop-container">
      <div><h3>Need help choosing the right product?</h3><p>Send us your list or a photo and we will confirm stock, price and delivery.</p></div>
      <div className="footer-cta-actions"><a href="https://wa.me/94769130318" className="primary-button"><Icon name="chat" size={18} />Chat on WhatsApp</a><a href="tel:+94769130318" className="secondary-button"><Icon name="phone" size={18} />076 913 0318</a></div>
    </div></div>
    <div className="shop-container footer-grid">
      <div className="footer-about"><Link href="/" className="footer-logo" aria-label="HT Electrical & Multi Center home"><Image src="/brand/logo-cropped.png" alt="HT Electrical & Multi Center" width={616} height={191} /></Link><p>Domestic electrical products, decorative lighting and practical advice from Malwana, serving homes, shops and contractors islandwide.</p>
        <ul className="footer-contact">
          <li><Icon name="pin" size={17} />No. 199/F2, Main Street, Pallam, Malwana, Sri Lanka</li>
          <li><Icon name="phone" size={17} /><a href="tel:+94769130318">076 913 0318</a></li>
          <li><Icon name="clock" size={17} />Mon to Sat, 9:00 AM to 7:00 PM</li>
        </ul>
      </div>
      <div><h3>Shop</h3>{shop.map(([label, slug]) => <Link key={slug} href={`/categories/${slug}`}>{label}</Link>)}</div>
      <div><h3>Customer care</h3><Link href="/shop">All products</Link><Link href="/cart">Your cart</Link><Link href="/checkout">Checkout</Link><a href="https://wa.me/94769130318">WhatsApp support</a><a href="tel:+94769130318">Call to order</a></div><div><h3>Information</h3><Link href="/about">About us</Link><Link href="/privacy-policy">Privacy policy</Link><Link href="/returns-and-refunds">Returns &amp; refund policy</Link></div>
      <div><h3>How ordering works</h3><ol className="footer-steps"><li><b>1</b>Add products to your cart</li><li><b>2</b>Place the order and get an order ID</li><li><b>3</b>Confirm stock and delivery on WhatsApp</li><li><b>4</b>Pay and receive your order</li></ol></div>
    </div>
    <div className="footer-bottom"><div className="shop-container">
      <span>© 2026 HT Electrical &amp; Multi Center. All rights reserved.</span>
      <span className="footer-pay"><Icon name="wallet" size={16} />Cash on delivery · Bank transfer · Pay at store</span>
      <span className="footer-links"><Link href="/about">About</Link><Link href="/privacy-policy">Privacy</Link><Link href="/returns-and-refunds">Returns</Link><Link href="/admin">Staff login</Link><a href="#top" aria-label="Back to top"><Icon name="up" size={16} />Top</a></span>
    </div></div>
  </footer>;
}
