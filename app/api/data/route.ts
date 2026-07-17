import { checkIpLimit, checkUserLimit } from "@/app/lib/rateLimiter";
import { NextRequest, NextResponse } from "next/server";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "unknown";
}

export async function GET(req: NextRequest) {
  const userId = req.headers.get("userid");
  const ip = getClientIp(req);

  if (!userId) {
    return NextResponse.json(
      { error: "Missing userId header" },
      { status: 400 },
    );
  }

  const ipCheck = checkIpLimit(ip);
  if (ipCheck.limited) {
    return NextResponse.json(
      {
        error: "Too many requests from this IP",
        retryAfterMs: ipCheck.retryAfterMs,
      },
      { status: 429 },
    );
  }

  const userCheck = checkUserLimit(userId);
  if (userCheck.limited) {
    return NextResponse.json(
      {
        error: "Too many requests from this user",
        retryAfterMs: userCheck.retryAfterMs,
      },
      { status: 429 },
    );
  }

  return NextResponse.json({
    message: "Here is your data",
    userId,
    ip,
    timestamp: new Date().toISOString(),
  });
}
