import { AppError } from "@/lib/app-error";

function isString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateCharacterJson(characterJson) {
  if (!isObject(characterJson)) {
    throw new AppError("EXTRACTION_FAILED", "The character JSON payload is invalid.", 502);
  }

  const subject = characterJson.main_subject;

  if (!isObject(subject) || !isString(subject.gender) || !isString(subject.facial_expression)) {
    throw new AppError("EXTRACTION_FAILED", "The character JSON payload is missing required fields.", 502);
  }

  if (!isObject(subject.face_details) || !isObject(subject.eye_details) || !isObject(subject.hair)) {
    throw new AppError("EXTRACTION_FAILED", "The AI-returned facial structure is incomplete.", 502);
  }

  const faceDetails = subject.face_details;
  const eyeDetails = subject.eye_details;
  const hair = subject.hair;
  const accessories = subject.accessories;

  if (
    !isString(faceDetails.shape) ||
    !isString(faceDetails.skin_tone) ||
    !isString(faceDetails.nose) ||
    !isString(faceDetails.cheeks) ||
    !isString(faceDetails.mouth) ||
    !isString(eyeDetails.size) ||
    !isString(eyeDetails.color) ||
    !isString(eyeDetails.style) ||
    !isString(hair.color) ||
    !isString(hair.style) ||
    !isString(hair.texture) ||
    !Array.isArray(accessories)
  ) {
    throw new AppError("EXTRACTION_FAILED", "The AI returned an invalid facial JSON payload.", 502);
  }

  return characterJson;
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
