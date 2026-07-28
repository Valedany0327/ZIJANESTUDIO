"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit() {
    setLoading(true);
    await fetch("/api/password/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setLoading(false);
    setSent(true);
  }

  return (
    <div className="container-page flex justify-center py-20">
      <div className="card w-full max-w-md p-8">
        <h1 className="font-display text-3xl text-cream">Recuperar contraseña</h1>
        {sent ? (
          <p className="mt-4 text-sm text-cream/70">
            Si existe una cuenta con ese correo, te enviamos un enlace para restablecer tu
            contraseña. Revisa tu bandeja de entrada.
          </p>
        ) : (
          <>
            <p className="mt-2 text-sm text-cream/55">Te enviaremos un enlace a tu correo.</p>
            <div className="mt-6 space-y-4">
              <input className="field" type="email" placeholder="Correo electrónico"
                value={email} onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()} />
              <button onClick={submit} disabled={loading} className="btn-gold w-full">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enviar enlace"}
              </button>
            </div>
          </>
        )}
        <p className="mt-6 text-sm">
          <Link href="/ingresar" className="text-gold hover:text-gold-light">← Volver a iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}
