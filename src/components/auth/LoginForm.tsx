"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const schema = z.object({
  email: z.string().email("Email invalid"),
  password: z.string().min(1, "Parola este obligatorie"),
});

type FormData = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setServerError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword(data);
    if (error) {
      setServerError("Email sau parolă incorectă.");
      return;
    }

    const next = params.get("next");
    if (next) {
      router.push(next);
      router.refresh();
      return;
    }

    // No explicit destination → route by role (clients have no pro dashboard).
    const { data: { user } } = await supabase.auth.getUser();
    let dest = "/dashboard";
    if (user) {
      const { data: meta } = await supabase
        .from("user_meta")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
      if ((meta as { role?: string } | null)?.role === "client") dest = "/mesaje";
    }
    router.push(dest);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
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
        placeholder="Parola ta"
        error={errors.password?.message}
        {...register("password")}
      />

      {serverError && (
        <div className="rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {serverError}
        </div>
      )}

      <Button type="submit" loading={isSubmitting} size="lg" className="w-full mt-2">
        Autentificare
      </Button>

      <div className="text-center">
        <a href="/auth/reset-password" className="text-sm text-blue-600 hover:underline">
          Ai uitat parola?
        </a>
      </div>
    </form>
  );
}
