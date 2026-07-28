"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/cuenta";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) setError("Correo o contraseña incorrectos.");
    else router.push(callbackUrl);
  }

  return (
    <div className="container-page flex justify-center py-20">
      <div className="card w-full max-w-md p-8">
        <h1 className="font-display text-3xl text-cream">Iniciar sesión</h1>
        <p className="mt-2 text-sm text-cream/55">Accede a tus pedidos y favoritos.</p>
        <div className="mt-6 space-y-4">
          <input className="field" type="email" placeholder="Correo electrónico"
            value={email} onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()} />
          <input className="field" type="password" placeholder="Contraseña"
            value={password} onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()} />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button onClick={submit} disabled={loading} className="btn-gold w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ingresar"}
          </button>
        </div>
        <div className="mt-6 flex justify-between text-sm">
          <Link href="/recuperar" className="text-cream/55 hover:text-gold">¿Olvidaste tu contraseña?</Link>
          <Link href="/registro" className="text-gold hover:text-gold-light">Crear cuenta</Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-cream/50">Cargando…</div>}>
      <LoginForm />
    </Suspense>
  );
}
