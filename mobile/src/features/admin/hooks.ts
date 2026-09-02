import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import {
  getAdminCounts,
  getAdminUsers,
  updateAdminUser,
  adminProxyCheckout,
  getAdminCheckouts,
  updateAdminCheckout,
  deleteAdminCheckout,
  getPushStatus,
  adminSendTestPush,
  getAdminPushStatus,
  type CheckoutInput,
} from "@/lib/api";
import type { AdminCounts, AdminUser, MeetingUpdate, RecentCheckout } from "./types";

export const adminKeys = {
  counts: ["admin", "counts"] as const,
  users: ["admin", "users"] as const,
  checkouts: (from: string, to: string) => ["admin", "checkouts", from, to] as const,
  pushStatus: ["push", "status"] as const,
  adminPushStatus: ["admin", "push", "status"] as const,
};

export function usePushStatus() {
  return useQuery({
    queryKey: adminKeys.pushStatus,
    queryFn: async () => (await getPushStatus()).registered,
  });
}

export function useAdminPushStatus() {
  return useQuery({
    queryKey: adminKeys.adminPushStatus,
    queryFn: async () => (await getAdminPushStatus()).admins,
  });
}

export function useAdminSendTestPush() {
  return useMutation({
    mutationFn: () => adminSendTestPush(),
  });
}

export function useAdminCounts() {
  return useQuery({
    queryKey: adminKeys.counts,
    queryFn: async () => (await getAdminCounts()).counts as unknown as AdminCounts,
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: adminKeys.users,
    queryFn: async () => (await getAdminUsers()).users as unknown as AdminUser[],
  });
}

export function useUpdateAdminUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      accountId,
      input,
    }: {
      accountId: string;
      input: { isAdmin?: boolean; activation?: boolean };
    }) => updateAdminUser(accountId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.users });
      queryClient.invalidateQueries({ queryKey: adminKeys.counts });
    },
  });
}

export function useAdminProxyCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ accountId, input }: { accountId: string; input: CheckoutInput }) =>
      adminProxyCheckout(accountId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.counts });
      queryClient.invalidateQueries({ queryKey: ["admin", "checkouts"] });
    },
  });
}

const PAGE_SIZE = 30;

export function useAdminCheckouts(filter: { from: string; to: string }) {
  return useInfiniteQuery({
    queryKey: adminKeys.checkouts(filter.from, filter.to),
    queryFn: async ({ pageParam }) => {
      const res = await getAdminCheckouts({
        from: filter.from,
        to: filter.to,
        offset: pageParam,
        limit: PAGE_SIZE,
      });
      return {
        items: res.items as unknown as RecentCheckout[],
        hasMore: res.hasMore,
        nextOffset: pageParam + PAGE_SIZE,
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextOffset : undefined),
  });
}

export function useUpdateAdminCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: MeetingUpdate }) =>
      updateAdminCheckout(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "checkouts"] });
    },
  });
}

export function useDeleteAdminCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAdminCheckout(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "checkouts"] });
    },
  });
}
