import { categoryDefinition } from "@/data/categories/dino-adventures/category";
import { bookDefinition } from "@/data/categories/dino-adventures/books/in-lumea-dinozaurilor/book";

const CATEGORIES = {
  [categoryDefinition.id]: categoryDefinition
};

const BOOKS = {
  [`${bookDefinition.categoryId}/${bookDefinition.bookId}`]: bookDefinition
};

function replaceTokens(template, tokens) {
  return String(template || "").replace(/\{(\w+)\}/g, (_, key) => {
    const value = tokens[key];
    return value == null ? "" : String(value);
  });
}

function getCharacterGenderKey(gender) {
  return gender === "female" ? "female" : "male";
}

function getTypographyStyle(typography, tokenName) {
  const token = typography?.textStyles?.[tokenName];

  if (!token) {
    return {};
  }

  const fontFamily = typography?.fonts?.[token.fontFamily] || token.fontFamily;

  return {
    "--text-font-family": fontFamily,
    "--text-font-weight": token.fontWeight,
    "--text-font-size": token.fontSize,
    "--text-line-height": token.lineHeight,
    "--text-letter-spacing": token.letterSpacing,
    "--text-text-transform": token.textTransform || "none",
    "--text-text-align": token.textAlign || "left",
    "--text-color": token.color || "currentColor",
    "--text-shadow": token.textShadow || "none"
  };
}

function normalizePosition(position = {}) {
  return {
    position: "absolute",
    ...position
  };
}

function resolveTextLayer(layer, context, typography) {
  const template =
    layer.contentByGender?.[getCharacterGenderKey(context.characterSelections.gender)] ||
    layer.contentTemplate ||
    "";

  const content = replaceTokens(template, context.tokens);
  const style = {
    ...normalizePosition(layer.position),
    ...getTypographyStyle(typography, layer.styleToken)
  };

  if (layer.options?.scaleWithNameLength) {
    const titleLength = (context.tokens.name || "").length;
    const nameScale = titleLength <= 7 ? 1 : Math.max(0.58, 1 - (titleLength - 7) * 0.045);
    style["--text-scale"] = String(nameScale);
  }

  return {
    id: layer.id,
    type: "text",
    content,
    style,
    options: layer.options || {}
  };
}

function resolveCharacterLayer(layer, context, book) {
  const genderKey = getCharacterGenderKey(context.characterSelections.gender);
  const generatedVariant = context.generatedCharacters?.[layer.characterId]?.variants?.[layer.variantId];
  const fallbackVariant = book.characters[layer.characterId]?.templateVariants?.[layer.variantId];
  const src = generatedVariant?.imagePath || fallbackVariant?.imageByGender?.[genderKey];

  return {
    id: layer.id,
    type: "character",
    alt: layer.alt || "",
    src,
    dimensions: layer.dimensions,
    style: normalizePosition(layer.position)
  };
}

export function getCategoryDefinition(categoryId) {
  return CATEGORIES[categoryId] || null;
}

export function getBookDefinition(categoryId, bookId) {
  return BOOKS[`${categoryId}/${bookId}`] || null;
}

export function getBookCharacter(book, characterId) {
  return book?.characters?.[characterId] || null;
}

export function getCharacterVariantImagePath({ categoryId, bookId, characterId, variantId, gender }) {
  const book = getBookDefinition(categoryId, bookId);
  const variant = book?.characters?.[characterId]?.templateVariants?.[variantId];
  return variant?.imageByGender?.[getCharacterGenderKey(gender)] || null;
}

export function getCharacterVariantDefinition({ categoryId, bookId, characterId, variantId }) {
  const book = getBookDefinition(categoryId, bookId);
  return book?.characters?.[characterId]?.templateVariants?.[variantId] || null;
}

export function getCharacterVariantDescriptor({ categoryId, bookId, characterId, variantId, gender }) {
  const variant = getCharacterVariantDefinition({ categoryId, bookId, characterId, variantId });
  return structuredClone(variant?.descriptiveJsonByGender?.[getCharacterGenderKey(gender)] || null);
}

export function getCharacterGenerationTemplateKey({ categoryId, bookId, characterId, gender }) {
  const book = getBookDefinition(categoryId, bookId);
  const character = getBookCharacter(book, characterId);
  return character?.templateModelByGender?.[getCharacterGenderKey(gender)] || null;
}

export function resolveSpreadViewModel(spreadDefinition, context) {
  const book = getBookDefinition(context.categoryId, context.bookId);

  return {
    id: spreadDefinition.id,
    background: spreadDefinition.background,
    layers: spreadDefinition.layers.map((layer) => {
      if (layer.type === "text") {
        return resolveTextLayer(layer, context, book.typography);
      }

      if (layer.type === "character") {
        return resolveCharacterLayer(layer, context, book);
      }

      return null;
    }).filter(Boolean)
  };
}

export function resolveBookPreview({ categoryId, bookId, characterSelections, generatedCharacters }) {
  const book = getBookDefinition(categoryId, bookId);

  if (!book) {
    return null;
  }

  const tokens = {
    name: characterSelections.name?.trim() || "Marian",
    age: characterSelections.age,
    gender: characterSelections.gender
  };

  const context = {
    categoryId,
    bookId,
    tokens,
    characterSelections,
    generatedCharacters
  };

  return {
    categoryId,
    bookId,
    title: book.title,
    theme: book.theme,
    typography: book.typography,
    characters: book.characters,
    spreads: book.spreads.map((spread) => resolveSpreadViewModel(spread, context))
  };
}
