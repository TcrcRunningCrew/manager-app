import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { RankingList } from "@/components/organisms/RankingList";
import { currentYearMonthKST, formatYM } from "@/lib/time";

vi.mock("next-auth/react", () => ({
  useSession: vi.fn(),
}));

vi.mock("lucide-react", () => ({
  ChevronLeft: () => <svg data-testid="chevron-left" />,
  ChevronRight: () => <svg data-testid="chevron-right" />,
}));

import { useSession } from "next-auth/react";
const mockUseSession = vi.mocked(useSession);

const mockUsers = [
  { name: "Alice", birthYear: 1990, score: 3 },
  { name: "Bob", birthYear: 1985, score: 1.5 },
];

beforeEach(() => {
  mockUseSession.mockReturnValue({
    data: null,
    status: "unauthenticated",
    update: vi.fn(),
  });
});

describe("RankingList", () => {
  it("fetchRanking 결과를 테이블에 렌더링한다", async () => {
    const fetchRanking = vi.fn().mockResolvedValue(mockUsers);
    render(<RankingList scoreLabel="점수" fetchRanking={fetchRanking} />);

    await waitFor(() => {
      const rows = screen.getAllByRole("listitem");
      expect(rows[0]).toHaveTextContent("Alice '1990");
      expect(rows[1]).toHaveTextContent("Bob '1985");
    });
  });

  it("scoreLabel을 테이블 헤더에 표시한다", () => {
    const fetchRanking = vi.fn().mockResolvedValue([]);
    render(<RankingList scoreLabel="참여횟수" fetchRanking={fetchRanking} />);
    expect(screen.getByText("참여횟수")).toBeInTheDocument();
  });

  it("데이터가 없으면 테이블 행이 없다", async () => {
    const fetchRanking = vi.fn().mockResolvedValue([]);
    render(<RankingList scoreLabel="점수" fetchRanking={fetchRanking} />);

    expect(await screen.findByText("이 달에는 아직 출석 기록이 없어요")).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("인증된 사용자의 랭킹을 표시한다", async () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "Alice", email: "", id: "1", birthYear: 0 }, expires: "" },
      status: "authenticated",
      update: vi.fn(),
    });

    const fetchRanking = vi.fn().mockResolvedValue(mockUsers);
    render(<RankingList scoreLabel="점수" fetchRanking={fetchRanking} />);

    await waitFor(() => {
      expect(screen.getByText("1위 / 2명")).toBeInTheDocument();
    });
  });

  it("목록에 없는 사용자는 '랭킹없음'을 표시한다", async () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "Unknown", email: "", id: "1", birthYear: 0 }, expires: "" },
      status: "authenticated",
      update: vi.fn(),
    });

    const fetchRanking = vi.fn().mockResolvedValue(mockUsers);
    render(<RankingList scoreLabel="점수" fetchRanking={fetchRanking} />);

    await waitFor(() => {
      expect(screen.getByText("랭킹없음")).toBeInTheDocument();
    });
  });

  it("순위 번호가 1부터 순서대로 표시된다", async () => {
    const fetchRanking = vi.fn().mockResolvedValue(mockUsers);
    render(<RankingList scoreLabel="점수" fetchRanking={fetchRanking} />);

    await waitFor(() => {
      const rows = screen.getAllByRole("listitem");
      expect(rows[0].textContent).toMatch(/^1/);
      expect(rows[1].textContent).toMatch(/^2/);
    });
  });

  it("현재 월로 fetchRanking을 호출한다", async () => {
    const fetchRanking = vi.fn().mockResolvedValue([]);
    render(<RankingList scoreLabel="점수" fetchRanking={fetchRanking} />);

    await waitFor(() => {
      expect(fetchRanking).toHaveBeenCalledOnce();
      const calledWith = fetchRanking.mock.calls[0][0] as string;
      expect(calledWith).toMatch(/^\d{4}-\d{2}$/);
    });
  });

  it("다른 달을 보다가 처음 달로 돌아오면 처음 달 랭킹을 보여준다", async () => {
    const fetchRanking = vi.fn().mockResolvedValue([{ name: "Zoe", birthYear: 95, score: 9 }]);
    render(
      <RankingList
        scoreLabel="점수"
        fetchRanking={fetchRanking}
        initialUsers={mockUsers}
        initialMonth={formatYM(currentYearMonthKST())}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "이전 달" }));
    await screen.findByText(/Zoe/);
    fireEvent.click(screen.getByRole("button", { name: "다음 달" }));
    await screen.findByText(/Alice/);
    expect(screen.queryByText(/Zoe/)).not.toBeInTheDocument();
  });

  it("불러오지 못하면 다시 부를 수 있다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchRanking = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValue(mockUsers);
    render(<RankingList scoreLabel="점수" fetchRanking={fetchRanking} />);
    fireEvent.click(await screen.findByRole("button", { name: "다시 불러오기" }));
    expect(await screen.findByText(/Alice/)).toBeInTheDocument();
  });
});
