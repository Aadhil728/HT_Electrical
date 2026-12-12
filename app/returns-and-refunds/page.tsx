import type { Metadata } from "next";
import InfoPage, { type InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = { title: "Returns & refund policy", description: "Returns, exchanges, refunds and warranty at HT Electrical & Multi Center." };

const sections: InfoSection[] = [
  { id: "overview", title: "Overview", body: <p>We want you to be happy with your purchase. If something is not right, tell us as soon as possible and we will work with you to fix it. This policy covers items bought through our website and in our shop.</p> },
  { id: "check", title: "Check your order on delivery", body: <p>Please check your items when they arrive. If an item is damaged, faulty or not what you ordered, tell us on WhatsApp or by phone <b>within 48 hours of receiving it</b>, with photos where possible, so we can resolve it quickly.</p> },
  { id: "eligible", title: "What can be returned or exchanged", body: <><p>You can ask to return or exchange an item within <b>7 days of receiving it</b> if:</p><ul><li>it arrived damaged or faulty;</li><li>we sent the wrong item or specification; or</li><li>it is unused, undamaged and in its original packaging with all accessories, and you simply changed your mind.</li></ul></> },
  { id: "not-eligible", title: "What cannot be returned", body: <ul><li>Items that have been installed, used, wired or altered.</li><li>Items damaged through wrong installation, misuse or electrical faults at the premises.</li><li>Cut-to-length products such as wire and cable, once cut.</li><li>Special orders and made-to-order items.</li><li>Items without their original packaging or accessories.</li></ul> },
  { id: "warranty", title: "Warranty", body: <><p>Some products, such as selected LED lights and panels, come with a manufacturer or supplier warranty. The warranty period and terms are shown on the product page where they apply, and depend on the brand and model.</p><p>Please keep your order ID or receipt as proof of purchase. Warranty does not cover damage from misuse, incorrect installation, power surges or unauthorised repair. Contact us first and we will guide you through the claim.</p></> },
  { id: "how", title: "How to start a return", body: <ol><li>Message us on WhatsApp or call <a href="tel:+94769130318">076 913 0318</a> with your order ID, the item and a short description or photos.</li><li>We will confirm whether it qualifies and agree a replacement, exchange or refund with you.</li><li>Bring the item to our Malwana shop, or we will arrange collection for faulty or wrongly supplied items.</li></ol> },
  { id: "refunds", title: "Refunds", body: <><p>Once we have received and checked the returned item, we will confirm your refund. Refunds are made using the same method you paid with:</p><ul><li><b>Bank transfer:</b> refunded to the same account.</li><li><b>Cash:</b> refunded in cash at the shop, or by bank transfer if you prefer.</li></ul><p>Refunds are normally processed within 7 working days after approval. Where an exchange or replacement is available, we will offer that first if you prefer it.</p></> },
  { id: "costs", title: "Return costs", body: <p>If the item is faulty, damaged or incorrect, we cover the cost of collection or return. If you change your mind, the delivery charge and the cost of sending the item back are paid by you.</p> },
  { id: "cancel", title: "Cancelling an order", body: <p>You can cancel an order free of charge before it is dispatched. Message us as soon as you can with your order ID.</p> },
  { id: "contact", title: "Contact us", body: <p>HT Electrical &amp; Multi Center, No. 199/F2, Main Street, Pallam, Malwana, Sri Lanka. Phone and WhatsApp: <a href="tel:+94769130318">076 913 0318</a>. Open Monday to Saturday, 9:00 AM to 7:00 PM.</p> },
];

export default function ReturnsPage() {
  return <InfoPage path="/returns-and-refunds" title="Returns & refund policy" intro="Clear, fair steps if you need to return, exchange or claim warranty on an item." updated="12 December 2026" sections={sections} />;
}
