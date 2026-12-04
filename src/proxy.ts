import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { applyRef, newRefFrom } from "@/lib/affiliate";
import { isSupabaseConfigured, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

const MEMBER_PREFIX = "/dashboard";
const ADMIN_PREFIX = "/admin";
const GUEST_ONLY = ["/login", "/register"];

export async function proxy(request: NextRequest) {
  const ref = newRefFrom(request);
  return applyRef(await handle(request), ref);
}

async function handle(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = pathname.startsWith(MEMBER_PREFIX) || pathname.startsWith(ADMIN_PREFIX);

  if (!isSupabaseConfigured) {
    if (isProtected) return redirectTo(request, "/login");
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // Memvalidasi JWT dan memperbarui sesi bila perlu. Jangan taruh kode lain di antara.
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub as string | undefined;

  if (!userId && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  if (userId && GUEST_ONLY.includes(pathname)) {
    return redirectTo(request, MEMBER_PREFIX);
  }

  if (userId && isProtected) {
    const [{ data: profile }, { data: role }] = await Promise.all([
      supabase.from("profiles").select("is_active").eq("id", userId).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId).maybeSingle(),
    ]);

    if (profile && profile.is_active === false) {
      await supabase.auth.signOut();
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "?error=nonaktif";
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith(ADMIN_PREFIX) && role?.role !== "admin") {
      return redirectTo(request, MEMBER_PREFIX);
    }
  }

  return response;
}

function redirectTo(request: NextRequest, path: string) {
  const url = request.nextUrl.clone();
  url.pathname = path;
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/((?!api/webhooks|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
