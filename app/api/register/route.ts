import bcrypt from "bcryptjs";
import type { ResultSetHeader } from "mysql2";
import { db } from "@/lib/db";
import { assertSessionConfigured, response, sameOrigin, setSession } from "@/lib/session";
import { validEmail, validName, validPassword } from "@/lib/validate";

export async function POST(req: Request) {
  if (!sameOrigin(req)) {
    return response({ error: "不正なリクエストです。" }, 403);
  }
  let input;
  try {
    input = await req.json();
  } catch {
    return response({ error: "入力内容を確認してください。" }, 400);
  }
  if (!validName(input?.name) || !validEmail(input?.email) || !validPassword(input?.password)) {
    return response({ error: "名前、メールアドレス、パスワードを確認してください（8文字以上・UTF-8で72バイト以下）。" }, 400);
  }
  if (input.password !== input.confirmPassword) {
    return response({ error: "パスワードが一致していません。" }, 400);
  }
  try {
    assertSessionConfigured();
    const hash = await bcrypt.hash(input.password, 12);
    const [result] = await db().execute<ResultSetHeader>(
      "INSERT INTO Users (name, email, password) VALUES (?, ?, ?)",
      [input.name.trim(), input.email.trim().toLowerCase(), hash],
    );
    await setSession(result.insertId);
    return response({ ok: true }, 201);
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") {
      return response({ error: "このメールアドレスは登録済みです。ログインしてください。" }, 409);
    }
    return response({ error: "会員登録できませんでした。DB接続と設定を確認してください。" }, 500);
  }
}
