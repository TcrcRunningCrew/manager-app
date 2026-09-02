// Shape of the `rankingData` payload returned by POST /api/mobile/checkout.
// Mirrors CheckoutRankingData in src/lib/services/checkout.ts. The typed API
// client (mobile/src/lib/api.ts) declares this field as an opaque
// Record<string, unknown>, so callers narrow it with this type.
export type CheckoutRankingData = {
  monthlyCount: number;
  participationRank: number | null;
  participationTotal: number;
  founderRank: number | null;
  founderTotal: number;
};
