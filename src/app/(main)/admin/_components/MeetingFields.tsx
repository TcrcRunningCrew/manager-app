"use client";

import { useId } from "react";
import { ACTIVITY_OPTIONS, FOUNDER_OPTIONS, LOCATION_OPTIONS } from "@/lib/domain/meeting/constants";

export type MeetingDraft = {
  date: string;
  time: string;
  activation: string;
  location: string;
  founder: boolean;
};

/** 출석 기록 수정과 대신 출석이 함께 쓰는 입력칸 */
export function MeetingFields({
  value,
  onChange,
}: {
  value: MeetingDraft;
  onChange: (patch: Partial<MeetingDraft>) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="min-w-0">
          <label className="field-label" htmlFor={`${id}-date`}>참여일</label>
          <input id={`${id}-date`} className="field-input" type="date" value={value.date} onChange={(e) => onChange({ date: e.target.value })} />
        </div>
        <div className="min-w-0">
          <label className="field-label" htmlFor={`${id}-time`}>모임 개설 시간</label>
          <input id={`${id}-time`} className="field-input" type="time" step={60} value={value.time} onChange={(e) => onChange({ time: e.target.value })} />
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor={`${id}-activity`}>운동 종류</label>
        <select id={`${id}-activity`} className="field-select" value={value.activation} onChange={(e) => onChange({ activation: e.target.value })}>
          {ACTIVITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div>
        <label className="field-label" htmlFor={`${id}-location`}>장소</label>
        <select id={`${id}-location`} className="field-select" value={value.location} onChange={(e) => onChange({ location: e.target.value })}>
          {LOCATION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div>
        <label className="field-label" htmlFor={`${id}-founder`}>개설자 여부</label>
        <select id={`${id}-founder`} className="field-select" value={String(value.founder)} onChange={(e) => onChange({ founder: e.target.value === "true" })}>
          {FOUNDER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
    </div>
  );
}
