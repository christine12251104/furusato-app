-- Limit donation text columns to match the lengths already applied on the remote database
ALTER TABLE public.donations
  ALTER COLUMN municipality TYPE varchar(100),
  ALTER COLUMN gift_name TYPE varchar(255),
  ALTER COLUMN portal_site TYPE varchar(100);
