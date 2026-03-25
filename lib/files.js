import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

import { AppError } from "@/lib/app-error";
import { validateDraftManifest, validateStoredCharacterJson } from "@/lib/character-schema";

export const GENERATED_DIR = path.join(process.cwd(), "public", "generated");
export const GENERATED_DRAFTS_DIR = path.join(GENERATED_DIR, "drafts");

const MIME_TYPE_EXTENSION_MAP = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};

export async function ensureGeneratedDir() {
  await mkdir(GENERATED_DIR, { recursive: true });
}

export async function ensureGeneratedDraftsDir() {
  await mkdir(GENERATED_DRAFTS_DIR, { recursive: true });
}

export async function readPublicAsset(relativePath) {
  return readFile(path.join(process.cwd(), "public", relativePath.replace(/^\//, "")));
}

export function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "character";
}

export function buildGeneratedVersionId() {
  return String(Date.now());
}

export function buildCharacterDraftId() {
  return randomUUID();
}

function getVersionDir({ categoryId, bookId, versionId }) {
  return path.join(GENERATED_DIR, slugify(categoryId), slugify(bookId), versionId);
}

function getDraftDir(draftId) {
  return path.join(GENERATED_DRAFTS_DIR, draftId);
}

function getDraftManifestPath(draftId) {
  return path.join(getDraftDir(draftId), "draft-manifest.json");
}

function getDraftCharacterJsonPath(draftId) {
  return path.join(getDraftDir(draftId), "amended-character.json");
}

function validateDraftId(draftId) {
  if (typeof draftId !== "string" || !/^[a-f0-9-]{36}$/i.test(draftId)) {
    throw new AppError("INVALID_DRAFT", "The provided draftId is invalid.", 400);
  }

  return draftId;
}

function getReferencePhotoExtension(mimeType) {
  const extension = MIME_TYPE_EXTENSION_MAP[mimeType];

  if (!extension) {
    throw new AppError("INVALID_PHOTO", "The uploaded image type is not supported for draft storage.", 400);
  }

  return extension;
}

export async function ensureGeneratedVersionDir({ categoryId, bookId, versionId }) {
  const versionDir = getVersionDir({ categoryId, bookId, versionId });
  await mkdir(versionDir, { recursive: true });
  await mkdir(path.join(versionDir, "character-data"), { recursive: true });
  return versionDir;
}

export async function ensureGeneratedDraftDir(draftId) {
  const validatedDraftId = validateDraftId(draftId);
  const draftDir = getDraftDir(validatedDraftId);
  await ensureGeneratedDraftsDir();
  await mkdir(draftDir, { recursive: true });
  return draftDir;
}

export async function saveCharacterDraft({
  draftId = buildCharacterDraftId(),
  categoryId,
  bookId,
  characterId,
  name,
  gender,
  age,
  referencePhotoBuffer,
  referencePhotoMimeType,
  amendedCharacterJson,
  warnings = []
}) {
  const validatedDraftId = validateDraftId(draftId);
  const validatedCharacterJson = validateStoredCharacterJson(amendedCharacterJson);
  const draftDir = await ensureGeneratedDraftDir(validatedDraftId);
  const photoExtension = getReferencePhotoExtension(referencePhotoMimeType);
  const referencePhotoFilename = `reference-photo.${photoExtension}`;
  const referencePhotoPath = `/generated/drafts/${validatedDraftId}/${referencePhotoFilename}`;

  await writeFile(path.join(draftDir, referencePhotoFilename), referencePhotoBuffer);
  await writeFile(getDraftCharacterJsonPath(validatedDraftId), JSON.stringify(validatedCharacterJson, null, 2), "utf8");
  await writeFile(
    getDraftManifestPath(validatedDraftId),
    JSON.stringify(
      {
        draftId: validatedDraftId,
        categoryId,
        bookId,
        characterId,
        name,
        gender,
        age,
        referencePhotoPath,
        referencePhotoMimeType,
        warnings
      },
      null,
      2
    ),
    "utf8"
  );

  return {
    draftId: validatedDraftId,
    referencePhotoPath,
    amendedCharacterJson: validatedCharacterJson
  };
}

export async function readCharacterDraft(draftId) {
  const validatedDraftId = validateDraftId(draftId);

  let manifestRaw;
  let characterJsonRaw;

  try {
    manifestRaw = await readFile(getDraftManifestPath(validatedDraftId), "utf8");
    characterJsonRaw = await readFile(getDraftCharacterJsonPath(validatedDraftId), "utf8");
  } catch {
    throw new AppError("INVALID_DRAFT", "The requested draft could not be found.", 404);
  }

  let manifest;
  let characterJson;

  try {
    manifest = JSON.parse(manifestRaw);
    characterJson = JSON.parse(characterJsonRaw);
  } catch {
    throw new AppError("INVALID_DRAFT", "The stored draft files are invalid JSON.", 500);
  }

  const validatedManifest = validateDraftManifest(manifest);
  const validatedCharacterJson = validateStoredCharacterJson(characterJson);
  const referencePhotoBuffer = await readPublicAsset(validatedManifest.referencePhotoPath);

  return {
    ...validatedManifest,
    amendedCharacterJson: validatedCharacterJson,
    referencePhotoBuffer
  };
}

export async function saveGeneratedCharacterVariant({
  categoryId,
  bookId,
  versionId,
  characterId,
  variantId,
  imageBase64
}) {
  const versionDir = await ensureGeneratedVersionDir({ categoryId, bookId, versionId });
  const characterDir = path.join(versionDir, slugify(characterId));
  await mkdir(characterDir, { recursive: true });

  const pngPath = path.join(characterDir, `${slugify(variantId)}.png`);
  await writeFile(pngPath, Buffer.from(imageBase64, "base64"));

  return `/generated/${slugify(categoryId)}/${slugify(bookId)}/${versionId}/${slugify(characterId)}/${slugify(variantId)}.png`;
}

export async function saveGeneratedCharacterMetadata({
  categoryId,
  bookId,
  versionId,
  characterId,
  amendedCharacterJson,
  variantCharacterJsons,
  selectedInputs
}) {
  const versionDir = await ensureGeneratedVersionDir({ categoryId, bookId, versionId });
  const jsonPath = path.join(versionDir, "character-data", `${slugify(characterId)}.json`);

  await writeFile(
    jsonPath,
    JSON.stringify(
      {
        categoryId,
        bookId,
        versionId,
        characterId,
        selectedInputs,
        amendedCharacterJson,
        variantCharacterJsons
      },
      null,
      2
    ),
    "utf8"
  );

  return `/generated/${slugify(categoryId)}/${slugify(bookId)}/${versionId}/character-data/${slugify(characterId)}.json`;
}

export async function saveGenerationManifest({
  categoryId,
  bookId,
  versionId,
  generatedCharacters,
  selectedInputs
}) {
  const versionDir = await ensureGeneratedVersionDir({ categoryId, bookId, versionId });
  const manifestPath = path.join(versionDir, "manifest.json");

  await writeFile(
    manifestPath,
    JSON.stringify(
      {
        categoryId,
        bookId,
        versionId,
        selectedInputs,
        generatedCharacters
      },
      null,
      2
    ),
    "utf8"
  );

  return `/generated/${slugify(categoryId)}/${slugify(bookId)}/${versionId}/manifest.json`;
}
