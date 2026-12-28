import type { SelectOption } from "@/components/atoms/SelectField";
import type { CheckoutInput } from "@/lib/api";

// Mirrors src/app/(main)/checkout/_components/CheckoutForm.tsx (ACTIVITY_OPTIONS)
export const ACTIVITY_OPTIONS: SelectOption[] = [
  { value: "1", label: "러닝" },
  { value: "2", label: "등산" },
  { value: "3", label: "자전거" },
  { value: "4", label: "기타" },
];

// Mirrors src/lib/services/checkout.ts (LOCATION_MAP)
export const LOCATION_OPTIONS: SelectOption[] = [
  { value: "1", label: "태평_탄천" },
  { value: "2", label: "서현_황새울공원" },
  { value: "3", label: "야탑_탄천종합운동장" },
  { value: "4", label: "모란_성남종합운동장" },
  { value: "5", label: "위례" },
  { value: "6", label: "정자" },
  { value: "7", label: "판교" },
  { value: "8", label: "그 외" },
];

export type Activation = CheckoutInput["activation"];
export type Location = CheckoutInput["location"];

export function activationLabel(value: string): string {
  return ACTIVITY_OPTIONS.find((o) => o.value === value)?.label ?? "";
}

export function locationLabel(value: string): string {
  return LOCATION_OPTIONS.find((o) => o.value === value)?.label ?? "";
}
