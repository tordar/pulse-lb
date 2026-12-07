import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { buildAuthorizeUrl } from "@/lib/auth/oauth";

const STATE_COOKIE = "pulse_oauth_state";
const STATE_TTL_SECONDS = 10 * 60;

export async function GET(req: NextRequest) {
  const state = randomBytes(32).toString("hex");
  const url = buildAuthorizeUrl(state);
  const res = NextResponse.redirect(url);
  // Capture the post-login destination so the callback can route back.
  const returnTo = req.nextUrl.searchParams.get("return") ?? "/";
  // Keep a few pending states instead of overwriting: a double-click, second
  // tab or browser prefetch starts a parallel flow, and overwriting the cookie
  // made whichever callback landed second fail with state_mismatch.
  let pending: { state: string; returnTo: string }[] = [];
  try {
    const prev = JSON.parse(req.cookies.get(STATE_COOKIE)?.value ?? "[]");
    pending = Array.isArray(prev) ? prev : [prev];
  } catch {}
  pending = [...pending, { state, returnTo }].slice(-5);
  res.cookies.set(STATE_COOKIE, JSON.stringify(pending), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: STATE_TTL_SECONDS,
  });
  return res;
}
