import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_USER = "admin";
const ADMIN_PASS = "secret123";

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/protected-admin")) {
    const authHeader = request.headers.get("authorization");

    if (authHeader && authHeader.startsWith("Basic ")) {
      const base64Credentials = authHeader.slice(6).trim();
      try {
        const decoded = atob(base64Credentials);
        const separatorIndex = decoded.indexOf(":");
        if (separatorIndex !== -1) {
          const username = decoded.slice(0, separatorIndex);
          const password = decoded.slice(separatorIndex + 1);
          if (username === ADMIN_USER && password === ADMIN_PASS) {
            return NextResponse.next();
          }
        }
      } catch {
        // Fall through to 401
      }
    }

    return new NextResponse("Authentication required", {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="Protected Admin Area"',
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/protected-admin/:path*"],
};
