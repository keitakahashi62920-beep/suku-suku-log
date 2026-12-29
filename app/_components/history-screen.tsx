import type { Kid, Kind, RecordsData } from "../_lib/types";
import { Banner } from "./banner";
import { CareRecordList } from "./care-record-list";
import { AppHeader } from "./header";
import { Icon } from "./icon";
import { LatestCareCard } from "./latest-care-card";
import { TimezoneChip } from "./timezone-chip";

type HistoryScreenProps = {
  data: RecordsData;
  kid: Kid;
  error: string;
  notice: string;
  busy: boolean;
  onKidChange: (id: number) => void;
  onOpenForm: (kind: Kind) => void;
  onLogout: () => void;
};

export function HistoryScreen({
  data,
  kid,
  error,
  notice,
  busy,
  onKidChange,
  onOpenForm,
  onLogout,
}: HistoryScreenProps) {
  return (
    <main className="phone">
      <AppHeader busy={busy} onLogout={onLogout} />
      <section className="section history-head">
        <div className="between">
          <h1>お世話の履歴</h1>
          <TimezoneChip />
        </div>
        <label className="child-select">
          <span>表示する子ども</span>
          <select
            aria-label="表示する子ども"
            disabled={busy}
            value={kid.id}
            onChange={(e) => onKidChange(Number(e.target.value))}
          >
            {data.kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
          </select>
          <small>切り替え</small>
        </label>
      </section>
      <section className="section latest-section">
        <h3>前回のお世話</h3>
        <div className="two">
          <LatestCareCard kind="milk" record={data.lastMilk} />
          <LatestCareCard kind="omutsu" record={data.lastDiaper} />
        </div>
        <div className="two quick">
          <button className="primary" onClick={() => onOpenForm("milk")} disabled={busy}>
            <Icon name="plus" />
            ミルクを記録
          </button>
          <button className="secondary" onClick={() => onOpenForm("omutsu")} disabled={busy}>
            <Icon name="plusGreen" />
            おむつ交換
          </button>
        </div>
        <div className="two nav-grid">
          <button className="nav" disabled>
            家族共有
            {" "}
            <span>›</span>
          </button>
          <button className="nav" disabled>
            ミルク量の目安
            {" "}
            <span>›</span>
          </button>
          <button className="nav" disabled>
            子どもの管理
            {" "}
            <span>›</span>
          </button>
          <button className="nav" onClick={() => onOpenForm("growth")} disabled={busy}>
            成長記録
            {" "}
            <span>›</span>
          </button>
        </div>
      </section>
      <section className="section history-list">
        <div className="between">
          <h2>記録一覧</h2>
          <small>最新100件まで</small>
        </div>
        {error && <Banner message={error} />}
        <CareRecordList records={data.care} />
        {notice && <Banner message={notice} success />}
      </section>
    </main>
  );
}
