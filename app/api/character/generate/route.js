import { NextResponse } from "next/server";

import { logServerError, toErrorResponse } from "@/lib/app-error";
import { generateCharacterFromDraft } from "@/lib/character-service";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const payload = await request.json();
    const result = await generateCharacterFromDraft(payload);

    return NextResponse.json(result);
  } catch (error) {
    logServerError("api.character.generate", error, { method: "POST" });
    const normalized = toErrorResponse(error);

    return NextResponse.json(normalized.body, { status: normalized.status });
  }
}
