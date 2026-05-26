import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const statusSchema = z.enum(["novo", "em_analise", "respondido", "arquivado"]);

function getRedirectUrl(request: Request, status: string) {
  const referer = request.headers.get("referer");
  const fallbackUrl = new URL("/admin", request.url);
  const redirectUrl = referer ? new URL(referer) : fallbackUrl;

  if (redirectUrl.origin !== new URL(request.url).origin) {
    return fallbackUrl;
  }

  redirectUrl.searchParams.set("status", status);
  return redirectUrl;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const formData = await request.formData();
  const status = statusSchema.safeParse(formData.get("status"));

  if (!status.success) {
    return NextResponse.redirect(getRedirectUrl(request, "invalid"), {
      status: 303,
    });
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase
    .from("legal_intakes")
    .update({ status: status.data })
    .eq("id", id);

  if (error) {
    console.error("Failed to update legal intake status", error);

    return NextResponse.redirect(getRedirectUrl(request, "error"), {
      status: 303,
    });
  }

  return NextResponse.redirect(getRedirectUrl(request, "updated"), {
    status: 303,
  });
}
