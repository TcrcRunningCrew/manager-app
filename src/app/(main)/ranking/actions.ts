"use server";

import {
  fetchOverallRanking as fetchOverallRankingService,
  fetchParticipationRanking as fetchParticipationRankingService,
  fetchFounderRanking as fetchFounderRankingService,
} from "@/lib/services/ranking";

export async function fetchOverallRanking(month: string) {
  return fetchOverallRankingService(month);
}

export async function fetchParticipationRanking(month: string) {
  return fetchParticipationRankingService(month);
}

export async function fetchFounderRanking(month: string) {
  return fetchFounderRankingService(month);
}
