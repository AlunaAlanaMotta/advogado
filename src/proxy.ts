import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

function unauthorized(message = "Autenticação necessária.") {
  return new NextResponse(message, {
    headers: {
      "WWW-Authenticate": 'Basic realm="Painel do advogado"',
    },
    status: 401,
  });
}

function getBasicAuthCredentials(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Basic ")) {
    return null;
  }

  const decoded = atob(authorization.replace("Basic ", ""));
  const separatorIndex = decoded.indexOf(":");

  if (separatorIndex === -1) {
    return null;
  }

  return {
    password: decoded.slice(separatorIndex + 1),
    username: decoded.slice(0, separatorIndex),
  };
}

export function proxy(request: NextRequest) {
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminUsername || !adminPassword) {
    return unauthorized("Credenciais do painel não configuradas.");
  }

  const credentials = getBasicAuthCredentials(request);

  if (
    credentials?.username !== adminUsername ||
    credentials.password !== adminPassword
  ) {
    return unauthorized();
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/admin/:path*",
};
