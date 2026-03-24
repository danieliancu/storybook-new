export const TEMPLATE_IMAGE_PATHS = {
  male: "/hero.webp",
  female: "/hero-girl.webp"
};

export const CHARACTER_TEMPLATES = {
  male: {
    image_type: "illustration",
    category: "children_character",
    style: "3D cartoon, soft shading, Pixar-like",
    background: {
      type: "none",
      description: "no background, isolated character, alpha transparency"
    },
    main_subject: {
      type: "child",
      gender: "male",
      age_range: "young child (5-8)",
      pose: "standing, slightly angled to the right, right arm raised holding a magnifying glass",
      facial_expression: "happy, curious, excited smile",
      face_details: {
        shape: "round with soft cheeks",
        skin_tone: "light with warm undertones",
        nose: "small and rounded",
        mouth: "wide smile, open slightly showing teeth",
        cheeks: "slightly chubby and lifted due to smile"
      },
      eye_details: {
        size: "large",
        color: "brown",
        style: "cartoon exaggerated, glossy highlights"
      },
      hair: {
        color: "brown",
        style: "short, neatly combed to the side with slight volume",
        texture: "smooth"
      },
      accessories: [
        {
          type: "glasses",
          style: "large round frames",
          color: "dark gray",
          fit: "slightly oversized for cute effect"
        },
        {
          type: "magnifying_glass",
          position: "right hand",
          frame_color: "gray",
          lens: "transparent with slight reflection",
          purpose: "exploration, curiosity"
        }
      ]
    },
    clothing: {
      top: {
        type: "t-shirt",
        color: "blue",
        fit: "regular",
        style: "simple casual"
      },
      bottom: {
        type: "shorts",
        color: "green",
        pattern: "camouflage",
        length: "above knee"
      },
      footwear: {
        type: "sneakers",
        color: "blue with white details",
        style: "casual sporty"
      }
    },
    proportions: {
      head_to_body_ratio: "slightly exaggerated (cartoon style)",
      limbs: "short and rounded",
      overall_style: "cute, child-friendly proportions"
    },
    lighting: {
      type: "soft studio lighting",
      intensity: "medium",
      shadows: "soft and subtle",
      highlights: "gentle highlights on face, hair, and glasses"
    },
    mood: "playful, curious, friendly",
    theme: "exploration, learning, curiosity"
  },
  female: {
    image_type: "illustration",
    category: "children_character",
    style: "3D cartoon, soft shading, Pixar-like",
    background: {
      type: "none",
      description: "no background, isolated character, alpha transparency"
    },
    main_subject: {
      type: "child",
      gender: "female",
      age_range: "young child (5-8)",
      pose: "standing, slightly angled to the left, right arm raised holding a magnifying glass",
      facial_expression: "happy, excited smile with open mouth, cheerful and curious",
      face_details: {
        shape: "round with soft, chubby cheeks",
        skin_tone: "light with warm undertones",
        nose: "small and rounded",
        mouth: "open smile showing upper teeth",
        cheeks: "full and lifted, slightly rosy"
      },
      eye_details: {
        size: "large",
        color: "brown",
        style: "cartoon exaggerated, glossy with strong highlights"
      },
      hair: {
        color: "brown",
        style: "long, straight, side-parted with soft volume, reaching shoulders",
        texture: "smooth and slightly glossy"
      },
      accessories: [
        {
          type: "glasses",
          style: "large round frames",
          color: "dark gray",
          fit: "oversized, cartoon style"
        },
        {
          type: "magnifying_glass",
          position: "right hand",
          frame_color: "gray",
          lens: "transparent with subtle reflection",
          purpose: "exploration, curiosity"
        }
      ]
    },
    clothing: {
      top: {
        type: "dress",
        color: "light pink",
        pattern: "small white floral",
        fit: "loose and comfortable",
        details: [
          "short sleeves",
          "waist seam with small bow detail",
          "slightly flared skirt"
        ]
      },
      bottom: {
        type: "leggings",
        color: "teal",
        pattern: "subtle geometric"
      },
      footwear: {
        type: "sneakers",
        color: "dark blue with pink accents",
        style: "casual sporty"
      }
    },
    proportions: {
      head_to_body_ratio: "exaggerated (cartoon style)",
      limbs: "short, rounded, childlike",
      overall_style: "cute, stylized proportions"
    },
    lighting: {
      type: "soft studio lighting",
      intensity: "medium",
      shadows: "soft and diffused",
      highlights: "gentle highlights on hair, face, and glasses"
    },
    mood: "playful, curious, joyful",
    theme: "exploration, learning, childhood curiosity"
  }
};

export function getTemplateByGender(gender) {
  return structuredClone(CHARACTER_TEMPLATES[gender]);
}

export function getTemplateImagePath(gender) {
  return TEMPLATE_IMAGE_PATHS[gender];
}
