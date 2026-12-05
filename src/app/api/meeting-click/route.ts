import { NextRequest, NextResponse } from "next/server";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const recentClicks = new Map<string, number>();

function getTrustedClientIp(request: NextRequest) {
  if (process.env.NODE_ENV === "development") return "local";

  const proxyToken = process.env.FEEDBACK_PROXY_TOKEN;
  const clientIp = request.headers.get("x-real-ip");
  const providedToken = request.headers.get("x-feedback-proxy-token");

  if (!proxyToken || !clientIp || providedToken !== proxyToken) return null;
  return clientIp;
}

export async function POST(request: NextRequest) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return NextResponse.json({ error: "Service is unavailable" }, { status: 503 });
  }

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ error: "Unsupported media type" }, { status: 415 });
  }

  const ip = getTrustedClientIp(request);
  if (!ip) return NextResponse.json({ error: "Service is unavailable" }, { status: 503 });

  const now = Date.now();
  const lastClick = recentClicks.get(ip);
  if (lastClick && now - lastClick < RATE_LIMIT_WINDOW_MS) {
    return NextResponse.json({ ok: true });
  }
  recentClicks.set(ip, now);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const data = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  const language = typeof data.language === "string" ? data.language.slice(0, 10) : "unknown";
  const path = typeof data.path === "string" ? data.path.slice(0, 120) : "/";
  const text = [
    "Нажата кнопка «Забронировать созвон»",
    `Страница: ${path}`,
    `Язык: ${language}`,
    `Время: ${new Date(now).toISOString()}`,
  ].join("\n");

  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) throw new Error(`Telegram returned ${response.status}`);
  } catch (error) {
    console.error("Meeting click notification failed", error);
    return NextResponse.json({ error: "Delivery failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
