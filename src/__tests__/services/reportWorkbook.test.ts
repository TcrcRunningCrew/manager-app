// @vitest-environment node
import { describe, it, expect } from "vitest";
import { buildReport } from "@/lib/domain/admin/report";
import { buildReportWorkbook } from "@/lib/services/reportWorkbook";

const range = { from: "2026-01-01", to: "2026-02-28" };
// xlsx 는 zip 이라 항상 "PK" 로 시작한다.
const isZip = (file: Buffer) => file.subarray(0, 2).toString() === "PK";

describe("buildReportWorkbook", () => {
  it("출석이 있으면 파일을 만든다", async () => {
    const report = buildReport(
      range,
      [{ id: "1", accountId: "a", name: "=1+1", birthYear: "90", date: "2026-01-03", time: "07:00", activity: "1", location: "1", founder: true }],
      [{ accountId: "a", name: "=1+1", birthYear: "90", active: true, joinedOn: "2025-01-01" }],
    );
    expect(isZip(await buildReportWorkbook(report))).toBe(true);
  });

  it("출석이 하나도 없어도 실패하지 않는다", async () => {
    expect(isZip(await buildReportWorkbook(buildReport(range, [], [])))).toBe(true);
  });
});
