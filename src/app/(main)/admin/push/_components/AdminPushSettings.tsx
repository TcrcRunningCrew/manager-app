"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Switch } from "@/components/atoms/Switch";
import { usePush } from "@/lib/hooks/usePush";
import type { PushState } from "@/lib/push/browser";
import { Avatar, Panel } from "../../_components/parts";
import { sendTestPushAction } from "../actions";

const OFF_GUIDE = "켜면 크루원이 출석할 때 바로 알려 드려요. 마지막으로 켠 기기 한 대에서 받아요.";

const GUIDE: Record<PushState, string> = {
  loading: OFF_GUIDE, // 확인하는 동안 글이 바뀌며 화면이 밀리지 않게 한다.
  "needs-install": "홈 화면에 추가한 앱에서 켤 수 있어요. 공유 버튼을 누르고 ‘홈 화면에 추가’를 골라 주세요.",
  unsupported: "이 브라우저는 알림을 지원하지 않아요. Chrome이나 Safari에서 열어 주세요.",
  unconfigured: "알림 서버 설정이 아직 없어요. 개발 담당자에게 알려 주세요.",
  denied: "기기 설정에서 T.C.R.C 알림을 허용하면 켤 수 있어요.",
  off: OFF_GUIDE,
  on: "크루원이 출석하면 이 기기로 알려 드려요.",
};

interface Props {
  admins: { accountId: string; name: string; hasSub: boolean }[];
}

export function AdminPushSettings({ admins }: Props) {
  const router = useRouter();
  const { state, busy, error, enable, disable } = usePush();
  const [testing, startTest] = useTransition();
  const [testResult, setTestResult] = useState<string | null>(null);

  const toggle = async () => {
    setTestResult(null);
    await (state === "on" ? disable() : enable());
    router.refresh();
  };

  const test = () =>
    startTest(async () => {
      const { ok } = await sendTestPushAction();
      setTestResult(ok ? "보냈어요. 곧 알림이 와요." : "보내지 못했어요. 알림을 껐다가 다시 켜 주세요.");
    });

  return (
    <div className="grid items-start gap-3 lg:grid-cols-2 lg:gap-4">
      <Panel title="출석 알림">
        <div className="flex items-center justify-between gap-6">
          <p className="text-tcrc-body text-tcrc-text-secondary">{GUIDE[state]}</p>
          <Switch
            label="출석 알림"
            checked={state === "on"}
            disabled={busy || (state !== "on" && state !== "off")}
            onChange={toggle}
          />
        </div>
        {error && <p role="alert" className="mt-3 text-tcrc-body text-tcrc-status-error">{error}</p>}
        {state === "on" && (
          <div className="mt-4 border-t border-tcrc-border-subtle pt-4">
            <button
              type="button"
              onClick={test}
              disabled={testing}
              className="btn btn-block bg-tcrc-bg-muted text-tcrc-text-primary disabled:opacity-60"
            >
              {testing ? "보내고 있어요" : "나에게 시험 알림 보내기"}
            </button>
            {testResult && (
              <p role="status" className="mt-3 text-center text-tcrc-body text-tcrc-text-secondary">
                {testResult}
              </p>
            )}
          </div>
        )}
      </Panel>

      <Panel title="운영진 알림 상태">
        <ul className="divide-y divide-tcrc-border-subtle">
          {admins.map((a) => (
            <li key={a.accountId} className="flex items-center gap-3 py-2.5 text-tcrc-body">
              <Avatar name={a.name ?? ""} />
              <span className="min-w-0 flex-1 truncate font-semibold">{a.name}</span>
              <span className={a.hasSub ? "text-tcrc-status-success" : "text-tcrc-text-tertiary"}>
                {a.hasSub ? "받는 중" : "꺼짐"}
              </span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
