"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Plus, Trash2, Award, Paperclip } from "lucide-react";

interface Certification {
  id: string;
  title: string;
  issuer: string | null;
  file_url: string | null;
  issued_at: string | null;
}

const BUCKET = "certifications";

function storagePathFromUrl(url: string): string | null {
  const marker = `/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : url.slice(i + marker.length);
}

export function CertificationsManager({
  userId,
  initialCerts,
}: {
  userId: string;
  initialCerts: Certification[];
}) {
  const [certs, setCerts] = useState<Certification[]>(initialCerts);
  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError(null);

    const supabase = createClient();
    let fileUrl: string | null = null;

    if (file) {
      const ext = file.name.split(".").pop() ?? "pdf";
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: false });
      if (upErr) {
        setError("Încărcarea fișierului a eșuat.");
        setSaving(false);
        return;
      }
      fileUrl = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    }

    const { data, error: insErr } = await supabase
      .from("certifications")
      .insert({
        user_id: userId,
        title: title.trim(),
        issuer: issuer.trim() || null,
        issued_at: issuedAt || null,
        file_url: fileUrl,
      })
      .select("id, title, issuer, file_url, issued_at")
      .single();

    setSaving(false);
    if (!insErr && data) {
      setCerts((c) => [data as Certification, ...c]);
      setTitle("");
      setIssuer("");
      setIssuedAt("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleDelete(cert: Certification) {
    const supabase = createClient();
    setCerts((c) => c.filter((x) => x.id !== cert.id));
    await supabase.from("certifications").delete().eq("id", cert.id);
    if (cert.file_url) {
      const path = storagePathFromUrl(cert.file_url);
      if (path) await supabase.storage.from(BUCKET).remove([path]);
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card>
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">Adaugă o certificare</h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            label="Titlu certificare / autorizație"
            placeholder="ex: Autorizație ANRE gradul II"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={160}
          />
          <Input
            label="Emisă de (opțional)"
            placeholder="ex: ANRE"
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            maxLength={160}
          />
          <Input
            label="Data emiterii (opțional)"
            type="date"
            value={issuedAt}
            onChange={(e) => setIssuedAt(e.target.value)}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Document (opțional — PDF sau imagine)
            </label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="text-sm text-gray-600 dark:text-gray-400 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 dark:file:bg-gray-700 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-700 dark:file:text-gray-200"
            />
          </div>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <Button type="submit" loading={saving} disabled={!title.trim()}>
            <Plus className="h-4 w-4" /> Adaugă certificarea
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">
          Certificările tale ({certs.length})
        </h2>
        {certs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400 dark:text-gray-500">
            <Award className="h-9 w-9 mb-2" />
            <p className="text-sm">Nicio certificare adăugată încă.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {certs.map((c) => (
              <li
                key={c.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-gray-200 dark:border-gray-700 p-4"
              >
                <div className="min-w-0">
                  <div className="font-medium text-gray-900 dark:text-white">{c.title}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    {[c.issuer, c.issued_at].filter(Boolean).join(" · ")}
                  </div>
                  {c.file_url && (
                    <a
                      href={c.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline mt-1"
                    >
                      <Paperclip className="h-3.5 w-3.5" /> Vezi documentul
                    </a>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(c)}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex-shrink-0"
                  aria-label="Șterge certificarea"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
