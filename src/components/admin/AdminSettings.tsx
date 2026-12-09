"use client";

import { useRef, useState } from "react";
import { Globe2, Palette, Save, ShieldCheck, SlidersHorizontal, Upload } from "lucide-react";
import { useStore } from "@/lib/store";
import { AdminPageHeader, AdminPanel } from "@/components/admin/AdminUI";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-center justify-between gap-5 border-b border-ink/8 py-3.5 last:border-0">
      <div>
        <p className="text-[0.72rem] text-ink">{label}</p>
        <p className="mt-0.5 text-[0.6rem] font-light text-mist">{description}</p>
      </div>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? "bg-gold" : "bg-ink/15"}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? "left-[18px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}

export function AdminSettings() {
  const { toast } = useStore();
  const [settings, setSettings] = useState({
    siteName: "InvitationArts",
    tagline: "Fine Digital Invitations",
    supportEmail: "hello@invitationarts.com",
    currency: "USD",
    defaultPrice: "45",
    allowPreviews: true,
    watermarkPreviews: true,
    instantDownloads: true,
    orderEmails: true,
    reviewEmails: true,
    weeklyReport: true,
    maintenance: false,
    instagram: "https://instagram.com/invitationarts",
    pinterest: "https://pinterest.com/invitationarts",
    facebook: "https://facebook.com/invitationarts",
    youtube: "https://youtube.com/@invitationarts",
  });
  const [brandColor, setBrandColor] = useState("#b18142");
  const [logo, setLogo] = useState<string | undefined>();
  const logoRef = useRef<HTMLInputElement>(null);

  const update = <K extends keyof typeof settings>(key: K, value: (typeof settings)[K]) =>
    setSettings((current) => ({ ...current, [key]: value }));

  const uploadLogo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Please choose an image", "SVG, PNG or JPG work best.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLogo(String(reader.result));
      toast("Brand mark updated", "Preview it in the branding panel.");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const save = () => {
    if (!settings.siteName.trim()) {
      toast("Site name required", "The storefront needs a name.", "error");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.supportEmail)) {
      toast("Check the support email", "Please enter a valid address.", "error");
      return;
    }
    toast("Settings saved", "The studio configuration has been updated.");
  };

  return (
    <div className="mx-auto max-w-[1200px]">
      <AdminPageHeader
        eyebrow="System"
        title="Website Settings"
        description="The details behind the storefront — branding, pricing, notifications and the quiet defaults of the studio."
        actions={
          <Button variant="primary" size="md" onClick={save} icon={<Save className="h-3.5 w-3.5" />}>
            Save all changes
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <div className="space-y-4">
          <AdminPanel title="General" description="Storefront identity and support" bodyClassName="p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Website name" htmlFor="site-name">
                <input id="site-name" value={settings.siteName} onChange={(event) => update("siteName", event.target.value)} className="input-lux h-10" />
              </Field>
              <Field label="Tagline" htmlFor="site-tagline">
                <input id="site-tagline" value={settings.tagline} onChange={(event) => update("tagline", event.target.value)} className="input-lux h-10" />
              </Field>
              <Field label="Support email" htmlFor="support-email">
                <input id="support-email" type="email" value={settings.supportEmail} onChange={(event) => update("supportEmail", event.target.value)} className="input-lux h-10" />
              </Field>
              <Field label="Currency" htmlFor="currency">
                <select id="currency" value={settings.currency} onChange={(event) => update("currency", event.target.value)} className="input-lux h-10">
                  <option value="USD">USD — US Dollar</option>
                  <option value="GBP">GBP — Pound Sterling</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="PKR">PKR — Pakistani Rupee</option>
                  <option value="AED">AED — UAE Dirham</option>
                </select>
              </Field>
            </div>
          </AdminPanel>

          <AdminPanel title="Branding" description="The visual signature of the studio" bodyClassName="p-5">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center border border-gold/30 bg-cream bg-cover bg-center font-serif text-2xl text-gold-deep" style={logo ? { backgroundImage: `url(${logo})` } : undefined}>
                {!logo && "IA"}
              </div>
              <div className="flex-1">
                <input ref={logoRef} type="file" accept="image/*" onChange={uploadLogo} className="hidden" />
                <button
                  onClick={() => logoRef.current?.click()}
                  className="flex items-center gap-2 border border-dashed border-ink/20 px-3 py-2.5 text-[0.6rem] uppercase tracking-[0.12em] text-stone transition hover:border-gold hover:text-gold-deep"
                >
                  <Upload className="h-3 w-3" /> {logo ? "Replace brand mark" : "Upload brand mark"}
                </button>
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-[0.6rem] uppercase tracking-[0.12em] text-stone">Accent</span>
                  <input type="color" value={brandColor} onChange={(event) => setBrandColor(event.target.value)} className="h-7 w-10 cursor-pointer border border-ink/15 bg-transparent p-0" aria-label="Brand accent colour" />
                  <span className="text-[0.62rem] text-mist">{brandColor}</span>
                  <span className="ml-auto flex h-7 w-20 items-center justify-center text-[0.55rem] text-white" style={{ background: brandColor }}>
                    Preview
                  </span>
                </div>
                <p className="mt-3 text-[0.6rem] font-light leading-relaxed text-mist">
                  Brand colour changes are simulated in this demo. The ivory, champagne and gold palette
                  remains the studio’s foundation.
                </p>
              </div>
            </div>
          </AdminPanel>

          <AdminPanel title="Storefront & delivery" description="How guests interact with the collection" bodyClassName="p-5">
            <Toggle checked={settings.allowPreviews} onChange={(value) => update("allowPreviews", value)} label="Allow free previews" description="Let guests customise and preview designs without an account." />
            <Toggle checked={settings.watermarkPreviews} onChange={(value) => update("watermarkPreviews", value)} label="Watermark unpaid previews" description="Show a discreet studio watermark until an invitation is purchased." />
            <Toggle checked={settings.instantDownloads} onChange={(value) => update("instantDownloads", value)} label="Instant digital delivery" description="Unlock downloads immediately after successful checkout." />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Default invitation price" htmlFor="default-price">
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[0.68rem] text-mist">$</span>
                  <input id="default-price" type="number" value={settings.defaultPrice} onChange={(event) => update("defaultPrice", event.target.value)} className="input-lux h-10 pl-7" />
                </div>
              </Field>
              <Field label="Download format" htmlFor="download-format">
                <select id="download-format" className="input-lux h-10" defaultValue="HTML">
                  <option>HTML</option>
                  <option>High-resolution image (simulated)</option>
                  <option>Video (simulated)</option>
                </select>
              </Field>
            </div>
          </AdminPanel>

          <AdminPanel title="Notifications" description="What reaches the studio inbox" bodyClassName="p-5">
            <Toggle checked={settings.orderEmails} onChange={(value) => update("orderEmails", value)} label="New order emails" description="Receive an email whenever a design is purchased." />
            <Toggle checked={settings.reviewEmails} onChange={(value) => update("reviewEmails", value)} label="Review alerts" description="Know when a new review is waiting for approval." />
            <Toggle checked={settings.weeklyReport} onChange={(value) => update("weeklyReport", value)} label="Weekly studio report" description="A Monday summary of revenue, drafts and popular designs." />
          </AdminPanel>
        </div>

        <div className="space-y-4">
          <AdminPanel title="Brand preview" description="How the studio presents itself" bodyClassName="p-5">
            <div className="flex aspect-[4/3] flex-col items-center justify-center border border-gold/25 bg-cream/50 p-6 text-center">
              <span className="flex h-16 w-16 items-center justify-center border border-gold/50 bg-ivory bg-cover bg-center font-serif text-2xl text-gold-deep" style={logo ? { backgroundImage: `url(${logo})` } : undefined}>
                {!logo && "IA"}
              </span>
              <p className="mt-4 font-serif text-2xl text-ink">{settings.siteName || "InvitationArts"}</p>
              <p className="mt-1 text-[0.48rem] uppercase tracking-[0.28em] text-mist">{settings.tagline}</p>
              <span className="mt-4 h-px w-10" style={{ background: brandColor }} />
              <p className="script-accent mt-3 text-xl" style={{ color: brandColor }}>Made for the moment.</p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[0.58rem] text-mist"><Globe2 className="h-3 w-3" /> {settings.currency} · English</span>
              <span className="flex items-center gap-1.5 text-[0.58rem] text-[#4f6b4d]"><ShieldCheck className="h-3 w-3" /> Secure</span>
            </div>
          </AdminPanel>

          <AdminPanel title="Social channels" description="Where the studio lives" bodyClassName="p-5">
            <div className="space-y-3">
              {[
                { key: "instagram" as const, label: "Instagram" },
                { key: "pinterest" as const, label: "Pinterest" },
                { key: "facebook" as const, label: "Facebook" },
                { key: "youtube" as const, label: "YouTube" },
              ].map((social) => (
                <Field key={social.key} label={social.label} htmlFor={`social-${social.key}`}>
                  <input
                    id={`social-${social.key}`}
                    value={settings[social.key]}
                    onChange={(event) => update(social.key, event.target.value)}
                    className="input-lux h-9 text-[0.68rem]"
                  />
                </Field>
              ))}
            </div>
          </AdminPanel>

          <AdminPanel title="System" description="Careful defaults" bodyClassName="p-5">
            <Toggle checked={settings.maintenance} onChange={(value) => update("maintenance", value)} label="Maintenance mode" description="Temporarily show a private studio message on the storefront." />
            <div className="mt-3 flex items-start gap-2.5 border border-ink/10 bg-cream/30 p-3">
              <SlidersHorizontal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
              <p className="text-[0.6rem] font-light leading-relaxed text-mist">
                Settings are stored in component state for this demo. In production they would be saved
                to the studio database.
              </p>
            </div>
          </AdminPanel>

          <Button variant="primary" size="lg" className="w-full" onClick={save} icon={<Palette className="h-3.5 w-3.5" />}>
            Save all changes
          </Button>
        </div>
      </div>
    </div>
  );
}

