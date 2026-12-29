import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, errorMessage, hasStatus } from "./api";
import { nowJst } from "./date";
import type { AuthMode, AuthValues, ChildValues, Kind, RecordsData, RecordValues, Screen } from "./types";
import { isValidMeasurement, isValidMilkAmount, isValidPassword } from "./validation";

type Status = "loading" | "login" | "ready" | "unavailable";

const emptyAuth: AuthValues = { name: "", email: "", password: "", confirmPassword: "" };
const emptyChild: ChildValues = { name: "", birthdate: "" };
const emptyRecord: RecordValues = { datetime: "", amount: "", weight: "", height: "" };

const savedMessages: Record<Kind, string> = {
  milk: "ミルクの記録を保存しました",
  omutsu: "おむつ交換を保存しました",
  growth: "成長記録を保存しました",
};

/** 記録アプリ全体の状態と操作をまとめるフック。 */
export function useRecords() {
  const [data, setData] = useState<RecordsData | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [screen, setScreen] = useState<Screen>("history");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [auth, setAuth] = useState(emptyAuth);
  const [child, setChild] = useState(emptyChild);
  const [record, setRecord] = useState(emptyRecord);
  const [error, setError] = useState("");
  const [milkError, setMilkError] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  function updateAuth(changes: Partial<AuthValues>) {
    setAuth((current) => ({ ...current, ...changes }));
  }

  function updateChild(changes: Partial<ChildValues>) {
    setChild((current) => ({ ...current, ...changes }));
  }

  function updateRecord(changes: Partial<RecordValues>) {
    setRecord((current) => ({ ...current, ...changes }));
  }

  function handleError(error: unknown) {
    setError(errorMessage(error));
    if (hasStatus(error, 401)) {
      setData(null);
      setStatus("login");
      setAuthMode("login");
    }
  }

  /** 二重送信を防ぎながら処理を実行し、失敗時はエラーを表示する。 */
  async function runExclusive(task: () => Promise<void>) {
    if (lock.current) {
      return;
    }
    lock.current = true;
    setBusy(true);
    try {
      await task();
    } catch (error) {
      handleError(error);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function refresh(id?: number) {
    const query = id ? `?kidId=${id}` : "";
    setData(await api<RecordsData>(`/api/records${query}`));
    setStatus("ready");
  }

  useEffect(() => {
    let active = true;
    api<RecordsData>("/api/records")
      .then((initialData) => {
        if (active) {
          setData(initialData);
          setStatus("ready");
        }
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        if (hasStatus(error, 401)) {
          setStatus("login");
        } else {
          setStatus("unavailable");
          setError(errorMessage(error));
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function login(e: FormEvent) {
    e.preventDefault();
    await runExclusive(async () => {
      setError("");
      await api("/api/session", { email: auth.email, password: auth.password });
      updateAuth({ password: "" });
      await refresh();
    });
  }

  function changeAuthMode(mode: AuthMode) {
    setAuthMode(mode);
    updateAuth({ password: "", confirmPassword: "" });
    setError("");
  }

  async function register(e: FormEvent) {
    e.preventDefault();
    if (lock.current) {
      return;
    }
    setError("");
    if (auth.password !== auth.confirmPassword) {
      setError("パスワードが一致していません。");
      return;
    }
    if (!isValidPassword(auth.password)) {
      setError("パスワードは8文字以上・UTF-8で72バイト以下にしてください。");
      return;
    }
    await runExclusive(async () => {
      await api("/api/register", auth);
      updateAuth({ password: "", confirmPassword: "" });
      setAuthMode("login");
      await refresh();
    });
  }

  async function addFirstChild(e: FormEvent) {
    e.preventDefault();
    await runExclusive(async () => {
      setError("");
      try {
        const result = await api<{ kidId: number }>("/api/kids", child);
        setChild(emptyChild);
        setScreen("history");
        await refresh(result.kidId);
        setNotice("子どもを登録しました。最初のお世話を記録しましょう。");
      } catch (error) {
        if (!hasStatus(error, 409)) {
          throw error;
        }
        // 既に登録済みの場合は、最新の状態を読み込んで履歴を表示する。
        await refresh();
      }
    });
  }

  async function logout() {
    await runExclusive(async () => {
      await api("/api/session", { action: "logout" });
      setData(null);
      setStatus("login");
      setAuthMode("login");
      setChild(emptyChild);
      setScreen("history");
      setNotice("");
      setError("");
    });
  }

  function changeMilkAmount(amount: string) {
    updateRecord({ amount });
    setMilkError(false);
    setError("");
  }

  function clearMessages() {
    setError("");
    setMilkError(false);
    setNotice("");
  }

  function openForm(kind: Kind) {
    setRecord({ ...emptyRecord, datetime: nowJst() });
    clearMessages();
    setScreen(kind);
  }

  function backToHistory() {
    setScreen("history");
    clearMessages();
  }

  async function changeKid(id: number) {
    await runExclusive(async () => {
      setError("");
      setNotice("");
      await refresh(id);
    });
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (screen === "history" || !data?.selected || lock.current) {
      return;
    }
    const kidId = data.selected;
    const kind = screen;

    clearMessages();
    if (kind === "milk" && !isValidMilkAmount(record.amount)) {
      setMilkError(true);
      setError("保存できませんでした。入力内容を確認してください。");
      return;
    }
    if (kind === "growth" && !(isValidMeasurement(record.weight) && isValidMeasurement(record.height))) {
      setError("体重・身長は正の数（小数第2位まで）を入力してください。");
      return;
    }
    if (!record.datetime) {
      setError("記録日時を入力してください。");
      return;
    }

    await runExclusive(async () => {
      await api("/api/records", {
        kidId,
        type: kind,
        recordedAt: record.datetime,
        amount: kind === "milk" ? Number(record.amount) : null,
        weight: Number(record.weight),
        height: Number(record.height),
      });
      setNotice(savedMessages[kind]);
      updateRecord({ amount: "", weight: "", height: "" });
      if (kind === "growth") {
        updateRecord({ datetime: nowJst() });
      } else {
        setScreen("history");
      }
      try {
        await refresh(kidId);
      } catch {
        setError("保存しましたが、履歴の再取得に失敗しました。ページを再読み込みしてください。");
      }
    });
  }

  return {
    data,
    status,
    screen,
    authMode,
    auth,
    child,
    record,
    error,
    milkError,
    notice,
    busy,
    updateAuth,
    updateChild,
    updateRecord,
    changeMilkAmount,
    changeAuthMode,
    login,
    register,
    logout,
    addFirstChild,
    changeKid,
    openForm,
    backToHistory,
    save,
  };
}
