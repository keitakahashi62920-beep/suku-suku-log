import type { FormEvent } from "react";
import { timeOf } from "../_lib/date";
import type { CareKind, Kid, RecordValues } from "../_lib/types";
import { Banner } from "./banner";
import { BackHeader } from "./header";
import { Icon } from "./icon";
import { TimezoneChip } from "./timezone-chip";

type CareFormScreenProps = {
  kind: CareKind;
  kid: Kid;
  values: RecordValues;
  error: string;
  milkError: boolean;
  busy: boolean;
  onDatetimeChange: (datetime: string) => void;
  onAmountChange: (amount: string) => void;
  onSubmit: (e: FormEvent) => void;
  onBack: () => void;
};

/** ミルクとおむつ交換の記録フォーム。 */
export function CareFormScreen({
  kind,
  kid,
  values,
  error,
  milkError,
  busy,
  onDatetimeChange,
  onAmountChange,
  onSubmit,
  onBack,
}: CareFormScreenProps) {
  const isMilk = kind === "milk";
  const date = values.datetime.slice(0, 10);
  const time = timeOf(values.datetime);
  return (
    <main className="phone">
      <BackHeader busy={busy} onBack={onBack} />
      <section className="section form-start">
        <div className={`hero ${isMilk ? "milk" : "diaper"}`}>
          <div className="hero-line">
            <span className="hero-icon">
              <Icon name={isMilk ? "milkLarge" : "diaperLarge"} />
            </span>
            <h2>{isMilk ? "ミルクを記録" : "おむつ交換を記録"}</h2>
          </div>
          <p>{isMilk ? "飲んだ時刻とミルクの量を入力します。" : "交換した時刻を入力します。"}</p>
        </div>
        <div className="child-target">
          <b>記録する子ども</b>
          <strong>{kid.name}</strong>
        </div>
        <form onSubmit={onSubmit} noValidate>
          <div className="card entry-card">
            <div className="between">
              <h3>記録日時</h3>
              <TimezoneChip />
            </div>
            <div className="date-row">
              <label>
                日付
                <div className="input field-date">
                  <Icon name="calendar" />
                  <input
                    type="date"
                    aria-label="日付"
                    value={date}
                    onChange={(e) => onDatetimeChange(`${e.target.value}T${time}`)}
                  />
                </div>
              </label>
              <label>
                時刻
                <div className="input field-date">
                  <Icon name="time" />
                  <input
                    type="time"
                    aria-label="時刻"
                    value={time}
                    onChange={(e) => onDatetimeChange(`${date}T${e.target.value}`)}
                  />
                </div>
              </label>
            </div>
            <p className="hint">記録日時の初期値は現在の時刻です。</p>
            {isMilk && (
              <>
                <hr />
                <label>
                  ミルクの量
                  <div className={`input with-unit${milkError ? " invalid" : ""}`}>
                    <input
                      aria-label="ミルクの量"
                      aria-invalid={milkError}
                      inputMode="numeric"
                      value={values.amount}
                      placeholder="例：120"
                      onChange={(e) => onAmountChange(e.target.value)}
                    />
                    <b>mL</b>
                  </div>
                </label>
                {milkError
                  ? (
                      <p role="alert" className="invalid-text">
                        <Icon name="alert" />
                        1〜9999 mLの整数を入力してください。
                      </p>
                    )
                  : <p className="hint">1〜9999 mLの整数で入力</p>}
              </>
            )}
          </div>
          {error && <Banner message={error} />}
          <div className="footer-actions">
            <button className="primary" disabled={busy}>{busy ? "保存中…" : "記録を保存"}</button>
            <button
              type="button"
              className="secondary"
              disabled={busy}
              onClick={onBack}
            >
              保存せずに戻る
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
