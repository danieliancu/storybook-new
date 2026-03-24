import { NextResponse } from "next/server";

import { logServerError, toErrorResponse } from "@/lib/app-error";
import { parseGeneratePayload } from "@/lib/character-service";
import { generateCharacterVariantsForBook } from "@/lib/openai";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const payload = await request.json();
    const parsed = parseGeneratePayload(payload);
    const result = await generateCharacterVariantsForBook(parsed);

    return NextResponse.json(result);
  } catch (error) {
    logServerError("api.character.generate", error, { method: "POST" });
    const normalized = toErrorResponse(error);

    return NextResponse.json(normalized.body, { status: normalized.status });
  }
}
