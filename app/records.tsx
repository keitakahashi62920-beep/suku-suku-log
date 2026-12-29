"use client";

import { AuthScreen } from "./_components/auth-screen";
import { Banner } from "./_components/banner";
import { CareFormScreen } from "./_components/care-form-screen";
import { FirstChildScreen } from "./_components/first-child-screen";
import { GrowthScreen } from "./_components/growth-screen";
import { AppHeader } from "./_components/header";
import { HistoryScreen } from "./_components/history-screen";
import { useRecords } from "./_lib/use-records";

/** 状態に応じて表示する画面を切り替える。 */
export default function Records() {
  const records = useRecords();
  const { data, status, screen, error, notice, busy } = records;

  if (status === "loading") {
    return (
      <main className="phone">
        <AppHeader />
        <div className="section">読み込み中...</div>
      </main>
    );
  }

  if (status === "unavailable") {
    return (
      <main className="phone">
        <AppHeader />
        <div className="section">
          <Banner message={error} />
          <button className="primary" onClick={() => window.location.reload()}>再読み込み</button>
        </div>
      </main>
    );
  }

  if (status === "login") {
    return (
      <AuthScreen
        mode={records.authMode}
        values={records.auth}
        error={error}
        busy={busy}
        onChange={records.updateAuth}
        onModeChange={records.changeAuthMode}
        onSubmit={records.authMode === "register" ? records.register : records.login}
      />
    );
  }

  if (!data) {
    return null;
  }

  const kid = data.kids.find((k) => k.id === data.selected);
  if (!kid) {
    return (
      <FirstChildScreen
        values={records.child}
        error={error}
        busy={busy}
        onChange={records.updateChild}
        onSubmit={records.addFirstChild}
        onLogout={records.logout}
      />
    );
  }

  if (screen === "history") {
    return (
      <HistoryScreen
        data={data}
        kid={kid}
        error={error}
        notice={notice}
        busy={busy}
        onKidChange={records.changeKid}
        onOpenForm={records.openForm}
        onLogout={records.logout}
      />
    );
  }

  if (screen === "growth") {
    return (
      <GrowthScreen
        kid={kid}
        growth={data.growth}
        values={records.record}
        error={error}
        notice={notice}
        busy={busy}
        onChange={records.updateRecord}
        onSubmit={records.save}
        onBack={records.backToHistory}
      />
    );
  }

  return (
    <CareFormScreen
      kind={screen}
      kid={kid}
      values={records.record}
      error={error}
      milkError={records.milkError}
      busy={busy}
      onDatetimeChange={(datetime) => records.updateRecord({ datetime })}
      onAmountChange={records.changeMilkAmount}
      onSubmit={records.save}
      onBack={records.backToHistory}
    />
  );
}
