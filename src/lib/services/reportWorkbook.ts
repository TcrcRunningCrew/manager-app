import writeXlsxFile, { type Cell, type Row, type Sheet, type FileContent } from "write-excel-file/node";
import type { ReportData } from "@/lib/domain/admin/report";
import { activityLabel, locationLabel } from "@/lib/domain/meeting/constants";
import { weekdayKo } from "@/lib/time";

type Column = { title: string; width: number; numeric?: boolean };

const head = (columns: Column[]): Row =>
  columns.map((c): Cell => ({
    value: c.title,
    type: String,
    fontWeight: "bold",
    backgroundColor: "#E9EDF2",
    align: c.numeric ? "right" : "left",
  }));

// 이름에 "=" 같은 글자가 있어도 수식이 되지 않도록 항상 문자열 타입으로 적는다.
const cell = (value: string | number | null): Cell => {
  if (value === null || value === "") return null;
  return typeof value === "number" ? { value, type: Number } : { value, type: String };
};

function sheet(
  name: string,
  columns: Column[],
  body: (string | number | null)[][],
  footerRows = 0,
): Sheet<FileContent> {
  return {
    sheet: name,
    data: [head(columns), ...body.map((r) => r.map(cell))],
    columns: columns.map((c) => ({ width: c.width })),
    stickyRowsCount: 1,
    // 합계 줄은 정렬할 때 섞이지 않게 필터에서 뺀다.
    autoFilter: {
      from: { row: 1, column: 1 },
      to: { row: 1 + body.length - footerRows, column: columns.length },
    },
  };
}

/** 기간 리포트를 시트 4장짜리 엑셀로 만든다. 이메일은 넣지 않는다. */
export async function buildReportWorkbook(report: ReportData): Promise<Buffer> {
  const { totals, months, members, meetups, rows, range } = report;
  const names = new Map(members.map((m) => [m.accountId, m]));

  const sheets = [
    sheet(
      "월별 요약",
      [
        { title: "월", width: 26 },
        { title: "출석", width: 10, numeric: true },
        { title: "참여 크루원", width: 14, numeric: true },
        { title: "모임", width: 10, numeric: true },
      ],
      [
        ...months.map((m) => [m.month, m.checkins, m.participants, m.meetups]),
        [`전체 (${range.from} ~ ${range.to})`, totals.checkins, totals.participants, totals.meetups],
      ],
      1,
    ),
    sheet(
      "크루원별",
      [
        { title: "이름", width: 12 },
        { title: "년생", width: 8 },
        { title: "참여", width: 8, numeric: true },
        { title: "개설", width: 8, numeric: true },
        { title: "마지막 참여일", width: 14 },
        ...months.map((m) => ({ title: m.month, width: 10, numeric: true })),
      ],
      members.map((m) => [
        m.name,
        m.birthYear,
        m.count,
        m.founded,
        m.lastDate,
        ...months.map((month) => m.byMonth[month.month] ?? 0),
      ]),
    ),
    sheet(
      "모임별",
      [
        { title: "날짜", width: 12 },
        { title: "요일", width: 7 },
        { title: "시간", width: 8 },
        { title: "운동", width: 9 },
        { title: "장소", width: 22 },
        { title: "참여 인원", width: 11, numeric: true },
        { title: "개설자", width: 12 },
      ],
      meetups.map((m) => [
        m.date,
        weekdayKo(m.date),
        m.time,
        activityLabel(m.activity),
        locationLabel(m.location),
        m.headcount,
        m.host,
      ]),
    ),
    sheet(
      "출석 기록",
      [
        { title: "날짜", width: 12 },
        { title: "요일", width: 7 },
        { title: "시간", width: 8 },
        { title: "이름", width: 12 },
        { title: "년생", width: 8 },
        { title: "운동", width: 9 },
        { title: "장소", width: 22 },
        { title: "개설자", width: 9 },
      ],
      rows.map((r) => [
        r.date,
        weekdayKo(r.date),
        r.time,
        names.get(r.accountId)?.name ?? r.name,
        names.get(r.accountId)?.birthYear ?? r.birthYear,
        activityLabel(r.activity),
        locationLabel(r.location),
        r.founder ? "O" : null,
      ]),
    ),
  ];

  return writeXlsxFile(sheets).toBuffer();
}
