"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="btn-ghost"
    >
      <LogOut className="h-4 w-4" /> Cerrar sesión
    </button>
  );
}
