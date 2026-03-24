import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const GENERATED_DIR = path.join(process.cwd(), "public", "generated");

export async function ensureGeneratedDir() {
  await mkdir(GENERATED_DIR, { recursive: true });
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
  const timestamp = Date.now();
  return String(timestamp);
}

function getVersionDir({ categoryId, bookId, versionId }) {
  return path.join(GENERATED_DIR, slugify(categoryId), slugify(bookId), versionId);
}

export async function ensureGeneratedVersionDir({ categoryId, bookId, versionId }) {
  const versionDir = getVersionDir({ categoryId, bookId, versionId });
  await mkdir(versionDir, { recursive: true });
  await mkdir(path.join(versionDir, "character-data"), { recursive: true });
  return versionDir;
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
