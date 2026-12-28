import { waitUntil } from "@vercel/functions";

/**
 * 응답을 막지 않아도 되는 일(알림 등)을 응답 뒤에 이어서 처리한다.
 * Vercel 은 응답을 보내면 함수를 멈출 수 있어, 그냥 던져 두면 알림이 가끔 사라진다.
 * Vercel 밖(로컬)에서는 waitUntil 이 아무 일도 하지 않고 작업만 그대로 진행된다.
 */
export function runInBackground(label: string, task: () => Promise<unknown>): void {
  waitUntil(
    (async () => {
      try {
        await task();
      } catch (e) {
        console.error(`[${label}] failed:`, e);
      }
    })(),
  );
}
