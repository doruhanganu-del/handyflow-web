"use client";
import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { TRADE_LABELS } from "@/types";
import { Wrench, Search } from "lucide-react";

const schema = z.object({
  display_name: z.string().min(2, "Minim 2 caractere"),
  email: z.string().email("Email invalid"),
  password: z.string().min(8, "Minim 8 caractere"),
  trade: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export function RegisterForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [role, setRole] = useState<"professional" | "client">(
    params.get("role") === "client" ? "client" : "professional"
  );
  const isProfessional = role === "professional";

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { trade: "electrician" },
  });

  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit = async (data: FormData) => {
    setServerError(null);
    const supabase = createClient();

    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          display_name: data.display_name,
          role,
          trade: isProfessional ? data.trade : null,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setServerError(error.message);
      return;
    }

    router.push("/auth/verify-email");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      {/* Role toggle */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 dark:bg-gray-700/40 rounded-xl">
        <button
          type="button"
          onClick={() => setRole("professional")}
          className={`flex items-center justify-center gap-2 min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${isProfessional ? "bg-white dark:bg-gray-800 text-blue-700 dark:text-blue-300 shadow-sm" : "text-gray-500 dark:text-gray-400"}`}
        >
          <Wrench className="h-4 w-4" /> Sunt meseriaș
        </button>
        <button
          type="button"
          onClick={() => setRole("client")}
          className={`flex items-center justify-center gap-2 min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${!isProfessional ? "bg-white dark:bg-gray-800 text-green-700 dark:text-green-300 shadow-sm" : "text-gray-500 dark:text-gray-400"}`}
        >
          <Search className="h-4 w-4" /> Sunt client
        </button>
      </div>

      <Input
        label="Nume și prenume"
        placeholder="Ion Popescu"
        error={errors.display_name?.message}
        {...register("display_name")}
      />

      <Input
        label="Email"
        type="email"
        placeholder="ion@exemplu.ro"
        error={errors.email?.message}
        {...register("email")}
      />

      <Input
        label="Parolă"
        type="password"
        placeholder="Minim 8 caractere"
        error={errors.password?.message}
        {...register("password")}
      />

      {/* Trade selector — only for professionals */}
      {isProfessional && (
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Meseria ta</label>
          <select
            className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
            {...register("trade")}
          >
            {Object.entries(TRADE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          {errors.trade && <p className="text-xs text-red-500">{errors.trade.message}</p>}
        </div>
      )}

      {serverError && (
        <div className="rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {serverError}
        </div>
      )}

      <Button type="submit" loading={isSubmitting} size="lg" className="w-full mt-2">
        Creează cont gratuit
      </Button>

      <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
        Prin înregistrare ești de acord cu{" "}
        <a href="/termeni" className="text-blue-600 hover:underline">Termenii și Condițiile</a>.
      </p>
    </form>
  );
}
