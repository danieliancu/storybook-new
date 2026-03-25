import sharp from "sharp";
import OpenAI, { toFile } from "openai";
import path from "node:path";

import { AppError } from "@/lib/app-error";
import { getFeatureExtractionSchema, validateStoredCharacterJson } from "@/lib/character-schema";
import { getTemplateByGender } from "@/lib/character-templates";
import {
  buildGeneratedVersionId,
  readPublicAsset,
  saveGeneratedCharacterMetadata,
  saveGeneratedCharacterVariant,
  saveGenerationManifest
} from "@/lib/files";
import {
  getBookDefinition,
  getCharacterGenerationTemplateKey,
  getCharacterVariantDescriptor
} from "@/lib/storybook";

const apiKey = process.env.OPENAI_API_KEY;

export const openai = apiKey ? new OpenAI({ apiKey }) : null;

export const extractionModel = process.env.OPENAI_TEXT_MODEL || "gpt-5.4-mini";
export const extractionFallbackModel = process.env.OPENAI_TEXT_MODEL_FALLBACK || "gpt-5.4";
export const imageModel = process.env.OPENAI_IMAGE_MODEL || "gpt-image-1.5";
const OUTPUT_WIDTH = 357;
const OUTPUT_HEIGHT = 508;
const MASK_REFERENCE_WIDTH = 357;
const MASK_REFERENCE_HEIGHT = 508;
const MIN_TOP_PADDING_RATIO = 0.03;
const MIN_SUBJECT_HEIGHT_RATIO = 0.82;
const MIN_SUBJECT_WIDTH_RATIO = 0.72;
const MAX_GENERATION_ATTEMPTS = 2;
const GLASSES_MASKS = {
  male: [
    { type: "ellipse", cx: 126, cy: 133, rx: 47, ry: 41 },
    { type: "ellipse", cx: 213, cy: 136, rx: 47, ry: 41 },
    { type: "rect", x: 123, y: 126, width: 92, height: 20, rx: 8 },
    { type: "rect", x: 69, y: 126, width: 52, height: 16, rx: 8 }
  ],
  female: [
    { type: "ellipse", cx: 126, cy: 128, rx: 48, ry: 42 },
    { type: "ellipse", cx: 213, cy: 131, rx: 48, ry: 42 },
    { type: "rect", x: 123, y: 121, width: 92, height: 20, rx: 8 },
    { type: "rect", x: 67, y: 121, width: 55, height: 16, rx: 8 }
  ]
};

function requireOpenAI() {
  if (!openai) {
    throw new AppError("OPENAI_NOT_CONFIGURED", "OPENAI_API_KEY is missing. Configure it in .env.local.", 500);
  }

  return openai;
}

function dataUrlFromBuffer(buffer, mimeType) {
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

function getResponseText(response) {
  if (response.output_text) {
    return response.output_text;
  }

  const firstMessage = response.output?.find((item) => item.type === "message");
  const firstText = firstMessage?.content?.find((content) => content.type === "output_text");

  return firstText?.text || "";
}

function parseFeatureExtractionResponse(text) {
  if (!text) {
    throw new AppError("EXTRACTION_FAILED", "OpenAI returned no content for feature extraction.", 502);
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new AppError("EXTRACTION_FAILED", "OpenAI returned an invalid JSON response.", 502);
  }
}

function buildFeatureExtractionPrompt({ name, gender, age, template }) {
  return [
    `Child name: ${name}`,
    `Gender: ${gender}`,
    `Age: ${age}`,
    "",
    "You are analyzing an uploaded child photo to personalize a pre-existing cartoon character template.",
    "Return strict JSON only.",
    "If the face is not clearly visible, set face_visible to false and add a warning.",
    "Preserve the original template for any feature that cannot be determined with confidence from the photo.",
    "The uploaded photo is the source of truth for glasses. Never keep glasses just because the template has them.",
    "If glasses are absent, occluded, or uncertain in the uploaded photo, set glasses.present to false.",
    "Only infer these editable features:",
    "- main_subject.facial_expression",
    "- main_subject.face_details.shape",
    "- main_subject.face_details.skin_tone",
    "- main_subject.face_details.nose",
    "- main_subject.face_details.cheeks",
    "- all of main_subject.eye_details",
    "- all of main_subject.hair",
    "- glasses accessory presence/details only if clearly visible",
    "",
    "Do not change pose, clothes, magnifying glass, overall style, or composition.",
    "",
    "Current template JSON:",
    JSON.stringify(template, null, 2)
  ].join("\n");
}

function mergeDetectedFeaturesIntoTemplate(template, detectedFeatures) {
  const amendedCharacterJson = structuredClone(template);
  const subject = amendedCharacterJson.main_subject;
  const glassesAccessory = subject.accessories.find((item) => item.type === "glasses");
  const magnifyingAccessory = subject.accessories.find((item) => item.type === "magnifying_glass");

  subject.facial_expression = detectedFeatures.facial_expression || subject.facial_expression;
  subject.face_details.shape = detectedFeatures.face_details.shape || subject.face_details.shape;
  subject.face_details.skin_tone = detectedFeatures.face_details.skin_tone || subject.face_details.skin_tone;
  subject.face_details.nose = detectedFeatures.face_details.nose || subject.face_details.nose;
  subject.face_details.cheeks = detectedFeatures.face_details.cheeks || subject.face_details.cheeks;

  subject.eye_details = {
    ...subject.eye_details,
    ...detectedFeatures.eye_details
  };

  subject.hair = {
    ...subject.hair,
    ...detectedFeatures.hair
  };

  if (detectedFeatures.glasses.present && detectedFeatures.glasses.confidence === "high") {
    const nextGlasses = {
      type: "glasses",
      style: detectedFeatures.glasses.style || glassesAccessory?.style || "large round frames",
      color: detectedFeatures.glasses.color || glassesAccessory?.color || "dark gray",
      fit: detectedFeatures.glasses.fit || glassesAccessory?.fit || "slightly oversized for cute effect"
    };

    subject.accessories = [nextGlasses, magnifyingAccessory].filter(Boolean);
  } else {
    subject.accessories = [magnifyingAccessory].filter(Boolean);
  }

  return validateStoredCharacterJson(amendedCharacterJson);
}

function applyIdentityToVariantTemplate(variantTemplate, identityCharacterJson) {
  const nextTemplate = structuredClone(variantTemplate);
  const nextSubject = nextTemplate.main_subject;
  const identitySubject = identityCharacterJson.main_subject;
  const identityGlasses = identitySubject.accessories.find((item) => item.type === "glasses");
  const nextAccessories = [];

  nextSubject.facial_expression = identitySubject.facial_expression || nextSubject.facial_expression;
  nextSubject.face_details = {
    ...nextSubject.face_details,
    ...identitySubject.face_details
  };
  nextSubject.eye_details = {
    ...nextSubject.eye_details,
    ...identitySubject.eye_details
  };
  nextSubject.hair = {
    ...nextSubject.hair,
    ...identitySubject.hair
  };

  if (identityGlasses) {
    nextAccessories.push({
      ...identityGlasses
    });
  }

  for (const accessory of nextSubject.accessories) {
    if (accessory.type !== "glasses") {
      nextAccessories.push(accessory);
    }
  }

  nextSubject.accessories = nextAccessories;

  return validateStoredCharacterJson(nextTemplate);
}

async function normalizeGeneratedImage(imageBase64, output = {}) {
  const outputWidth = output.width || OUTPUT_WIDTH;
  const outputHeight = output.height || OUTPUT_HEIGHT;
  const subjectMaxWidth = Math.round(outputWidth * (output.subjectMaxWidthRatio || 0.96));
  const subjectMaxHeight = Math.round(outputHeight * (output.subjectMaxHeightRatio || 0.96));
  const anchor = output.anchor || "center";
  const targetBounds = output.targetBounds || null;
  const normalizedSource = sharp(Buffer.from(imageBase64, "base64")).png();
  const trimmedBuffer = await normalizedSource
    .trim()
    .png()
    .toBuffer()
    .catch(async () => normalizedSource.toBuffer());

  const resizedSubject = await sharp(trimmedBuffer)
    .resize(targetBounds?.width || subjectMaxWidth, targetBounds?.height || subjectMaxHeight, {
      fit: "inside",
      withoutEnlargement: false
    })
    .png()
    .toBuffer();

  const subjectMetadata = await sharp(resizedSubject).metadata();
  const left = targetBounds
    ? Math.max(0, Math.round(targetBounds.left + (targetBounds.width - (subjectMetadata.width || targetBounds.width)) / 2))
    : Math.max(0, Math.round((outputWidth - (subjectMetadata.width || outputWidth)) / 2));
  const top = targetBounds
    ? anchor === "bottom"
      ? Math.max(0, Math.round(targetBounds.top + targetBounds.height - (subjectMetadata.height || targetBounds.height)))
      : Math.max(0, Math.round(targetBounds.top + (targetBounds.height - (subjectMetadata.height || targetBounds.height)) / 2))
    : anchor === "bottom"
      ? Math.max(0, outputHeight - (subjectMetadata.height || outputHeight))
      : Math.max(0, Math.round((outputHeight - (subjectMetadata.height || outputHeight)) / 2));

  const normalizedBuffer = await sharp({
    create: {
      width: outputWidth,
      height: outputHeight,
      channels: 4,
      background: {
        r: 0,
        g: 0,
        b: 0,
        alpha: 0
      }
    }
  })
    .composite([
      {
        input: resizedSubject,
        left,
        top
      }
    ])
    .png()
    .toBuffer();

  return normalizedBuffer.toString("base64");
}

function hasGlassesAccessory(amendedCharacterJson) {
  return amendedCharacterJson.main_subject.accessories.some((item) => item.type === "glasses");
}

function scaleMaskShapes(shapes, widthScale, heightScale) {
  return shapes.map((shape) => {
    if (shape.type === "ellipse") {
      return {
        ...shape,
        cx: shape.cx * widthScale,
        cy: shape.cy * heightScale,
        rx: shape.rx * widthScale,
        ry: shape.ry * heightScale
      };
    }

    return {
      ...shape,
      x: shape.x * widthScale,
      y: shape.y * heightScale,
      width: shape.width * widthScale,
      height: shape.height * heightScale,
      rx: shape.rx * widthScale
    };
  });
}

async function getImageDimensions(buffer) {
  const metadata = await sharp(buffer).metadata();

  if (!metadata.width || !metadata.height) {
    throw new AppError("INVALID_TEMPLATE", "Could not determine template image dimensions.", 500);
  }

  return {
    width: metadata.width,
    height: metadata.height
  };
}

async function getOpaqueBounds(buffer) {
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  let minX = info.width;
  let minY = info.height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const alpha = data[(y * info.width + x) * 4 + 3];

      if (alpha <= 8) {
        continue;
      }

      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < 0 || maxY < 0) {
    return {
      left: 0,
      top: 0,
      width: info.width,
      height: info.height
    };
  }

  return {
    left: minX,
    top: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1
  };
}

function getGenerationSize(output = {}) {
  const outputWidth = output.width || OUTPUT_WIDTH;
  const outputHeight = output.height || OUTPUT_HEIGHT;

  return outputHeight > outputWidth ? "1024x1536" : "1024x1024";
}

function getCompositionRequirements(output = {}, expectedBounds = null) {
  const outputWidth = output.width || OUTPUT_WIDTH;
  const outputHeight = output.height || OUTPUT_HEIGHT;
  const minTopPaddingRatio = output.minTopPaddingRatio ?? MIN_TOP_PADDING_RATIO;
  const minSubjectHeightRatio = output.minSubjectHeightRatio ?? MIN_SUBJECT_HEIGHT_RATIO;
  const minSubjectWidthRatio = output.minSubjectWidthRatio ?? MIN_SUBJECT_WIDTH_RATIO;

  return {
    minTopPadding: expectedBounds
      ? Math.min(Math.floor(outputHeight * minTopPaddingRatio), expectedBounds.top)
      : Math.floor(outputHeight * minTopPaddingRatio),
    minSubjectHeight: Math.floor(outputHeight * minSubjectHeightRatio),
    minSubjectWidth: Math.floor(outputWidth * minSubjectWidthRatio)
  };
}

async function validateGeneratedImageBounds(imageBase64, output = {}, expectedBounds = null) {
  const bounds = await getOpaqueBounds(Buffer.from(imageBase64, "base64"));
  const { minTopPadding, minSubjectHeight, minSubjectWidth } = getCompositionRequirements(output, expectedBounds);

  if (bounds.top < minTopPadding) {
    throw new AppError(
      "INVALID_GENERATED_COMPOSITION",
      `Generated image is cropped too close to the top edge. Expected at least ${minTopPadding}px top padding, received ${bounds.top}px.`,
      502
    );
  }

  if (bounds.height < minSubjectHeight) {
    throw new AppError(
      "INVALID_GENERATED_COMPOSITION",
      `Generated image subject is too short for the target canvas. Expected at least ${minSubjectHeight}px height, received ${bounds.height}px.`,
      502
    );
  }

  if (bounds.width < minSubjectWidth) {
    throw new AppError(
      "INVALID_GENERATED_COMPOSITION",
      `Generated image subject is too narrow for the target canvas. Expected at least ${minSubjectWidth}px width, received ${bounds.width}px.`,
      502
    );
  }
}

function buildCompositionRetryInstruction(error) {
  if (!error || error.code !== "INVALID_GENERATED_COMPOSITION") {
    return "";
  }

  if (error.message.includes("too narrow")) {
    return "Retry correction: make the character silhouette visibly wider and closer to the template width. Broaden the torso and limb spacing naturally, while keeping the whole body fully visible.";
  }

  if (error.message.includes("too short")) {
    return "Retry correction: increase the character scale vertically so the full body occupies more of the canvas height, without cropping the head or feet.";
  }

  if (error.message.includes("top edge")) {
    return "Retry correction: leave a little more transparent space above the head and keep the full body lower in frame.";
  }

  return "Retry correction: match the template framing more closely while keeping the full body clearly visible.";
}

function isSexualSafetyRejection(error) {
  const message = error instanceof Error ? error.message : String(error || "");
  return message.includes("safety_violations=[sexual]");
}

function buildSafetyRejectionError(error) {
  return new AppError(
    "REFERENCE_PHOTO_REJECTED_BY_SAFETY",
    "The reference photo was rejected by the image safety system. This usually happens when the photo or prompt looks too similar to sensitive child-photo editing. Try a neutral portrait photo with everyday clothing, plain background, and no swimwear, pool context, or tight sports gear.",
    422,
    {
      providerMessage: error instanceof Error ? error.message : String(error || "")
    }
  );
}

async function createNoGlassesMask(gender, width, height) {
  const shapes = GLASSES_MASKS[gender] || GLASSES_MASKS.male;
  const scaledShapes = scaleMaskShapes(shapes, width / MASK_REFERENCE_WIDTH, height / MASK_REFERENCE_HEIGHT);
  const maskSvg = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      ${scaledShapes
        .map((shape) => {
          if (shape.type === "ellipse") {
            return `<ellipse cx="${shape.cx}" cy="${shape.cy}" rx="${shape.rx}" ry="${shape.ry}" fill="#000000" />`;
          }

          return `<rect x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" rx="${shape.rx}" fill="#000000" />`;
        })
        .join("")}
    </svg>
  `;

  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: {
        r: 255,
        g: 255,
        b: 255,
        alpha: 1
      }
    }
  })
    .composite([
      {
        input: Buffer.from(maskSvg),
        blend: "dest-out"
      }
    ])
    .png()
    .toBuffer();
}

async function runFeatureExtraction(model, payload) {
  const client = requireOpenAI();
  const response = await client.responses.create({
    model,
    input: [
      {
        role: "system",
        content: [
          {
            type: "input_text",
            text: "You analyze one child portrait photo and return strict JSON matching the requested schema."
          }
        ]
      },
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: buildFeatureExtractionPrompt(payload)
          },
          {
            type: "input_image",
            image_url: payload.photoDataUrl,
            detail: "high"
          }
        ]
      }
    ],
    text: {
      format: {
        type: "json_schema",
        name: "character_feature_extraction",
        strict: true,
        schema: getFeatureExtractionSchema()
      }
    },
    max_output_tokens: 900
  });

  return parseFeatureExtractionResponse(getResponseText(response));
}

function buildImagePrompt({ name, gender, age, amendedCharacterJson, generationProfile, output, templateBounds, retryInstruction = "" }) {
  const requiresNoGlasses = !hasGlassesAccessory(amendedCharacterJson);
  const hasMagnifyingGlass = amendedCharacterJson.main_subject.accessories.some((item) => item.type === "magnifying_glass");

  return [
    `Create one safe storybook explorer character named ${name}.`,
    "Use the first input image as the composition and style template.",
    "Use the second input image only as an identity reference for face shape, hair, and glasses.",
    "Ignore the clothing, body proportions, skin exposure level, pose, and background in the reference photo.",
    "Keep the final result as a 3D cartoon, soft shading, Pixar-like illustration.",
    `The character should read as a ${gender} young child around ${age} years old in a fully clothed, age-appropriate storybook style.`,
    "This is a non-sexual, age-appropriate illustration with no mature themes.",
    "Keep transparent background, no scene background, no extra objects.",
    "Follow the pose, silhouette, clothing, accessories, and composition described by the variant template and its JSON descriptor.",
    "Do not zoom in, crop the character, or switch to a close-up portrait.",
    "Keep the complete character visible within frame.",
    templateBounds
      ? `Match the template subject footprint as closely as possible: around ${templateBounds.width}px wide by ${templateBounds.height}px tall within a ${output?.width || OUTPUT_WIDTH}x${output?.height || OUTPUT_HEIGHT} canvas.`
      : "",
    "Preserve the original template framing and scale as closely as possible.",
    "Match the face identity with moderate stylization, not photorealism.",
    requiresNoGlasses ? "Do not include glasses." : "Keep glasses only if they are explicitly present in the resolved character JSON.",
    hasMagnifyingGlass
      ? "Keep the magnifying glass only because it exists in the resolved character JSON."
      : "Do not add a magnifying glass, props, or raised-arm gesture unless explicitly present in the resolved character JSON.",
    "Adapt only the facial features, eyes, hair, and glasses according to this amended character JSON:",
    JSON.stringify(amendedCharacterJson, null, 2),
    generationProfile
      ? "Apply this variant-specific composition profile for the current spread:"
      : "",
    generationProfile ? JSON.stringify(generationProfile, null, 2) : "",
    retryInstruction,
    "Output one PNG with transparency."
  ].filter(Boolean).join("\n");
}

export async function extractCharacterFeaturesFromPhoto({ categoryId, bookId, characterId, name, gender, age, photoBuffer, photoMimeType }) {
  const templateKey = getCharacterGenerationTemplateKey({ categoryId, bookId, characterId, gender });
  const template = getTemplateByGender(templateKey || gender);
  const photoDataUrl = dataUrlFromBuffer(photoBuffer, photoMimeType);

  let extractionResult;

  try {
    extractionResult = await runFeatureExtraction(extractionModel, {
      name,
      gender,
      age,
      template,
      photoDataUrl
    });
  } catch (error) {
    try {
      extractionResult = await runFeatureExtraction(extractionFallbackModel, {
        name,
        gender,
        age,
        template,
        photoDataUrl
      });
    } catch {
      throw error;
    }
  }

  if (!extractionResult.face_visible) {
    throw new AppError(
      "FACE_NOT_DETECTABLE",
      "The uploaded photo does not contain a clear enough face for personalization.",
      422,
      extractionResult.warnings
    );
  }

  const amendedCharacterJson = mergeDetectedFeaturesIntoTemplate(template, extractionResult.detected_features);

  return {
    templateType: templateKey || gender,
    amendedCharacterJson,
    detectedFeatures: extractionResult.detected_features,
    warnings: extractionResult.warnings || []
  };
}

function parseReferencePhotoDataUrl(referencePhotoDataUrl) {
  const matches = /^data:(.+);base64,(.+)$/.exec(referencePhotoDataUrl || "");

  if (!matches) {
    throw new AppError("INVALID_PHOTO", "The reference photo is not in a valid data URL format.", 400);
  }

  return {
    mimeType: matches[1],
    buffer: Buffer.from(matches[2], "base64")
  };
}

export async function generateCharacterImageFromTemplate({
  name,
  gender,
  age,
  templateImagePath,
  output,
  generationProfile,
  amendedCharacterJson,
  referencePhotoBuffer,
  referencePhotoMimeType
}) {
  const client = requireOpenAI();

  if (!referencePhotoBuffer || !referencePhotoMimeType) {
    throw new AppError("INVALID_PHOTO", "The reference photo is required to generate the image.", 400);
  }

  const templateBuffer = await readPublicAsset(templateImagePath);
  const templateDimensions = await getImageDimensions(templateBuffer);
  const templateBounds = await getOpaqueBounds(templateBuffer);
  const templateUpload = await toFile(templateBuffer, path.basename(templateImagePath), { type: "image/webp" });
  const referenceUpload = await toFile(referencePhotoBuffer, "reference-photo", { type: referencePhotoMimeType });
  const needsNoGlassesMask = !hasGlassesAccessory(amendedCharacterJson);
  const noGlassesMaskUpload = needsNoGlassesMask
    ? await createNoGlassesMask(gender, templateDimensions.width, templateDimensions.height).then((buffer) =>
        toFile(buffer, `${gender}-no-glasses-mask.png`, { type: "image/png" })
      )
    : null;
  let compositionError = null;

  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
    let response;

    try {
      response = await client.images.edit({
        model: imageModel,
        image: [templateUpload, referenceUpload],
        prompt: buildImagePrompt({
          name,
          gender,
          age,
          amendedCharacterJson,
          generationProfile,
          output,
          templateBounds,
          retryInstruction: attempt === 0 ? "" : buildCompositionRetryInstruction(compositionError)
        }),
        background: "transparent",
        mask: noGlassesMaskUpload || undefined,
        output_format: "png",
        quality: "medium",
        size: getGenerationSize(output)
      });
    } catch (error) {
      if (isSexualSafetyRejection(error)) {
        throw buildSafetyRejectionError(error);
      }

      throw new AppError("GENERATION_FAILED", error.message || "OpenAI could not generate the final image.", 502);
    }

    const imageBase64 = response.data?.[0]?.b64_json;

    if (!imageBase64) {
      throw new AppError("GENERATION_FAILED", "OpenAI did not return a generated image.", 502);
    }

    const normalizedImageBase64 = await normalizeGeneratedImage(imageBase64, {
      ...output,
      targetBounds: output?.targetBounds || templateBounds
    });

    try {
      await validateGeneratedImageBounds(normalizedImageBase64, output, output?.targetBounds || templateBounds);

      return {
        imageBase64: normalizedImageBase64,
        amendedCharacterJson,
        name,
        gender
      };
    } catch (error) {
      if (!(error instanceof AppError) || error.code !== "INVALID_GENERATED_COMPOSITION" || attempt === MAX_GENERATION_ATTEMPTS - 1) {
        throw error;
      }

      compositionError = error;
    }
  }

  throw compositionError || new AppError("GENERATION_FAILED", "OpenAI could not generate a valid image.", 502);
}

export function parseReferencePhotoFromDataUrl(referencePhotoDataUrl) {
  return parseReferencePhotoDataUrl(referencePhotoDataUrl);
}

export async function generateCharacterVariantsForBook({
  categoryId,
  bookId,
  characterId,
  name,
  gender,
  age,
  amendedCharacterJson,
  referencePhotoBuffer,
  referencePhotoMimeType
}) {
  const book = getBookDefinition(categoryId, bookId);
  const character = book?.characters?.[characterId];

  if (!book || !character) {
    throw new AppError("INVALID_BOOK", "The selected book or character could not be resolved for generation.", 400);
  }

  const versionId = buildGeneratedVersionId();
  const generatedCharacters = {
    [characterId]: {
      variants: {}
    }
  };
  const variantCharacterJsons = {};

  for (const [variantId, variant] of Object.entries(character.templateVariants)) {
    const templateImagePath = variant.imageByGender[gender];
    const generationProfile = variant.generationProfileByGender?.[gender] || null;
    const variantDescriptor = getCharacterVariantDescriptor({
      categoryId,
      bookId,
      characterId,
      variantId,
      gender
    });
    const resolvedVariantCharacterJson = variantDescriptor
      ? applyIdentityToVariantTemplate(variantDescriptor, amendedCharacterJson)
      : amendedCharacterJson;
    const generated = await generateCharacterImageFromTemplate({
      name,
      gender,
      age,
      templateImagePath,
      output: variant.output,
      generationProfile,
      amendedCharacterJson: resolvedVariantCharacterJson,
      referencePhotoBuffer,
      referencePhotoMimeType
    });
    variantCharacterJsons[variantId] = resolvedVariantCharacterJson;

    const imagePath = await saveGeneratedCharacterVariant({
      categoryId,
      bookId,
      versionId,
      characterId,
      variantId,
      imageBase64: generated.imageBase64
    });

    generatedCharacters[characterId].variants[variantId] = {
      imagePath
    };
  }

  const generatedJsonPath = await saveGeneratedCharacterMetadata({
    categoryId,
    bookId,
    versionId,
    characterId,
    amendedCharacterJson,
    variantCharacterJsons,
    selectedInputs: {
      name,
      gender,
      age
    }
  });

  await saveGenerationManifest({
    categoryId,
    bookId,
    versionId,
    generatedCharacters,
    selectedInputs: {
      name,
      gender,
      age
    }
  });

  return {
    versionId,
    generatedCharacters,
    generatedJsonPath
  };
}
