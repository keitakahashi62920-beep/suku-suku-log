import { Icon } from "./icon";

type AppHeaderProps = { busy?: boolean; onLogout?: () => void };

/** onLogout を渡したときだけログアウトボタンを表示する。 */
export function AppHeader({ busy, onLogout }: AppHeaderProps) {
  return (
    <header>
      <div className="brand">
        <span className="brand-icon">
          <Icon name="sprout" />
        </span>
        すくすくログ
      </div>
      {onLogout && (
        <button className="link logout" disabled={busy} onClick={onLogout}>
          <Icon name="exit" />
          ログアウト
        </button>
      )}
    </header>
  );
}

type BackHeaderProps = { busy: boolean; onBack: () => void };

export function BackHeader({ busy, onBack }: BackHeaderProps) {
  return (
    <header>
      <button className="link back" onClick={onBack} disabled={busy}>
        <Icon name="back" />
        履歴に戻る
      </button>
      <b className="brand-small">すくすくログ</b>
    </header>
  );
}
