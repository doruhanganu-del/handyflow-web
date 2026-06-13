"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Upload, Trash2, Lock, ImageIcon } from "lucide-react";
import Link from "next/link";

interface WorkPhoto {
  id: string;
  image_url: string;
  caption: string | null;
  sort_order: number;
}

const BUCKET = "work-photos";

/** Derive the in-bucket storage path from a public URL, for deletion. */
function storagePathFromUrl(url: string): string | null {
  const marker = `/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : url.slice(i + marker.length);
}

export function PhotoManager({
  userId,
  initialPhotos,
  isPremium,
  limit,
}: {
  userId: string;
  initialPhotos: WorkPhoto[];
  isPremium: boolean;
  limit: number;
}) {
  const [photos, setPhotos] = useState<WorkPhoto[]>(initialPhotos);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const atLimit = photos.length >= limit;

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);

    const supabase = createClient();
    const allowed = Math.max(0, limit - photos.length);
    if (allowed <= 0) {
      setError(
        isPremium
          ? `Ai atins limita de ${limit} fotografii.`
          : `Planul gratuit permite ${limit} fotografii. Treci la Premium pentru mai multe.`
      );
      return;
    }

    setUploading(true);
    const toUpload = Array.from(files).slice(0, allowed);
    const added: WorkPhoto[] = [];

    for (const file of toUpload) {
      if (!file.type.startsWith("image/")) continue;
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;

      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });
      if (upErr) {
        setError("Încărcarea unei imagini a eșuat. Încearcă din nou.");
        continue;
      }

      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
      const { data: row, error: insErr } = await supabase
        .from("work_photos")
        .insert({ user_id: userId, image_url: pub.publicUrl, sort_order: photos.length + added.length })
        .select("id, image_url, caption, sort_order")
        .single();

      if (!insErr && row) added.push(row as WorkPhoto);
    }

    setPhotos((p) => [...p, ...added]);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleDelete(photo: WorkPhoto) {
    const supabase = createClient();
    setPhotos((p) => p.filter((x) => x.id !== photo.id));

    await supabase.from("work_photos").delete().eq("id", photo.id);
    const path = storagePathFromUrl(photo.image_url);
    if (path) await supabase.storage.from(BUCKET).remove([path]);
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">Fotografii lucrări</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isPremium ? "Premium" : "Plan gratuit"}: {photos.length}/{limit} fotografii.
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => handleFiles(e.target.files)}
          />
          <Button
            onClick={() => inputRef.current?.click()}
            loading={uploading}
            disabled={atLimit}
          >
            <Upload className="h-4 w-4" /> Încarcă fotografii
          </Button>
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400 mb-4">{error}</p>}

        {atLimit && !isPremium && (
          <div className="flex items-center gap-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/40 p-4 mb-4">
            <Lock className="h-5 w-5 text-blue-600 flex-shrink-0" />
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Ai atins limita de {limit} fotografii a planului gratuit.{" "}
              <Link href="/dashboard/billing" className="font-semibold text-blue-600 hover:underline">
                Treci la Premium
              </Link>{" "}
              pentru până la 10 fotografii.
            </p>
          </div>
        )}
        {atLimit && isPremium && (
          <div className="flex items-center gap-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 mb-4">
            <Lock className="h-5 w-5 text-gray-500 flex-shrink-0" />
            <p className="text-sm text-gray-700 dark:text-gray-300">Ai atins limita de {limit} fotografii.</p>
          </div>
        )}

        {photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400 dark:text-gray-500">
            <ImageIcon className="h-10 w-10 mb-2" />
            <p className="text-sm">Nicio fotografie încă. Încarcă primele lucrări.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo) => (
              <div key={photo.id} className="group relative aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700">
                <Image
                  src={photo.image_url}
                  alt={photo.caption ?? "Lucrare"}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover"
                />
                <button
                  onClick={() => handleDelete(photo)}
                  className="absolute top-2 right-2 p-2 rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  aria-label="Șterge fotografia"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
