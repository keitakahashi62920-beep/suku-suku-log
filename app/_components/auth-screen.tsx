import type { FormEvent } from "react";
import type { AuthMode, AuthValues } from "../_lib/types";
import { Banner } from "./banner";
import { AppHeader } from "./header";

type AuthScreenProps = {
  mode: AuthMode;
  values: AuthValues;
  error: string;
  busy: boolean;
  onChange: (changes: Partial<AuthValues>) => void;
  onModeChange: (mode: AuthMode) => void;
  onSubmit: (e: FormEvent) => void;
};

export function AuthScreen({ mode, values, error, busy, onChange, onModeChange, onSubmit }: AuthScreenProps) {
  const registering = mode === "register";
  const submitLabel = registering ? "会員登録する" : "ログイン";
  return (
    <main className="phone">
      <AppHeader />
      <section className="section form-start auth-section">
        <div className="hero milk">
          <small className="green">すくすくログ</small>
          <h1>{registering ? "新規登録" : "ログイン"}</h1>
          <p>{registering ? "毎日のお世話を、かんたんに記録しましょう。" : "いつもの記録を続けましょう。"}</p>
        </div>
        <form className="card login-card" onSubmit={onSubmit}>
          {registering && (
            <label>
              お名前
              <input
                className="input"
                value={values.name}
                onChange={(e) => onChange({ name: e.target.value })}
                required
                maxLength={100}
                autoComplete="name"
                placeholder="例：さくら"
              />
            </label>
          )}
          <label>
            メールアドレス
            <input
              className="input"
              type="email"
              value={values.email}
              onChange={(e) => onChange({ email: e.target.value })}
              required
              maxLength={254}
              autoComplete="username"
              placeholder="parent@example.com"
            />
          </label>
          <label>
            パスワード
            <input
              className="input"
              type="password"
              value={values.password}
              onChange={(e) => onChange({ password: e.target.value })}
              required
              minLength={registering ? 8 : undefined}
              maxLength={72}
              autoComplete={registering ? "new-password" : "current-password"}
            />
          </label>
          {registering && (
            <>
              <p className="hint">8文字以上・UTF-8で72バイト以下</p>
              <label>
                パスワード（確認）
                <input
                  className="input"
                  type="password"
                  value={values.confirmPassword}
                  onChange={(e) => onChange({ confirmPassword: e.target.value })}
                  required
                  autoComplete="new-password"
                  maxLength={72}
                />
              </label>
            </>
          )}
          {error && <Banner message={error} />}
          <button className="primary" disabled={busy}>{busy ? "確認中…" : submitLabel}</button>
        </form>
        <div className="auth-switch">
          <p>{registering ? "すでにアカウントをお持ちの方" : "はじめてご利用の方"}</p>
          <button
            className="secondary"
            disabled={busy}
            onClick={() => onModeChange(registering ? "login" : "register")}
          >
            {registering ? "ログインに戻る" : "新規登録"}
          </button>
        </div>
      </section>
    </main>
  );
}
