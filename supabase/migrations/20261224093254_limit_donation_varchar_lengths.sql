-- 寄附テーブルの文字列カラム長を、リモートDBにすでに適用済みの長さに合わせる
ALTER TABLE public.donations
  ALTER COLUMN municipality TYPE varchar(100),
  ALTER COLUMN gift_name TYPE varchar(255),
  ALTER COLUMN portal_site TYPE varchar(100);
