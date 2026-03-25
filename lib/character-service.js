import { AppError } from "@/lib/app-error";
import {
  applyAllowedCharacterEdits,
  getGenerationRequestSchema,
  validateStoredCharacterJson
} from "@/lib/character-schema";
import { readCharacterDraft, saveCharacterDraft } from "@/lib/files";
import {
  extractCharacterFeaturesFromPhoto,
  generateCharacterVariantsForBook,
  parseReferencePhotoFromDataUrl
} from "@/lib/openai";
import { getBookCharacter, getBookDefinition } from "@/lib/storybook";

function normalizeGender(gender) {
  return gender === "female" ? "female" : gender === "male" ? "male" : null;
}

function normalizeName(name) {
  return typeof name === "string" ? name.trim() : "";
}

function normalizeAge(age) {
  const parsed = Number(age);

  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 12) {
    return null;
  }

  return parsed;
}

function normalizeId(value) {
  return typeof value === "string" ? value.trim() : "";
}

export async function parseCharacterFormData(formData) {
  const categoryId = normalizeId(formData.get("categoryId"));
  const bookId = normalizeId(formData.get("bookId"));
  const characterId = normalizeId(formData.get("characterId"));
  const name = normalizeName(formData.get("name"));
  const gender = normalizeGender(formData.get("gender"));
  const age = normalizeAge(formData.get("age"));
  const photo = formData.get("photo");
  const book = getBookDefinition(categoryId, bookId);
  const character = getBookCharacter(book, characterId);

  if (!book) {
    throw new AppError("INVALID_BOOK", "The selected book is invalid.", 400);
  }

  if (!character) {
    throw new AppError("INVALID_CHARACTER", "The selected character is invalid.", 400);
  }

  if (!name) {
    throw new AppError("INVALID_INPUT", "Name is required.", 400);
  }

  if (!gender) {
    throw new AppError("INVALID_INPUT", "The selected gender is invalid.", 400);
  }

  if (!age) {
    throw new AppError("INVALID_INPUT", "Age must be an integer between 1 and 12.", 400);
  }

  if (!(photo instanceof File) || photo.size === 0) {
    throw new AppError("INVALID_PHOTO", "A child photo is required.", 400);
  }

  if (!photo.type.startsWith("image/")) {
    throw new AppError("INVALID_PHOTO", "The uploaded file must be an image.", 400);
  }

  if (photo.size > 10 * 1024 * 1024) {
    throw new AppError("INVALID_PHOTO", "The uploaded image is too large. The current limit is 10MB.", 400);
  }

  const photoBuffer = Buffer.from(await photo.arrayBuffer());

  return {
    categoryId,
    bookId,
    characterId,
    name,
    gender,
    age,
    photoBuffer,
    photoMimeType: photo.type
  };
}

export function parseGeneratePayload(payload) {
  const parsed = getGenerationRequestSchema().safeParse(payload);

  if (!parsed.success) {
    const message = parsed.error.issues
      .map((issue) => {
        const issuePath = issue.path.length ? issue.path.join(".") : "payload";
        return `${issuePath}: ${issue.message}`;
      })
      .join("; ");

    throw new AppError("INVALID_GENERATE_REQUEST", `The generate request payload is invalid. ${message}`, 400);
  }

  return parsed.data;
}

export async function extractCharacterDraftFromForm(formData) {
  const parsed = await parseCharacterFormData(formData);
  const extracted = await extractCharacterFeaturesFromPhoto(parsed);
  const draft = await saveCharacterDraft({
    categoryId: parsed.categoryId,
    bookId: parsed.bookId,
    characterId: parsed.characterId,
    name: parsed.name,
    gender: parsed.gender,
    age: parsed.age,
    referencePhotoBuffer: parsed.photoBuffer,
    referencePhotoMimeType: parsed.photoMimeType,
    amendedCharacterJson: extracted.amendedCharacterJson,
    warnings: extracted.warnings
  });

  return {
    draftId: draft.draftId,
    templateType: extracted.templateType,
    amendedCharacterJson: extracted.amendedCharacterJson,
    detectedFeatures: extracted.detectedFeatures,
    warnings: extracted.warnings || []
  };
}

export async function generateCharacterFromDraft(payload) {
  const parsedPayload = parseGeneratePayload(payload);
  const draft = await readCharacterDraft(parsedPayload.draftId);
  const amendedCharacterJson = applyAllowedCharacterEdits(draft.amendedCharacterJson, parsedPayload.userEdits);

  const generated = await generateCharacterVariantsForBook({
    categoryId: draft.categoryId,
    bookId: draft.bookId,
    characterId: draft.characterId,
    name: draft.name,
    gender: draft.gender,
    age: draft.age,
    amendedCharacterJson,
    referencePhotoBuffer: draft.referencePhotoBuffer,
    referencePhotoMimeType: draft.referencePhotoMimeType
  });

  return {
    categoryId: draft.categoryId,
    bookId: draft.bookId,
    characterId: draft.characterId,
    name: draft.name,
    gender: draft.gender,
    age: draft.age,
    draftId: draft.draftId,
    generatedCharacters: generated.generatedCharacters,
    generatedJsonPath: generated.generatedJsonPath,
    versionId: generated.versionId,
    amendedCharacterJson
  };
}

export function parseLegacyGeneratePayload(payload) {
  const categoryId = normalizeId(payload?.categoryId);
  const bookId = normalizeId(payload?.bookId);
  const characterId = normalizeId(payload?.characterId);
  const name = normalizeName(payload?.name);
  const gender = normalizeGender(payload?.gender);
  const age = normalizeAge(payload?.age);
  const book = getBookDefinition(categoryId, bookId);
  const character = getBookCharacter(book, characterId);

  if (!book) {
    throw new AppError("INVALID_BOOK", "The selected book is invalid.", 400);
  }

  if (!character) {
    throw new AppError("INVALID_CHARACTER", "The selected character is invalid.", 400);
  }

  if (!name) {
    throw new AppError("INVALID_INPUT", "Name is required.", 400);
  }

  if (!gender) {
    throw new AppError("INVALID_INPUT", "The selected gender is invalid.", 400);
  }

  if (!age) {
    throw new AppError("INVALID_INPUT", "Age must be an integer between 1 and 12.", 400);
  }

  const amendedCharacterJson = validateStoredCharacterJson(payload?.amendedCharacterJson);
  const reference = parseReferencePhotoFromDataUrl(payload?.referencePhotoDataUrl);

  return {
    categoryId,
    bookId,
    characterId,
    name,
    gender,
    age,
    amendedCharacterJson,
    referencePhotoBuffer: reference.buffer,
    referencePhotoMimeType: reference.mimeType
  };
}

export async function createCharacterFromForm(formData) {
  const extractedDraft = await extractCharacterDraftFromForm(formData);

  const generated = await generateCharacterFromDraft({
    draftId: extractedDraft.draftId
  });

  return {
    ...generated,
    warnings: extractedDraft.warnings
  };
}
