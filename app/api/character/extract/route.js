import { NextResponse } from "next/server";

import { logServerError, toErrorResponse } from "@/lib/app-error";
import { extractCharacterDraftFromForm } from "@/lib/character-service";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const result = await extractCharacterDraftFromForm(formData);

    return NextResponse.json(result);
  } catch (error) {
    logServerError("api.character.extract", error, { method: "POST" });
    const normalized = toErrorResponse(error);

    return NextResponse.json(normalized.body, { status: normalized.status });
  }
}
