import { z } from "zod";

import { AppError } from "@/lib/app-error";

const stringField = z.string().trim().min(1);

const stringOrStringArrayField = z.union([stringField, z.array(stringField).min(1)]);

const accessorySchema = z.object({
  type: stringField
}).catchall(z.unknown());

const backgroundSchema = z.object({
  type: stringField,
  description: stringField.optional(),
  pattern: stringField.optional()
}).strict();

const faceDetailsSchema = z.object({
  shape: stringField,
  skin_tone: stringField,
  nose: stringField,
  cheeks: stringField,
  mouth: stringField
}).strict();

const eyeDetailsSchema = z.object({
  size: stringField,
  color: stringField,
  style: stringField
}).strict();

const hairDetailsSchema = z.object({
  color: stringField,
  style: stringField,
  texture: stringField
}).strict();

const mainSubjectSchema = z.object({
  type: stringField,
  gender: stringField,
  age_range: stringField,
  pose: stringField,
  facial_expression: stringField,
  face_details: faceDetailsSchema,
  eye_details: eyeDetailsSchema,
  hair: hairDetailsSchema,
  accessories: z.array(accessorySchema),
  gaze_direction: stringField.optional()
}).strict();

const clothingPieceSchema = z.object({
  type: stringField,
  color: stringField.optional(),
  pattern: stringField.optional(),
  fit: stringField.optional(),
  style: stringField.optional(),
  details: stringOrStringArrayField.optional(),
  length: stringField.optional()
}).strict();

const lightingSchema = z.object({
  type: stringField,
  intensity: stringField.optional(),
  shadows: stringField.optional(),
  highlights: stringField.optional(),
  direction: stringField.optional()
}).strict();

const proportionsSchema = z.object({
  head_to_body_ratio: stringField,
  limbs: stringField,
  overall_style: stringField
}).strict();

const clothingSchema = z.object({
  top: clothingPieceSchema,
  bottom: clothingPieceSchema,
  footwear: clothingPieceSchema
}).strict();

const fullCharacterSchema = z.object({
  image_type: stringField,
  category: stringField,
  style: stringField,
  aspect_ratio: stringField.optional(),
  background: backgroundSchema,
  main_subject: mainSubjectSchema,
  clothing: clothingSchema.optional(),
  proportions: proportionsSchema.optional(),
  lighting: lightingSchema.optional(),
  mood: stringField.optional(),
  theme: stringField.optional(),
  render_quality: stringField.optional()
}).strict();

const editableGlassesSchema = z.object({
  present: z.boolean(),
  style: stringField.optional(),
  color: stringField.optional(),
  fit: stringField.optional()
}).strict();

const characterEditsSchema = z.object({
  facial_expression: stringField.optional(),
  face_details: z.object({
    shape: stringField.optional(),
    skin_tone: stringField.optional(),
    nose: stringField.optional(),
    cheeks: stringField.optional()
  }).strict().optional(),
  eye_details: z.object({
    size: stringField.optional(),
    color: stringField.optional(),
    style: stringField.optional()
  }).strict().optional(),
  hair: z.object({
    color: stringField.optional(),
    style: stringField.optional(),
    texture: stringField.optional()
  }).strict().optional(),
  glasses: editableGlassesSchema.optional()
}).strict();

function formatZodError(error) {
  return error.issues
    .map((issue) => {
      const issuePath = issue.path.length ? issue.path.join(".") : "payload";
      return `${issuePath}: ${issue.message}`;
    })
    .join("; ");
}

function validateWithSchema(schema, payload, code, message, status) {
  const result = schema.safeParse(payload);

  if (!result.success) {
    throw new AppError(code, `${message} ${formatZodError(result.error)}`, status);
  }

  return result.data;
}

export function validateStoredCharacterJson(characterJson) {
  return validateWithSchema(
    fullCharacterSchema,
    characterJson,
    "INVALID_CHARACTER_JSON",
    "The stored character JSON payload is invalid.",
    500
  );
}

export function validateCharacterJson(characterJson) {
  return validateStoredCharacterJson(characterJson);
}

export function validateCharacterEdits(characterEdits) {
  if (characterEdits == null) {
    return null;
  }

  return validateWithSchema(
    characterEditsSchema,
    characterEdits,
    "INVALID_CHARACTER_EDITS",
    "The submitted character edits are invalid.",
    400
  );
}

export function applyAllowedCharacterEdits(characterJson, characterEdits) {
  const validatedCharacterJson = validateStoredCharacterJson(characterJson);
  const validatedCharacterEdits = validateCharacterEdits(characterEdits);

  if (!validatedCharacterEdits) {
    return validatedCharacterJson;
  }

  const nextCharacterJson = structuredClone(validatedCharacterJson);
  const nextSubject = nextCharacterJson.main_subject;

  if (validatedCharacterEdits.facial_expression) {
    nextSubject.facial_expression = validatedCharacterEdits.facial_expression;
  }

  if (validatedCharacterEdits.face_details) {
    nextSubject.face_details = {
      ...nextSubject.face_details,
      ...validatedCharacterEdits.face_details
    };
  }

  if (validatedCharacterEdits.eye_details) {
    nextSubject.eye_details = {
      ...nextSubject.eye_details,
      ...validatedCharacterEdits.eye_details
    };
  }

  if (validatedCharacterEdits.hair) {
    nextSubject.hair = {
      ...nextSubject.hair,
      ...validatedCharacterEdits.hair
    };
  }

  if (validatedCharacterEdits.glasses) {
    const currentAccessories = nextSubject.accessories.filter((item) => item.type !== "glasses");

    if (validatedCharacterEdits.glasses.present) {
      currentAccessories.unshift({
        type: "glasses",
        style: validatedCharacterEdits.glasses.style || "large round frames",
        color: validatedCharacterEdits.glasses.color || "dark gray",
        fit: validatedCharacterEdits.glasses.fit || "slightly oversized for cute effect"
      });
    }

    nextSubject.accessories = currentAccessories;
  }

  return validateStoredCharacterJson(nextCharacterJson);
}

export function getFeatureExtractionSchema() {
  return {
    type: "object",
    additionalProperties: false,
    required: ["face_visible", "warnings", "detected_features"],
    properties: {
      face_visible: { type: "boolean" },
      warnings: {
        type: "array",
        items: { type: "string" }
      },
      detected_features: {
        type: "object",
        additionalProperties: false,
        required: [
          "facial_expression",
          "face_details",
          "eye_details",
          "hair",
          "glasses"
        ],
        properties: {
          facial_expression: { type: "string" },
          face_details: {
            type: "object",
            additionalProperties: false,
            required: ["shape", "skin_tone", "nose", "cheeks"],
            properties: {
              shape: { type: "string" },
              skin_tone: { type: "string" },
              nose: { type: "string" },
              cheeks: { type: "string" }
            }
          },
          eye_details: {
            type: "object",
            additionalProperties: false,
            required: ["size", "color", "style"],
            properties: {
              size: { type: "string" },
              color: { type: "string" },
              style: { type: "string" }
            }
          },
          hair: {
            type: "object",
            additionalProperties: false,
            required: ["color", "style", "texture"],
            properties: {
              color: { type: "string" },
              style: { type: "string" },
              texture: { type: "string" }
            }
          },
          glasses: {
            type: "object",
            additionalProperties: false,
            required: ["present", "confidence", "style", "color", "fit"],
            properties: {
              present: { type: "boolean" },
              confidence: {
                type: "string",
                enum: ["low", "medium", "high"]
              },
              style: { type: "string" },
              color: { type: "string" },
              fit: { type: "string" }
            }
          }
        }
      }
    }
  };
}

export function getDraftManifestSchema() {
  return z.object({
    draftId: stringField,
    categoryId: stringField,
    bookId: stringField,
    characterId: stringField,
    name: stringField,
    gender: z.enum(["male", "female"]),
    age: z.number().int().min(1).max(12),
    referencePhotoPath: stringField,
    referencePhotoMimeType: stringField,
    warnings: z.array(stringField)
  }).strict();
}

export function validateDraftManifest(draftManifest) {
  return validateWithSchema(
    getDraftManifestSchema(),
    draftManifest,
    "INVALID_DRAFT",
    "The stored draft manifest is invalid.",
    500
  );
}

export function getGenerationRequestSchema() {
  return z.object({
    draftId: stringField,
    userEdits: characterEditsSchema.optional()
  }).strict();
}
