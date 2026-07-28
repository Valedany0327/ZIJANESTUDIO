// Cálculo automático de envío para Colombia.
// Tarifas base por región + recargo por peso. Umbral de envío gratis.
// Ajusta estos valores según tu transportadora (Servientrega, Coordinadora, etc.).

const FREE_SHIPPING_THRESHOLD = 250_000; // COP: envío gratis desde este subtotal
const WEIGHT_SURCHARGE_PER_KG = 2_000; // COP por kg por encima de 1 kg

type Zone = { label: string; base: number; etaDays: string; departments: string[] };

const ZONES: Zone[] = [
  {
    label: "Santander y eje central",
    base: 9_900,
    etaDays: "1–2 días",
    departments: ["Santander", "Norte de Santander", "Boyacá", "Cundinamarca", "Bogotá D.C."],
  },
  {
    label: "Zona andina y cafetera",
    base: 12_900,
    etaDays: "2–3 días",
    departments: ["Antioquia", "Caldas", "Risaralda", "Quindío", "Tolima", "Huila", "Valle del Cauca", "Cauca"],
  },
  {
    label: "Costa Caribe",
    base: 15_900,
    etaDays: "3–4 días",
    departments: ["Atlántico", "Bolívar", "Magdalena", "Cesar", "Córdoba", "Sucre", "La Guajira"],
  },
  {
    label: "Zonas apartadas",
    base: 21_900,
    etaDays: "4–7 días",
    departments: [
      "Nariño", "Chocó", "Meta", "Casanare", "Arauca", "Caquetá", "Putumayo",
      "Amazonas", "Guaviare", "Guainía", "Vaupés", "Vichada", "San Andrés y Providencia",
    ],
  },
];

const DEFAULT_ZONE: Zone = {
  label: "Nacional",
  base: 16_900,
  etaDays: "3–6 días",
  departments: [],
};

export function zoneForDepartment(department: string): Zone {
  const norm = department.trim().toLowerCase();
  return (
    ZONES.find((z) => z.departments.some((d) => d.toLowerCase() === norm)) ||
    DEFAULT_ZONE
  );
}

export interface ShippingQuote {
  cost: number;
  etaDays: string;
  zone: string;
  freeApplied: boolean;
}

export function quoteShipping(params: {
  department: string;
  subtotal: number;
  weightGrams: number;
}): ShippingQuote {
  const zone = zoneForDepartment(params.department);
  if (params.subtotal >= FREE_SHIPPING_THRESHOLD) {
    return { cost: 0, etaDays: zone.etaDays, zone: zone.label, freeApplied: true };
  }
  const extraKg = Math.max(0, Math.ceil(params.weightGrams / 1000) - 1);
  const cost = zone.base + extraKg * WEIGHT_SURCHARGE_PER_KG;
  return { cost, etaDays: zone.etaDays, zone: zone.label, freeApplied: false };
}

export const FREE_THRESHOLD = FREE_SHIPPING_THRESHOLD;
