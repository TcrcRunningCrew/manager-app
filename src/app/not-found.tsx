import Link from "next/link";

export default function NotFound() {
  return (
    <main className="main-content flex flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-tcrc-title2">찾는 화면이 없어요</h1>
      <p className="text-tcrc-body text-tcrc-text-secondary">주소가 바뀌었거나 사라진 화면이에요.</p>
      <Link href="/" className="btn btn-primary mt-3">
        홈으로 가기
      </Link>
    </main>
  );
}
