import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

function redirectTo(request: NextRequest, pathname: string, headers: Headers) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  const response = NextResponse.redirect(url);
  headers.forEach((value, name) => {
    response.headers.set(name, value);
  });
  return response;
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const { supabase, responseHeaders } = await createClient();

  if (!code) {
    return redirectTo(request, "/signin", responseHeaders);
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return redirectTo(request, "/signin", responseHeaders);
  }

  return redirectTo(request, "/home", responseHeaders);
}
