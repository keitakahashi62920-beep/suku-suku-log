import { dayLabel, relativeDay, timeOf } from "../_lib/date";
import type { Care, CareKind } from "../_lib/types";
import { Icon } from "./icon";

function summaryOf(record: Care) {
  const day = relativeDay(record.recorded_at) || dayLabel(record.recorded_at);
  return record.type === "milk" ? `${day} · ${record.amount_milk} mL` : day;
}

type LatestCareCardProps = { kind: CareKind; record: Care | null };

export function LatestCareCard({ kind, record }: LatestCareCardProps) {
  return (
    <div className={`latest ${kind === "milk" ? "milk" : "diaper"}`}>
      <div className="kind">
        <Icon name={kind === "milk" ? "milk" : "diaper"} />
        {kind === "milk" ? "ミルク" : "おむつ交換"}
      </div>
      <strong>{record ? timeOf(record.recorded_at) : "—"}</strong>
      <small>{record ? summaryOf(record) : "まだ記録がありません"}</small>
    </div>
  );
}
