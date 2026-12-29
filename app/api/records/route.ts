import { db } from "@/lib/db";
import { getUserId, response, sameOrigin } from "@/lib/session";
import { validDateTime, validId, validMilk, validMeasurement } from "@/lib/validate";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

interface Kid extends RowDataPacket { id: number; name: string }

const KIDS_SQL = `
  SELECT k.id, k.name
  FROM Kids k
  JOIN KidMembers m ON m.kid_id = k.id
  WHERE m.user_id = ?
  ORDER BY k.id`;

const CARE_SQL = `
  SELECT c.id, c.type, c.amount_milk, c.recorded_at
  FROM CareRecords c
  JOIN KidMembers m ON m.kid_id = c.kid_id AND m.user_id = ?
  WHERE c.kid_id = ?`;

const CARE_ORDER_SQL = "ORDER BY c.recorded_at DESC, c.id DESC";

const GROWTH_SQL = `
  SELECT g.id, g.weight, g.height, g.recorded_at
  FROM GrowthRecords g
  JOIN KidMembers m ON m.kid_id = g.kid_id AND m.user_id = ?
  WHERE g.kid_id = ?
  ORDER BY g.recorded_at DESC, g.id DESC
  LIMIT 100`;

const INSERT_CARE_SQL = `
  INSERT INTO CareRecords (kid_id, user_id, type, amount_milk, recorded_at)
  SELECT kid_id, user_id, ?, ?, ?
  FROM KidMembers
  WHERE user_id = ? AND kid_id = ?`;

const INSERT_GROWTH_SQL = `
  INSERT INTO GrowthRecords (kid_id, weight, height, recorded_at)
  SELECT kid_id, ?, ?, ?
  FROM KidMembers
  WHERE user_id = ? AND kid_id = ?`;

export async function GET(req: Request) {
  try {
    const user = await getUserId();
    if (!user) {
      return response({ error: "ログインしてください。" }, 401);
    }
    const [kids] = await db().execute<Kid[]>(KIDS_SQL, [user]);
    const raw = new URL(req.url).searchParams.get("kidId");
    const kid = raw === null ? kids[0]?.id : Number(raw);
    if (kid === undefined) {
      return response({ kids, selected: null, care: [], growth: [], lastMilk: null, lastDiaper: null });
    }
    if (!validId(kid) || !kids.some((k) => k.id === kid)) {
      return response({ error: "この子どもの記録にはアクセスできません。" }, 403);
    }
    const [care] = await db().execute<RowDataPacket[]>(
      `${CARE_SQL} ${CARE_ORDER_SQL} LIMIT 100`,
      [user, kid],
    );
    const [growth] = await db().execute<RowDataPacket[]>(GROWTH_SQL, [user, kid]);
    const [milk] = await db().execute<RowDataPacket[]>(
      `${CARE_SQL} AND c.type = 'milk' ${CARE_ORDER_SQL} LIMIT 1`,
      [user, kid],
    );
    const [diaper] = await db().execute<RowDataPacket[]>(
      `${CARE_SQL} AND c.type = 'omutsu' ${CARE_ORDER_SQL} LIMIT 1`,
      [user, kid],
    );
    return response({ kids, selected: kid, care, growth, lastMilk: milk[0] ?? null, lastDiaper: diaper[0] ?? null });
  } catch {
    return response({ error: "記録を取得できません。DB接続・テーブルを確認してください。" }, 500);
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) {
    return response({ error: "不正なリクエストです。" }, 403);
  }
  try {
    const user = await getUserId();
    if (!user) {
      return response({ error: "ログインしてください。" }, 401);
    }
    let data;
    try {
      data = await req.json();
    } catch {
      return response({ error: "入力内容を確認してください。" }, 400);
    }
    if (!validId(data?.kidId) || !validDateTime(data?.recordedAt)) {
      return response({ error: "子どもと記録日時を確認してください。" }, 400);
    }
    const recorded = `${data.recordedAt.replace("T", " ")}:00`;
    let result: ResultSetHeader;
    if (data.type === "milk" || data.type === "omutsu") {
      if (data.type === "milk" && !validMilk(data.amount)) {
        return response({ error: "1〜9999 mLの整数を入力してください。" }, 400);
      }
      if (data.type === "omutsu" && data.amount !== null && data.amount !== undefined) {
        return response({ error: "おむつ交換には量を入力しません。" }, 400);
      }
      [result] = await db().execute<ResultSetHeader>(
        INSERT_CARE_SQL,
        [data.type, data.type === "milk" ? data.amount : null, recorded, user, data.kidId],
      );
    } else if (data.type === "growth") {
      if (!validMeasurement(data.weight) || !validMeasurement(data.height)) {
        return response({ error: "正の数（小数第2位まで）を入力してください。" }, 400);
      }
      [result] = await db().execute<ResultSetHeader>(
        INSERT_GROWTH_SQL,
        [data.weight, data.height, recorded, user, data.kidId],
      );
    } else {
      return response({ error: "記録の種類が不正です。" }, 400);
    }
    if (result.affectedRows !== 1) {
      return response({ error: "この子どもの記録にはアクセスできません。" }, 403);
    }
    return response({ ok: true, id: result.insertId }, 201);
  } catch {
    return response({ error: "保存できませんでした。接続状況を確認してください。" }, 500);
  }
}
