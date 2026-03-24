import { NextResponse } from "next/server";

import { logServerError, toErrorResponse } from "@/lib/app-error";
import { parseCharacterFormData } from "@/lib/character-service";
import { extractCharacterFeaturesFromPhoto } from "@/lib/openai";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const payload = await parseCharacterFormData(formData);
    const result = await extractCharacterFeaturesFromPhoto(payload);

    return NextResponse.json(result);
  } catch (error) {
    logServerError("api.character.extract", error, { method: "POST" });
    const normalized = toErrorResponse(error);

    return NextResponse.json(normalized.body, { status: normalized.status });
  }
}
