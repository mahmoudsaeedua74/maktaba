import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  createAdminToken,
  credentialsMatch,
} from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const email = String(body.email || "");
  const password = String(body.password || "");

  if (!credentialsMatch(email, password)) {
    return NextResponse.json(
      { error: "البريد أو كلمة المرور غير صحيحة" },
      { status: 401 },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createAdminToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
