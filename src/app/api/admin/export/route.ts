import { NextRequest, NextResponse } from "next/server";
import { getViewer } from "@/lib/auth/viewer";
import { resolveReportRange } from "@/lib/domain/admin/report";
import { loadReport } from "@/lib/services/dashboard";
import { buildReportWorkbook } from "@/lib/services/reportWorkbook";
import { todayInKST } from "@/lib/time";

export const dynamic = "force-dynamic";

const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** 기간 안의 출석을 엑셀로 내려받는다. 파일 응답은 Server Action 으로 줄 수 없어 라우트로 둔다. */
export async function GET(request: NextRequest) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ message: "로그인해 주세요." }, { status: 401 });
  if (!viewer.isAdmin) return NextResponse.json({ message: "운영진만 받을 수 있어요." }, { status: 403 });

  const { searchParams } = request.nextUrl;
  const result = resolveReportRange(searchParams.get("from"), searchParams.get("to"), todayInKST());
  if (!result.ok) return NextResponse.json({ message: result.message }, { status: 400 });

  try {
    const { from, to } = result.range;
    const file = await buildReportWorkbook(await loadReport(result.range));
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": XLSX_TYPE,
        "Content-Disposition": `attachment; filename="TCRC_${from}_${to}.xlsx"; filename*=UTF-8''${encodeURIComponent(`TCRC_출석_${from}_${to}.xlsx`)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    console.error("[admin/export] failed", e);
    return NextResponse.json({ message: "파일을 만들지 못했어요." }, { status: 500 });
  }
}
