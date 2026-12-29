import { dayLabel, relativeDay, timeOf } from "../_lib/date";
import type { Care } from "../_lib/types";
import { Icon } from "./icon";

function groupByDay(records: Care[]) {
  const groups: Record<string, Care[]> = {};
  for (const record of records) {
    (groups[record.recorded_at.slice(0, 10)] ??= []).push(record);
  }
  return groups;
}

function CareRecordRow({ record }: { record: Care }) {
  return (
    <div className="record">
      <span className={`record-icon ${record.type === "milk" ? "milk" : "diaper"}`}>
        <Icon name={record.type === "milk" ? "milkSmall" : "diaperSmall"} />
      </span>
      <b className="grow">{record.type === "milk" ? "ミルク" : "おむつ交換"}</b>
      {record.type === "milk" && (
        <span className="quantity">
          {record.amount_milk} mL
        </span>
      )}
      <b>{timeOf(record.recorded_at)}</b>
    </div>
  );
}

export function CareRecordList({ records }: { records: Care[] }) {
  return (
    <div className="record-list">
      {Object.entries(groupByDay(records)).map(([day, dayRecords]) => (
        <div key={day}>
          <div className="day">
            {dayLabel(day)}
            {" "}
            <small>{relativeDay(day)}</small>
          </div>
          {dayRecords.map((record) => <CareRecordRow key={record.id} record={record} />)}
        </div>
      ))}
      {!records.length && <p className="empty">まだ記録がありません。最初のお世話を記録しましょう。</p>}
    </div>
  );
}
