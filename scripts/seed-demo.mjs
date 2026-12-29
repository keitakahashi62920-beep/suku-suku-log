import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DEMO_PASSWORD } = process.env;
const isLocalDb = ["127.0.0.1", "localhost"].includes(DB_HOST);
const isValidPassword = DEMO_PASSWORD
  && DEMO_PASSWORD.length >= 12
  && DEMO_PASSWORD.length <= 72
  && DEMO_PASSWORD !== "change-this-demo-password";
if (!isLocalDb || !isValidPassword) {
  throw new Error("ローカルDBと独自の12文字以上のDEMO_PASSWORDを設定してください。");
}
const c = await mysql.createConnection({
  host: DB_HOST,
  port: Number(DB_PORT || 8889),
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
});
try {
  await c.beginTransaction();
  const [existing] = await c.execute("SELECT id FROM Users WHERE email=?", ["demo@example.test"]);
  if (existing.length) {
    await c.rollback();
    console.log("デモアカウントは既に存在します。既存データは変更しません。");
  } else {
    const hash = await bcrypt.hash(DEMO_PASSWORD, 12);
    const [u] = await c.execute("INSERT INTO Users(email,name,password) VALUES(?,?,?)", ["demo@example.test", "デモ保護者", hash]);
    const [k] = await c.execute("INSERT INTO Kids(name,birthdate) VALUES(?,?)", ["ひなた（サンプル）", "2026-09-01"]);
    await c.execute("INSERT INTO KidMembers(user_id,kid_id) VALUES(?,?)", [u.insertId, k.insertId]);
    await c.commit();
    console.log("デモユーザーを作成しました: demo@example.test");
  }
} catch (e) {
  await c.rollback();
  throw e;
} finally {
  await c.end();
}
