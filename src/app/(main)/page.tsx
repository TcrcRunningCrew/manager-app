import { getSession } from "@/lib/auth/viewer";
import { getUserMonthlyCounts } from "@/lib/domain/meeting/queries";
import { currentYearMonthKST, formatYM, monthRangeFromYM } from "@/lib/time";
import HomeClient from "./_components/HomeClient";

export default async function Page() {
  const session = await getSession();
  let monthlyParticipation = 0;
  let monthlyFounder = 0;
  if (session?.user?.id) {
    const { startDay, endDay } = monthRangeFromYM(formatYM(currentYearMonthKST()));
    const counts = await getUserMonthlyCounts({ accountId: session.user.id, startDay, endDay });
    monthlyParticipation = counts.participation;
    monthlyFounder = counts.founder;
  }
  return (
    <HomeClient
      monthlyParticipation={monthlyParticipation}
      monthlyFounder={monthlyFounder}
    />
  );
}
