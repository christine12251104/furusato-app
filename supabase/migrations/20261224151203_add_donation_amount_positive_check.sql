-- 寄附金額は1円以上の整数のみ許可する
ALTER TABLE public.donations
  ADD CONSTRAINT donations_donation_amount_positive
  CHECK (donation_amount > 0);
