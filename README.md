# ふるログ

ふるさと納税の寄附・申請・返礼品をまとめて管理するアプリです。

## デモ

- デモURL：https://furusato-app-lac.vercel.app
- メールアドレス：demo@example.com
- パスワード：furulog1234

## 開発背景・目的

ふるさと納税では、複数の自治体やポータルサイトを利用することで、寄附情報や申請状況、返礼品の到着状況などが分散し、管理が煩雑になりやすいという課題があります。

そこで、寄附情報を一元管理し、寄附後の手続きや返礼品の受け取り状況をまとめて確認できるWebアプリ「ふるログ」を開発しました。

## 想定ユーザー

- ふるさと納税を毎年利用する人
- 複数の自治体へ寄附する人
- 複数のポータルサイトを利用する人
- 寄附情報や申請状況をまとめて管理したい人

※企画段階で設定した想定ユーザーです。

## 主な要件・仕様

- 寄附情報を登録・一覧・詳細・編集・削除できること
- 寄附ごとに申請状況（未申請・申請済）を管理できること
- 返礼品の到着状況（未着・到着済）を管理できること
- 年度ごとに寄附履歴と合計金額を確認できること
- 年間の寄附上限額を設定し、残額を確認できること
- ホーム画面で未申請件数などを確認できること
- ログインユーザーごとに寄附情報を保存できること
- スマートフォン・PCの両方から利用できること

※上記は現在の実装内容に基づいています。申請状況は2状態で管理し、書類の到着・返送状況や確定申告書類の管理には対応していません。

## 主な機能

- ログイン、新規登録
- ホーム
- 寄附の一覧、登録、詳細、編集
- 設定

## 使用技術

- Next.js 16.4.6
- React 19.3
- TypeScript
- Tailwind CSS 4
- Supabase（`@supabase/ssr`、`@supabase/supabase-js`）

## 外部サービス

外部サービスは Supabase のみです。

- Supabase Auth で新規登録、ログイン、ログアウトを行う
- `donations` テーブルで寄附データの保存、取得、更新、削除を行う
- `annual_settings` テーブルで年次設定の保存、取得を行う

接続に使う環境変数は `NEXT_PUBLIC_SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` です。

## メール認証

新規登録後、Supabase Auth から送信される確認メールのリンクを開くことで、メールアドレスの確認を行います。

確認リンクは `/auth/callback` で受け取り、認証コードをセッションに交換した後、ホーム画面へ遷移します。

本番環境で利用する場合は、Supabase の Authentication の URL Configuration に、本番URLとローカル開発用URLの `/auth/callback` を Redirect URLs として登録する必要があります。

## セットアップ

依存関係をインストールします。

```bash
npm install
```

`.env.example` を `.env.local` にコピーし、次の2つに値を入れます。

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

どちらかが無いと、Supabase の公開用環境変数が未設定として起動時に止まります。

## 開発サーバー

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開きます。

## 確認コマンド

```bash
npm run lint
npx tsc --noEmit
npm run build
```
