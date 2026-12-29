import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { getUserId, response, sameOrigin } from "@/lib/session";
import { validBirthdate, validName } from "@/lib/validate";

// 初回登録専用。複数の子どもの管理と家族招待は別機能として追加する。
export async function POST(req: Request) {
  if (!sameOrigin(req)) {
    return response({ error: "不正なリクエストです。" }, 403);
  }
  try {
    const userId = await getUserId();
    if (!userId) {
      return response({ error: "ログインしてください。" }, 401);
    }
    let input;
    try {
      input = await req.json();
    } catch {
      return response({ error: "入力内容を確認してください。" }, 400);
    }
    if (!validName(input?.name) || !validBirthdate(input?.birthdate)) {
      return response({ error: "子どもの名前と、実在する過去または今日の生年月日を入力してください。" }, 400);
    }
    const connection = await db().getConnection();
    try {
      await connection.beginTransaction();
      // 同一アカウントの並行リクエストを直列化して初回登録の重複を防ぐ。
      const [users] = await connection.execute<RowDataPacket[]>(
        "SELECT id FROM Users WHERE id = ? FOR UPDATE",
        [userId],
      );
      if (!users.length) {
        await connection.rollback();
        return response({ error: "ログインし直してください。" }, 401);
      }
      const [members] = await connection.execute<RowDataPacket[]>(
        "SELECT id FROM KidMembers WHERE user_id = ? LIMIT 1",
        [userId],
      );
      if (members.length) {
        await connection.rollback();
        return response({ error: "子どもは既に登録されています。履歴をご確認ください。" }, 409);
      }
      const [kid] = await connection.execute<ResultSetHeader>(
        "INSERT INTO Kids (name, birthdate) VALUES (?, ?)",
        [input.name.trim(), input.birthdate],
      );
      await connection.execute("INSERT INTO KidMembers (user_id, kid_id) VALUES (?, ?)", [userId, kid.insertId]);
      await connection.commit();
      return response({ ok: true, kidId: kid.insertId }, 201);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch {
    return response({ error: "子どもを登録できませんでした。DB接続と設定を確認してください。" }, 500);
  }
}
