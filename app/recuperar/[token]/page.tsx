"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function ResetPage({ params }: { params: { token: string } }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/password/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: params.token, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) setError(data.error || "No se pudo restablecer.");
    else {
      setDone(true);
      setTimeout(() => router.push("/ingresar"), 2000);
    }
  }

  return (
    <div className="container-page flex justify-center py-20">
      <div className="card w-full max-w-md p-8">
        <h1 className="font-display text-3xl text-cream">Nueva contraseña</h1>
        {done ? (
          <p className="mt-4 text-sm text-gold">
            Contraseña actualizada. Redirigiendo al inicio de sesión…
          </p>
        ) : (
          <>
            <p className="mt-2 text-sm text-cream/55">Elige una contraseña segura (mín. 8 caracteres).</p>
            <div className="mt-6 space-y-4">
              <input className="field" type="password" placeholder="Nueva contraseña"
                value={password} onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()} />
              {error && <p className="text-sm text-red-400">{error}</p>}
              <button onClick={submit} disabled={loading} className="btn-gold w-full">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Guardar contraseña"}
              </button>
            </div>
            <p className="mt-6 text-sm">
              <Link href="/ingresar" className="text-gold hover:text-gold-light">← Volver</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
