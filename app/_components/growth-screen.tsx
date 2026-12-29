import type { FormEvent } from "react";
import { dayLabel, timeOf } from "../_lib/date";
import type { Growth, Kid, RecordValues } from "../_lib/types";
import { Banner } from "./banner";
import { BackHeader } from "./header";
import { TimezoneChip } from "./timezone-chip";

/** 小数第2位が0のときは省略する（例: 6.20 → 6.2）。 */
function formatMeasurement(value: string) {
  return Number(value).toFixed(2).replace(/0$/, "");
}

type GrowthScreenProps = {
  kid: Kid;
  growth: Growth[];
  values: RecordValues;
  error: string;
  notice: string;
  busy: boolean;
  onChange: (changes: Partial<RecordValues>) => void;
  onSubmit: (e: FormEvent) => void;
  onBack: () => void;
};

export function GrowthScreen({
  kid,
  growth,
  values,
  error,
  notice,
  busy,
  onChange,
  onSubmit,
  onBack,
}: GrowthScreenProps) {
  return (
    <main className="phone">
      <BackHeader busy={busy} onBack={onBack} />
      <section className="section growth-head">
        <small className="green">アカウントの記録</small>
        <h1>成長記録</h1>
        <p>
          {kid.name} の体重と身長を確認できます。
        </p>
      </section>
      <section className="section growth-form">
        <form className="card" onSubmit={onSubmit} noValidate>
          <h2>体重・身長を記録</h2>
          <label>
            記録日時（日本時間）
            <input
              className="input"
              type="datetime-local"
              value={values.datetime}
              onChange={(e) => onChange({ datetime: e.target.value })}
            />
          </label>
          <div className="two">
            <label>
              体重
              <div className="input with-unit">
                <input
                  aria-label="体重（kg）"
                  value={values.weight}
                  onChange={(e) => onChange({ weight: e.target.value })}
                  inputMode="decimal"
                  placeholder="例：6.2"
                />
                <b>kg</b>
              </div>
            </label>
            <label>
              身長
              <div className="input with-unit">
                <input
                  aria-label="身長（cm）"
                  inputMode="decimal"
                  value={values.height}
                  onChange={(e) => onChange({ height: e.target.value })}
                  placeholder="例：64.5"
                />
                <b>cm</b>
              </div>
            </label>
          </div>
          {error && <Banner message={error} />}
          <button className="primary" disabled={busy}>{busy ? "保存中…" : "成長記録を保存"}</button>
        </form>
        {notice && <Banner message={notice} success />}
      </section>
      <section className="section growth-history">
        <div className="card">
          <div className="between">
            <h2>これまでの記録</h2>
            <TimezoneChip />
          </div>
          {growth.map((r) => (
            <div key={r.id} className="growth-row">
              <strong>
                {dayLabel(r.recorded_at)} {timeOf(r.recorded_at)}
              </strong>
              <b>
                {formatMeasurement(r.weight)} kg
              </b>
              <b>
                {formatMeasurement(r.height)} cm
              </b>
            </div>
          ))}
          {!growth.length && <p className="hint">まだ成長記録がありません。</p>}
        </div>
      </section>
    </main>
  );
}
