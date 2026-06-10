"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Plus, Trash2, Briefcase } from "lucide-react";

interface Service {
  id: string;
  name: string;
  description: string | null;
  sort_order: number;
}

export function ServicesManager({
  userId,
  initialServices,
}: {
  userId: string;
  initialServices: Service[];
}) {
  const [services, setServices] = useState<Service[]>(initialServices);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("services")
      .insert({
        user_id: userId,
        name: name.trim(),
        description: description.trim() || null,
        sort_order: services.length,
      })
      .select("id, name, description, sort_order")
      .single();

    setSaving(false);
    if (!error && data) {
      setServices((s) => [...s, data as Service]);
      setName("");
      setDescription("");
    }
  }

  async function handleDelete(id: string) {
    const supabase = createClient();
    setServices((s) => s.filter((x) => x.id !== id));
    await supabase.from("services").delete().eq("id", id);
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card>
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">Adaugă un serviciu</h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            label="Denumire serviciu"
            placeholder="ex: Montaj centrală termică"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={120}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Descriere (opțional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Detalii despre acest serviciu…"
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
            />
          </div>
          <Button type="submit" loading={saving} disabled={!name.trim()}>
            <Plus className="h-4 w-4" /> Adaugă serviciul
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">
          Serviciile tale ({services.length})
        </h2>
        {services.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400 dark:text-gray-500">
            <Briefcase className="h-9 w-9 mb-2" />
            <p className="text-sm">Niciun serviciu adăugat încă.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {services.map((s) => (
              <li
                key={s.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-gray-200 dark:border-gray-700 p-4"
              >
                <div className="min-w-0">
                  <div className="font-medium text-gray-900 dark:text-white">{s.name}</div>
                  {s.description && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{s.description}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex-shrink-0"
                  aria-label="Șterge serviciul"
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
