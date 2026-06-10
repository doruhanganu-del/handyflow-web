"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { TRADE_LABELS, type Profile, type TradeType } from "@/types";
import { Eye, EyeOff, Globe, ExternalLink } from "lucide-react";

interface Props {
  userId: string;
  profile: Profile | null;
}

interface VisibilityField {
  field: keyof Profile;
  toggleField: keyof Profile;
  label: string;
}

const VISIBILITY_FIELDS: VisibilityField[] = [
  { field: "display_name", toggleField: "is_name_public", label: "Nume" },
  { field: "trade", toggleField: "is_trade_public", label: "Meserie" },
  { field: "city", toggleField: "is_city_public", label: "Oraș" },
  { field: "bio", toggleField: "is_bio_public", label: "Descriere" },
  { field: "phone", toggleField: "is_phone_public", label: "Telefon" },
  { field: "website", toggleField: "is_website_public", label: "Website" },
  { field: "portfolio_urls", toggleField: "is_portfolio_public", label: "Portofoliu" },
  { field: "avatar_url", toggleField: "is_avatar_public", label: "Fotografie profil" },
];

export function ProfileEditor({ userId, profile }: Props) {
  const [form, setForm] = useState({
    display_name: profile?.display_name ?? "",
    trade: profile?.trade ?? "electrician",
    city: profile?.city ?? "",
    county: profile?.county ?? "",
    bio: profile?.bio ?? "",
    phone: profile?.phone ?? "",
    website: profile?.website ?? "",
    is_name_public: profile?.is_name_public ?? true,
    is_trade_public: profile?.is_trade_public ?? true,
    is_city_public: profile?.is_city_public ?? true,
    is_bio_public: profile?.is_bio_public ?? true,
    is_phone_public: profile?.is_phone_public ?? false,
    is_website_public: profile?.is_website_public ?? true,
    is_portfolio_public: profile?.is_portfolio_public ?? true,
    is_avatar_public: profile?.is_avatar_public ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const setToggle = (key: string, val: boolean) => setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    const supabase = createClient();
    await supabase.from("web_profiles").update(form).eq("user_id", userId);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const publicUrl = profile?.slug ? `/meseriasi/profil/${profile.slug}` : null;

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Module 1: Public info */}
      <div className="flex flex-col gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900 dark:text-white">Informații publice (Modul 1)</h2>
            <Badge variant="blue">Vizibil în director</Badge>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Activează/dezactivează individual ce informații sunt publice în directorul HandyFlow.
          </p>
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <Input label="Nume afișat" value={form.display_name} onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))} className="flex-1 mr-4" />
              <Toggle checked={form.is_name_public} onChange={(v) => setToggle("is_name_public", v)} />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Meserie</label>
                <select value={form.trade} onChange={(e) => setForm((f) => ({ ...f, trade: e.target.value as TradeType }))} className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm min-h-[44px]">
                  {Object.entries(TRADE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <Toggle checked={form.is_trade_public} onChange={(v) => setToggle("is_trade_public", v)} />
            </div>

            <div className="flex items-center justify-between gap-4">
              <Input label="Oraș" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} className="flex-1" />
              <Toggle checked={form.is_city_public} onChange={(v) => setToggle("is_city_public", v)} />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Descriere / Bio</label>
                <Toggle checked={form.is_bio_public} onChange={(v) => setToggle("is_bio_public", v)} />
              </div>
              <textarea
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                rows={3}
                placeholder="Descrie-te pe scurt: experiență, specializări, zone de lucru..."
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <Input label="Telefon" type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="flex-1" />
              <div className="flex flex-col items-center gap-1">
                <Toggle checked={form.is_phone_public} onChange={(v) => setToggle("is_phone_public", v)} />
                <span className="text-[10px] text-gray-400">Public</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <Input label="Website" type="url" placeholder="https://..." value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} className="flex-1" />
              <Toggle checked={form.is_website_public} onChange={(v) => setToggle("is_website_public", v)} />
            </div>
          </div>
        </Card>

        <Button onClick={handleSave} loading={saving} size="lg">
          {saved ? "✓ Salvat!" : "Salvează profilul"}
        </Button>
      </div>

      {/* Preview */}
      <div>
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Globe className="h-4 w-4 text-blue-600" />
            <h2 className="font-bold text-gray-900 dark:text-white">Previzualizare profil public</h2>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700/30 rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 text-2xl font-bold">
                {form.is_avatar_public ? form.display_name.charAt(0).toUpperCase() : "?"}
              </div>
              <div>
                <div className="font-bold text-gray-900 dark:text-white text-lg">
                  {form.is_name_public ? form.display_name || "Numele tău" : <span className="text-gray-400 italic">Ascuns</span>}
                </div>
                <div className="text-sm text-blue-600 font-medium">
                  {form.is_trade_public ? TRADE_LABELS[form.trade as keyof typeof TRADE_LABELS] : <span className="text-gray-400 italic text-sm">Ascuns</span>}
                </div>
              </div>
            </div>
            {form.is_city_public && form.city && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">📍 {form.city}</p>
            )}
            {form.is_bio_public && form.bio && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-3">{form.bio}</p>
            )}
            <div className="flex gap-2 flex-wrap">
              {form.is_phone_public && form.phone && (
                <span className="text-xs px-3 py-1 bg-white dark:bg-gray-700 rounded-full border border-gray-200 dark:border-gray-600">📞 {form.phone}</span>
              )}
              {form.is_website_public && form.website && (
                <span className="text-xs px-3 py-1 bg-white dark:bg-gray-700 rounded-full border border-gray-200 dark:border-gray-600">🌐 Website</span>
              )}
            </div>
          </div>

          {publicUrl && (
            <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 mt-4 text-sm text-blue-600 hover:underline">
              <ExternalLink className="h-4 w-4" /> Deschide profilul public
            </a>
          )}
        </Card>

        {/* Visibility summary */}
        <Card className="mt-4">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Rezumat vizibilitate</h3>
          <div className="flex flex-col gap-2">
            {VISIBILITY_FIELDS.map(({ toggleField, label }) => {
              const isPublic = form[toggleField as keyof typeof form] as boolean;
              return (
                <div key={toggleField} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{label}</span>
                  <span className={`flex items-center gap-1 font-medium ${isPublic ? "text-green-600" : "text-gray-400"}`}>
                    {isPublic ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {isPublic ? "Public" : "Privat"}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
