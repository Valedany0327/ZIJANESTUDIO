"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "No se pudo crear la cuenta.");
      setLoading(false);
      return;
    }
    await signIn("credentials", { email: form.email, password: form.password, redirect: false });
    router.push("/cuenta");
  }

  return (
    <div className="container-page flex justify-center py-20">
      <div className="card w-full max-w-md p-8">
        <h1 className="font-display text-3xl text-cream">Crear cuenta</h1>
        <p className="mt-2 text-sm text-cream/55">Guarda favoritos, sigue pedidos y compra más rápido.</p>
        <div className="mt-6 space-y-4">
          <input className="field" placeholder="Nombre completo"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="field" type="email" placeholder="Correo electrónico"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="field" placeholder="Celular (opcional)"
            value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className="field" type="password" placeholder="Contraseña (mín. 8 caracteres)"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button onClick={submit} disabled={loading} className="btn-gold w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Registrarme"}
          </button>
        </div>
        <p className="mt-6 text-sm text-cream/55">
          ¿Ya tienes cuenta?{" "}
          <Link href="/ingresar" className="text-gold hover:text-gold-light">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
