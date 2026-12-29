import { db } from "@/lib/db";
import { clearSession, response, sameOrigin, setSession } from "@/lib/session";
import bcrypt from "bcryptjs";
import { validEmail } from "@/lib/validate";
import type { RowDataPacket } from "mysql2";

interface User extends RowDataPacket { id: number; password: string }

export async function POST(req: Request) {
  if (!sameOrigin(req)) {
    return response({ error: "不正なリクエストです。" }, 403);
  }
  try {
    const data = await req.json();
    if (data?.action === "logout") {
      await clearSession();
      return response({ ok: true });
    }
    if (
      !validEmail(data?.email)
      || typeof data?.password !== "string"
      || !data.password
      || new TextEncoder().encode(data.password).length > 72
    ) {
      return response({ error: "入力を確認してください。" }, 400);
    }
    const [rows] = await db().execute<User[]>(
      "SELECT id, password FROM Users WHERE email = ? LIMIT 1",
      [data.email.trim().toLowerCase()],
    );
    if (!rows[0] || !await bcrypt.compare(data.password, rows[0].password)) {
      return response({ error: "メールアドレスまたはパスワードが違います。" }, 401);
    }
    await setSession(rows[0].id);
    return response({ ok: true });
  } catch {
    return response({ error: "ログインできません。DB接続と設定を確認してください。" }, 500);
  }
}
