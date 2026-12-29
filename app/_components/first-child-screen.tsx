import type { FormEvent } from "react";
import { nowJst } from "../_lib/date";
import type { ChildValues } from "../_lib/types";
import { Banner } from "./banner";
import { AppHeader } from "./header";

type FirstChildScreenProps = {
  values: ChildValues;
  error: string;
  busy: boolean;
  onChange: (changes: Partial<ChildValues>) => void;
  onSubmit: (e: FormEvent) => void;
  onLogout: () => void;
};

export function FirstChildScreen({ values, error, busy, onChange, onSubmit, onLogout }: FirstChildScreenProps) {
  return (
    <main className="phone">
      <AppHeader busy={busy} onLogout={onLogout} />
      <section className="section form-start auth-section">
        <div className="hero milk">
          <small className="green">はじめての設定</small>
          <h1>子どもの登録</h1>
          <p>記録する子どもの名前と生年月日を設定しましょう。</p>
        </div>
        <form className="card login-card" onSubmit={onSubmit}>
          <label>
            子どもの名前（ニックネーム可）
            <input
              className="input"
              required
              maxLength={100}
              value={values.name}
              onChange={(e) => onChange({ name: e.target.value })}
              placeholder="例：ひなた"
            />
          </label>
          <label>
            生年月日
            <input
              className="input"
              type="date"
              required
              min="1900-01-01"
              max={nowJst().slice(0, 10)}
              value={values.birthdate}
              onChange={(e) => onChange({ birthdate: e.target.value })}
            />
          </label>
          {error && <Banner message={error} />}
          <button className="primary" disabled={busy}>{busy ? "登録中…" : "登録して記録をはじめる"}</button>
        </form>
        <p className="hint">ログイン中のアカウントに紐づけて保存します。</p>
      </section>
    </main>
  );
}
