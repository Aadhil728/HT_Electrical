import type { Metadata } from "next";
import InfoPage, { type InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = { title: "Privacy policy", description: "How HT Electrical & Multi Center collects, uses and protects your personal information." };

const sections: InfoSection[] = [
  { id: "who", title: "Who we are", body: <p>This website is run by HT Electrical &amp; Multi Center, No. 199/F2, Main Street, Pallam, Malwana, Sri Lanka. In this policy, “we”, “us” and “our” mean HT Electrical &amp; Multi Center. You can reach us on <a href="tel:+94769130318">076 913 0318</a> or on WhatsApp.</p> },
  { id: "collect", title: "Information we collect", body: <><p>We only collect what we need to handle your order and help you:</p><ul><li><b>Order details:</b> your name, mobile number, district, delivery address (for deliveries), order notes and the items you order.</li><li><b>Messages:</b> anything you send us by WhatsApp or phone.</li><li><b>Basic technical data:</b> standard server logs such as your IP address, browser type and pages visited, kept by our hosting provider for security and reliability.</li></ul><p>We do not collect card or bank details on this website. No payment is taken online.</p></> },
  { id: "use", title: "How we use your information", body: <ul><li>To confirm stock, price, delivery and payment with you.</li><li>To prepare, deliver or hand over your order.</li><li>To answer your questions and provide after-sales and warranty support.</li><li>To keep the website secure and working properly.</li></ul> },
  { id: "storage", title: "Cart and browser storage", body: <p>Your cart is saved in your own browser (local storage) so it is still there when you come back. This stays on your device. It is not a tracking cookie, and you can clear it at any time through your browser settings. We do not use advertising or tracking cookies.</p> },
  { id: "share", title: "Who we share it with", body: <><p>We do not sell your information. We share it only where needed to run the service:</p><ul><li><b>WhatsApp:</b> your order summary is sent through WhatsApp when you choose to confirm your order.</li><li><b>Delivery partners:</b> your name, phone number and address, so that your order can be delivered.</li><li><b>Service providers:</b> our website hosting and database providers, who process data on our behalf.</li><li><b>Authorities:</b> if the law requires us to.</li></ul></> },
  { id: "keep", title: "How long we keep it", body: <p>We keep order information for as long as needed to deal with your order, warranty claims and our legal and accounting obligations, then delete or anonymise it.</p> },
  { id: "rights", title: "Your choices and rights", body: <p>You may ask us to show you the personal information we hold about you, correct it, or delete it where we are not required to keep it. Contact us using the details in this policy and we will respond as soon as we reasonably can.</p> },
  { id: "security", title: "Security", body: <p>We take reasonable steps to protect your information, including secure (HTTPS) connections and restricted access to our admin system. No online service can be completely risk-free, so please do not send sensitive information such as card numbers by message.</p> },
  { id: "children", title: "Children", body: <p>Our website is intended for adults. We do not knowingly collect information from children.</p> },
  { id: "changes", title: "Changes to this policy", body: <p>We may update this policy from time to time. The “last updated” date at the top shows the latest version.</p> },
  { id: "contact", title: "Contact us", body: <p>HT Electrical &amp; Multi Center, No. 199/F2, Main Street, Pallam, Malwana, Sri Lanka. Phone and WhatsApp: <a href="tel:+94769130318">076 913 0318</a>.</p> },
];

export default function PrivacyPage() {
  return <InfoPage path="/privacy-policy" title="Privacy policy" intro="We keep this simple: we only collect what we need to serve your order, and we never sell your information." updated="12 December 2026" sections={sections} />;
}
