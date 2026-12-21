import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";

export async function createClient() {
  const cookieStore = await cookies();
  const responseHeaders = new Headers();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabaseの公開用環境変数が設定されていません");
  }

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      // cookieStore は、同じリクエストの続きの処理が新しい Cookie を読めるようにします。
      // responseHeaders は、ブラウザへ Set-Cookie を届けるため、呼び出し側の Response に載せます。
      // Route Handler では cookies().set() だけでは、独自に作った Response へ Cookie が反映されません。
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
        });
        Object.entries(headers).forEach(([name, value]) => {
          responseHeaders.set(name, value);
        });
      },
    },
  });

  return { supabase, responseHeaders };
}
