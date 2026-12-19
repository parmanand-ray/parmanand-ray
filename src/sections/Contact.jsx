/**
 * ============================================================
 *  Contact.jsx — Contact form + contact info
 * ============================================================
 *  Form submit hone pe:
 *   1) Message backend ko jaata hai (POST /api/messages) → MongoDB me save
 *      → Admin panel ke "Messages" page me dikhta hai.
 *   2) Agar EmailJS ki keys (.env me) set hain, to email notification bhi aata hai.
 *   Dono me se ek bhi successful → user ko "success" dikhta hai.
 *
 *  Pehle ki galtiyan jo fix hui: `type="subject"` (aisa koi input type nahi),
 *  typos ("Message send", "get bact"), aur sirf EmailJS pe depend tha.
 * ============================================================
 */
import { useState } from "react";
import emailjs from "@emailjs/browser";
import { AlertCircle, CheckCircle, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import Button from "@/components/Button";
import SectionHeader from "@/components/SectionHeader";
import Reveal from "@/components/Reveal";
import { usePortfolio } from "@/context/PortfolioContext";
import { api } from "@/api/client";

const emptyForm = { name: "", email: "", subject: "", message: "" };

// EmailJS ki keys (optional) — .env file se
const EMAILJS = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
};
const emailJsReady = EMAILJS.serviceId && EMAILJS.templateId && EMAILJS.publicKey;

const Contact = () => {
  const { profile } = usePortfolio();
  const [formData, setFormData] = useState(emptyForm);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState({ type: null, message: "" });

  // Ek hi handler saare inputs ke liye — input ka `name` hi state ki key hai
  const handleChange = (e) => setFormData((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); // Page reload rokna
    setIsLoading(true);
    setStatus({ type: null, message: "" });

    // Dono kaam ek saath chalao; allSettled → ek fail ho to bhi doosra chale
    const tasks = [api("/api/messages", { method: "POST", body: formData })];
    if (emailJsReady) {
      tasks.push(emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, formData, EMAILJS.publicKey));
    }
    const results = await Promise.allSettled(tasks);
    const anySuccess = results.some((r) => r.status === "fulfilled");

    if (anySuccess) {
      setStatus({ type: "success", message: "Message sent successfully! I'll get back to you soon." });
      setFormData(emptyForm);
    } else {
      console.error(results);
      // Backend ka validation message ho to wahi dikhao
      const reason = results[0].reason?.message;
      setStatus({
        type: "error",
        message: reason && !reason.startsWith("Request failed") ? reason : "Couldn't send your message. Please email me directly.",
      });
    }
    setIsLoading(false);
  };

  const contactInfo = [
    { icon: Mail, label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { icon: Phone, label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/[^\d+]/g, "")}` },
    { icon: MapPin, label: "Location", value: profile.location, href: null },
  ];

  return (
    <section id="contact" className="relative overflow-hidden py-24 md:py-28">
      <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-highlight/10 blur-3xl" />

      <div className="container relative z-10 mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow="Get In Touch"
          title="Let's build"
          highlight="something great."
          description="Have a project in mind or an opportunity to share? Send me a message and let's discuss how we can work together."
        />

        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-5">
          {/* ---------- Form (3/5 width) ---------- */}
          <Reveal className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl glass p-6 sm:p-8 glow-border">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-2 block text-sm font-medium">Name</label>
                  <input id="name" name="name" type="text" required maxLength={100} autoComplete="name"
                    value={formData.name} onChange={handleChange} placeholder="Your name" className="input" />
                </div>
                <div>
                  <label htmlFor="email" className="mb-2 block text-sm font-medium">Email</label>
                  <input id="email" name="email" type="email" required maxLength={150} autoComplete="email"
                    value={formData.email} onChange={handleChange} placeholder="you@example.com" className="input" />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="mb-2 block text-sm font-medium">Subject</label>
                <input id="subject" name="subject" type="text" required maxLength={200}
                  value={formData.subject} onChange={handleChange} placeholder="What's this about?" className="input" />
              </div>

              <div>
                <label htmlFor="message" className="mb-2 block text-sm font-medium">Message</label>
                <textarea id="message" name="message" rows={6} required maxLength={5000}
                  value={formData.message} onChange={handleChange} placeholder="Tell me about your project..."
                  className="input resize-none" />
              </div>

              <Button type="submit" disabled={isLoading} className="w-full" size="lg">
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" /> Sending...
                  </>
                ) : (
                  <>
                    Send Message <Send className="h-5 w-5" />
                  </>
                )}
              </Button>

              {/* Success / Error message */}
              {status.type && (
                <div
                  role="status"
                  className={`flex items-center gap-3 rounded-xl p-4 text-sm ${
                    status.type === "success"
                      ? "border border-green-500/30 bg-green-500/10 text-green-500"
                      : "border border-red-500/30 bg-red-500/10 text-red-500"
                  }`}
                >
                  {status.type === "success" ? <CheckCircle className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
                  <p>{status.message}</p>
                </div>
              )}
            </form>
          </Reveal>

          {/* ---------- Contact info (2/5 width) ---------- */}
          <Reveal delay={150} className="space-y-6 lg:col-span-2">
            <div className="rounded-3xl glass p-6 sm:p-8">
              <h3 className="mb-6 text-xl font-semibold">Contact Information</h3>
              <div className="space-y-3">
                {contactInfo.map((item) => {
                  // Link ho to <a>, warna <div> (location ka link nahi hota)
                  const Tag = item.href ? "a" : "div";
                  return (
                    <Tag key={item.label} href={item.href || undefined}
                      className="group flex items-center gap-4 rounded-2xl p-3 transition-colors hover:bg-surface">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs uppercase tracking-wider text-muted-foreground">{item.label}</div>
                        <div className="truncate font-medium">{item.value}</div>
                      </div>
                    </Tag>
                  );
                })}
              </div>
            </div>

            {/* Availability card */}
            {profile.available && (
              <div className="rounded-3xl glass border-primary/30 p-6 sm:p-8">
                <div className="mb-3 flex items-center gap-3">
                  <span className="relative flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-green-500" />
                  </span>
                  <span className="font-semibold">Currently Available</span>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{profile.availabilityText}</p>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Contact;
