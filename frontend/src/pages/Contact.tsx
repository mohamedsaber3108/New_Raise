import { useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Send, Mail, Phone, MapPin, Twitter, Linkedin, Instagram, Youtube, ChevronDown } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/i18n";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
  subject: z.string().trim().min(1, "Subject is required").max(200),
  message: z.string().trim().min(1, "Message is required").max(2000),
});

const faqs = [
  { q: "When and where is RAISE Summit 2026?", a: "RAISE Summit 2026 takes place October 15–17, 2026 at Mamsha Ahl Masr on the Cairo Corniche, Egypt." },
  { q: "How do I purchase tickets?", a: "Visit our Tickets page to choose from Explorer, Professional, Investor, or Startup passes. Early bird pricing is available for a limited time." },
  { q: "Can I get a refund on my ticket?", a: "Full refunds are available up to 30 days before the event. After that, tickets can be transferred to another attendee." },
  { q: "Is there a startup application process?", a: "Yes! Startups can apply for free passes through our Startups page. Applications are reviewed on a rolling basis." },
  { q: "What COVID/health protocols are in place?", a: "We follow all local health guidelines. Details will be shared closer to the event date." },
  { q: "Is the venue accessible?", a: "Yes, all RAISE venues are fully wheelchair accessible with ramps, elevators, sign language interpreters, and quiet rooms available." },
  { q: "Can I request investor meetings?", a: "Investor and Professional pass holders can schedule 1-on-1 meetings through our matchmaking platform. Startup pass holders get 3 meeting slots." },
  { q: "Is there a press/media pass?", a: "Yes, accredited journalists can apply for a complimentary media pass. Contact press@raisesummit.com for details." },
];

const socials = [
  { icon: Twitter, label: "Twitter", href: "#", handle: "@RAISESummit" },
  { icon: Linkedin, label: "LinkedIn", href: "#", handle: "RAISE Summit" },
  { icon: Instagram, label: "Instagram", href: "#", handle: "@raisesummit" },
  { icon: Youtube, label: "YouTube", href: "#", handle: "RAISE Summit" },
];

const Contact = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const faqRef = useRef(null);
  const faqInView = useInView(faqRef, { once: true, margin: "-50px" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = contactSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => { if (err.path[0]) fieldErrors[err.path[0] as string] = err.message; });
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSending(true);
    setTimeout(() => {
      setSending(false);
      toast({ title: t.contact.success });
      setForm({ name: "", email: "", subject: "", message: "" });
    }, 1500);
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="relative pt-32 pb-16 hero-bg grain-overlay overflow-hidden">
        <div className="absolute top-0 left-0 right-0 brand-gradient-bar" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 right-1/3 w-[500px] h-[500px] rounded-full bg-orange/10 blur-[150px] animate-glow-pulse" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">{t.contact.label}</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display text-5xl md:text-7xl text-offwhite leading-tight mb-6">
            {t.contact.title1}<br /><span className="bg-gradient-to-r from-orange to-coral bg-clip-text text-transparent">{t.contact.title2}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-lg text-offwhite/60 max-w-2xl mx-auto">{t.contact.subtitle}</motion.p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />
      </section>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-12 max-w-6xl mx-auto">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="lg:col-span-3">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-medium text-foreground block mb-1.5">{t.contact.name}</label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="John Doe" className={errors.name ? "border-destructive" : ""} />
                    {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground block mb-1.5">{t.contact.email}</label>
                    <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="john@example.com" type="email" className={errors.email ? "border-destructive" : ""} />
                    {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1.5">{t.contact.subject}</label>
                  <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Partnership Inquiry" className={errors.subject ? "border-destructive" : ""} />
                  {errors.subject && <p className="text-xs text-destructive mt-1">{errors.subject}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1.5">{t.contact.message}</label>
                  <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us more..." rows={6} className={errors.message ? "border-destructive" : ""} />
                  {errors.message && <p className="text-xs text-destructive mt-1">{errors.message}</p>}
                </div>
                <Button variant="coral" size="lg" type="submit" disabled={sending} className="group">
                  {sending ? t.contact.sending : t.contact.send}
                  <Send size={16} className="ms-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </form>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="lg:col-span-2 space-y-8">
              <div>
                <h3 className="font-bold text-foreground mb-4">{t.contact.officeTitle}</h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2"><MapPin size={14} className="text-coral shrink-0" />{t.contact.officeAddress}</p>
                  <p className="flex items-center gap-2"><Mail size={14} className="text-coral shrink-0" />{t.contact.emailLabel}</p>
                  <p className="flex items-center gap-2"><Phone size={14} className="text-coral shrink-0" />{t.contact.phoneLabel}</p>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-foreground mb-4">{t.contact.socialTitle}</h3>
                <div className="space-y-3">
                  {socials.map((s) => (
                    <a key={s.label} href={s.href} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:border-coral/20 transition-all duration-300 group">
                      <div className="w-9 h-9 rounded-lg bg-coral/10 text-coral flex items-center justify-center"><s.icon size={16} /></div>
                      <div>
                        <p className="text-sm font-medium text-foreground group-hover:text-coral transition-colors">{s.label}</p>
                        <p className="text-xs text-muted-foreground">{s.handle}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section ref={faqRef} className="py-20 hero-bg grain-overlay relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={faqInView ? { opacity: 1, y: 0 } : {}} className="text-center mb-12">
            <span className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">{t.contact.faqTitle}</span>
            <p className="text-offwhite/50">{t.contact.faqSubtitle}</p>
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-3">
            {faqs.map((faq, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={faqInView ? { opacity: 1, y: 0 } : {}} transition={{ delay: i * 0.05 }}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full text-start p-5 rounded-xl border border-offwhite/8 bg-offwhite/5 hover:border-coral/20 transition-all duration-300">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="font-semibold text-offwhite text-sm md:text-base">{faq.q}</h4>
                    <ChevronDown size={18} className={`text-offwhite/40 shrink-0 transition-transform duration-300 ${openFaq === i ? "rotate-180" : ""}`} />
                  </div>
                  {openFaq === i && (
                    <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="text-sm text-offwhite/50 mt-3 leading-relaxed">{faq.a}</motion.p>
                  )}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
