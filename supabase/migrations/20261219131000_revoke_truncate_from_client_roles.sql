
-- クライアント向けロールから TRUNCATE 権限を削除する
REVOKE TRUNCATE ON TABLE
  public.donations,
  public.annual_settings
FROM anon, authenticated;

-- 今後作成される public スキーマのテーブルに TRUNCATE が付与されないようにする
ALTER DEFAULT PRIVILEGES
  FOR ROLE postgres
  IN SCHEMA public
  REVOKE TRUNCATE ON TABLES
  FROM anon, authenticated;
