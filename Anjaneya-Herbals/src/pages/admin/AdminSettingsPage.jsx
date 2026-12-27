import React from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { Settings, Key, Mail, Bell, Shield, ExternalLink } from "lucide-react";
import { LedgerHead } from "../../components/admin/AdminUI";

const AdminSettingsPage = () => {
  const sections = [
    {
      icon: Key,
      title: "Payment Gateway (Razorpay)",
      tone: "bg-brand-moss/10 text-brand-moss border-brand-moss/25",
      items: [
        { label: "RAZORPAY_KEY_ID", desc: "Your Razorpay Key ID (rzp_test_... or rzp_live_...)" },
        { label: "RAZORPAY_KEY_SECRET", desc: "Your Razorpay Key Secret — never expose publicly" },
      ],
      link: "https://dashboard.razorpay.com/app/keys",
      linkLabel: "Open Razorpay Dashboard →",
    },
    {
      icon: Mail,
      title: "Email (SMTP)",
      tone: "bg-brand-moss/10 text-brand-moss border-brand-moss/25",
      items: [
        { label: "MAIL_USERNAME", desc: "Gmail address used to send order confirmation emails" },
        { label: "MAIL_PASSWORD",  desc: "Gmail App Password (not your login password)" },
      ],
      link: "https://myaccount.google.com/apppasswords",
      linkLabel: "Create Gmail App Password →",
    },
    {
      icon: Shield,
      title: "Security",
      tone: "bg-brand-moss/10 text-brand-moss border-brand-moss/25",
      items: [
        { label: "JWT_SECRET", desc: "Long random string used to sign JWT tokens (≥ 64 chars)" },
        { label: "GOOGLE_CLIENT_ID / SECRET", desc: "Google OAuth2 credentials for social login" },
      ],
      link: "https://console.cloud.google.com/apis/credentials",
      linkLabel: "Open Google Cloud Console →",
    },
    {
      icon: Bell,
      title: "Other Configuration",
      tone: "bg-brand-moss/10 text-brand-moss border-brand-moss/25",
      items: [
        { label: "DATABASE_URL", desc: "PostgreSQL connection URL" },
        { label: "CLOUDINARY_API_KEY / SECRET", desc: "For product image uploads" },
        { label: "CORS_ORIGINS", desc: "Comma-separated list of allowed frontend origins" },
      ],
      link: null,
      linkLabel: null,
    },
  ];

  return (
    <AdminLayout>
      <LedgerHead
        title="Settings"
        sub="The keys to the back room. Configuration lives in environment variables — edit your .env file or deployment secrets, never the code."
      />
      <div className="grid gap-5 lg:grid-cols-2">
        {sections.map(({ icon: Icon, title, tone, items, link, linkLabel }) => (
          <section key={title} className="ledger-card ledger-lines p-5 sm:p-6">
            <div className="flex items-center gap-3 border-b border-dashed border-brand-sage/40 pb-4">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border ${tone}`}>
                <Icon size={19} />
              </span>
              <h2 className="font-serif text-xl font-semibold text-brand-moss">{title}</h2>
            </div>
            <div className="mt-4 space-y-3">
              {items.map(({ label, desc }) => (
                <div key={label} className="rounded-xl border border-brand-sage/30 bg-white/70 p-3.5">
                  <code className="inline-block rounded-md bg-brand-moss px-2 py-1 font-mono text-[11px] font-bold tracking-wide text-brand-yellow">{label}</code>
                  <p className="mt-2 text-[15px] leading-relaxed text-brand-earth/75">{desc}</p>
                </div>
              ))}
            </div>
            {link && (
              <a href={link} target="_blank" rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-moss/35 px-4 text-sm font-bold text-brand-moss transition-colors hover:bg-brand-moss hover:text-brand-cream">
                <ExternalLink size={14} /> {linkLabel}
              </a>
            )}
          </section>
        ))}
      </div>
      <p className="hand-note pb-4 pt-6 text-center text-[15px]">
        Restart the backend after updating environment variables — then the ledger reads the new keys.
      </p>
    </AdminLayout>
  );
};

export default AdminSettingsPage;
