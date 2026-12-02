import { NextResponse, type NextRequest } from "next/server";

import { siteLock } from "./lib/site-lock";

/**
 * サイト全体のパスワード（lib/site-lock.ts。2026-10-07 天真の指示で非公開に）。
 * `/api/` は通す: 厨房プリンタ（/api/print/[token]）・日報の定期実行（/api/daily-report）・管理画面の Bearer 認証の API は、
 * それぞれ自前の鍵で守っていて、Basic 認証のヘッダーを付けられない（または Authorization を別の用途で使う）ため。
 *
 * `matcher` は置かない（＝すべてのリクエストでこの関数が動く）。
 * basePath（本番は /yorkys-shukugawa）があると、Next 14 は matcher の前に basePath を付けて
 * `/yorkys-shukugawa/(...)` の形で照合するため、店のトップ `/yorkys-shukugawa`（末尾の / なし）が
 * どのパターンにも当たらず、鍵がかからなかった（2026-12-02 本番で 200 を確認）。
 * ビルドの静的ファイル（/_next/static・/_next/image）だけはここで先に通す。
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/_next/static/") || pathname.startsWith("/_next/image")) {
    return NextResponse.next();
  }
  if (pathname.startsWith("/api/")) return NextResponse.next();
  return siteLock(request) ?? NextResponse.next();
}
