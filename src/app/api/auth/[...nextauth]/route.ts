import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { handlers, MAGIC_LINK_PROVIDER_ID } from "@/server/auth";
import { consumeBinding, NONCE_COOKIE } from "@/server/auth/magic-link-binding";

const CALLBACK_SUFFIX = `/callback/${MAGIC_LINK_PROVIDER_ID}`;

export async function GET(req: NextRequest) {
  // Magic-link callback: only the browser that requested the link may redeem it.
  if (req.nextUrl.pathname.endsWith(CALLBACK_SUFFIX)) {
    const identifier = req.nextUrl.searchParams.get("email") ?? "";
    const nonce = req.cookies.get(NONCE_COOKIE)?.value;
    const ok = identifier !== "" && (await consumeBinding(identifier, nonce));
    if (!ok) {
      const res = NextResponse.redirect(new URL("/login?error=OtherBrowser", req.nextUrl.origin));
      res.cookies.delete(NONCE_COOKIE);
      return res;
    }
    const res = await handlers.GET(req);
    const out = new NextResponse(res.body, res);
    out.cookies.delete(NONCE_COOKIE);
    return out;
  }
  return handlers.GET(req);
}

export const POST = handlers.POST;
