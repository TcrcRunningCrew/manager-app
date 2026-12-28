import { getAttendanceBetween, getMembers } from "@/lib/domain/admin/attendance";
import { buildDashboard, resolvePeriod, type DashboardData } from "@/lib/domain/admin/dashboard";
import { buildReport, type ReportData, type ReportRange } from "@/lib/domain/admin/report";
import { parseYM, todayInKST } from "@/lib/time";

// 호출자가 운영진인지 확인한 뒤에만 부른다 (requireAdminPage / requireAdminAction).

export async function loadDashboard(month?: string | null): Promise<DashboardData> {
  const period = resolvePeriod(parseYM(month), todayInKST());
  const [rows, members] = await Promise.all([
    getAttendanceBetween(period.fetchStart, period.fetchEnd),
    getMembers(),
  ]);
  return buildDashboard(period, rows, members);
}

export async function loadReport(range: ReportRange): Promise<ReportData> {
  const [rows, members] = await Promise.all([getAttendanceBetween(range.from, range.to), getMembers()]);
  return buildReport(range, rows, members);
}
