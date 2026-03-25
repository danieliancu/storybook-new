export const characterVariantDescriptors = {
  default: {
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
  },
  "spread-02": {
    male: {
      image_type: "illustration",
      category: "children_character",
      style: "3D cartoon, Pixar-like, soft shading",
      aspect_ratio: "2:3",
      background: {
        type: "transparent",
        pattern: "checkerboard"
      },
      main_subject: {
        type: "child",
        gender: "male",
        age_range: "young child (5-8)",
        pose: "standing sideways, facing left, relaxed posture with arms down",
        facial_expression: "happy, relaxed smile",
        gaze_direction: "forward (towards left side)",
        face_details: {
          shape: "round with soft contours",
          skin_tone: "light with warm undertones",
          nose: "small and rounded",
          mouth: "subtle closed smile",
          cheeks: "slightly chubby"
        },
        eye_details: {
          size: "large",
          color: "brown",
          style: "cartoon exaggerated with glossy highlights"
        },
        hair: {
          color: "brown",
          style: "short, slightly tousled",
          texture: "smooth"
        },
        accessories: [
          {
            type: "glasses",
            color: "dark blue",
            shape: "rectangular"
          }
        ]
      },
      clothing: {
        top: {
          type: "t-shirt",
          color: "blue",
          pattern: "plain"
        },
        bottom: {
          type: "shorts",
          color: "turquoise",
          pattern: "abstract/light pattern"
        },
        footwear: {
          type: "sneakers",
          color: "blue",
          details: "white sole"
        }
      },
      lighting: {
        type: "studio soft light",
        direction: "top-left",
        intensity: "soft",
        shadows: "very subtle"
      },
      render_quality: "high resolution, clean edges, soft gradients"
    },
    female: {
      image_type: "illustration",
      category: "children_character",
      style: "3D cartoon, Pixar-like, soft shading",
      aspect_ratio: "2:3",
      background: {
        type: "transparent",
        pattern: "checkerboard"
      },
      main_subject: {
        type: "child",
        gender: "female",
        age_range: "young child (5-8)",
        pose: "standing sideways, facing left, relaxed posture with arms down",
        facial_expression: "happy, calm smile",
        gaze_direction: "forward (towards left side)",
        face_details: {
          shape: "round with soft contours",
          skin_tone: "light with warm undertones",
          nose: "small and rounded",
          mouth: "subtle closed smile",
          cheeks: "soft, slightly chubby"
        },
        eye_details: {
          size: "large",
          color: "brown",
          style: "cartoon exaggerated with glossy highlights"
        },
        hair: {
          color: "brown",
          style: "long, straight, tied in a low ponytail",
          texture: "smooth and shiny"
        },
        accessories: [
          {
            type: "glasses",
            color: "blue",
            shape: "rectangular"
          }
        ]
      },
      clothing: {
        top: {
          type: "dress",
          color: "pink",
          pattern: "small white flowers",
          details: "short sleeves, decorative bow at the back"
        },
        bottom: {
          type: "leggings",
          color: "teal",
          pattern: "subtle texture"
        },
        footwear: {
          type: "sneakers",
          color: "blue",
          details: "white sole"
        }
      },
      lighting: {
        type: "studio soft light",
        direction: "top-left",
        intensity: "soft",
        shadows: "very subtle"
      },
      render_quality: "high resolution, clean edges, soft gradients"
    }
  },
  "spread-03": {
    male: {
      image_type: "illustration",
      category: "children_character",
      style: "3D cartoon, soft shading, Pixar-like",
      background: {
        type: "none",
        description: "transparent or removed background, slight soft gradient remnants from original scene"
      },
      main_subject: {
        type: "child",
        gender: "male",
        age_range: "young child (4-6)",
        pose: "kneeling on both knees, leaning slightly forward with hands extended as if exploring or reacting",
        facial_expression: "surprised, excited, open-mouthed smile",
        face_details: {
          shape: "round with soft, chubby cheeks",
          skin_tone: "light with warm peach undertones",
          nose: "small and rounded",
          mouth: "open wide in amazement",
          cheeks: "rosy and slightly lifted"
        },
        eye_details: {
          size: "large",
          color: "light blue-green",
          style: "cartoon exaggerated with glossy highlights"
        },
        hair: {
          color: "medium brown",
          style: "short, side-swept with slight volume and natural tousle",
          texture: "smooth"
        },
        accessories: [
          {
            type: "glasses",
            style: "large rounded rectangular frames",
            color: "dark blue",
            fit: "slightly oversized for cute effect"
          }
        ]
      },
      clothing: {
        top: {
          type: "short-sleeve polo shirt",
          color: "blue",
          fit: "regular",
          style: "casual"
        },
        bottom: {
          type: "shorts",
          color: "light turquoise / mint blue",
          pattern: "solid",
          length: "above knee"
        },
        footwear: {
          type: "sneakers",
          color: "blue with white sole",
          style: "casual sporty"
        }
      },
      proportions: {
        head_to_body_ratio: "exaggerated (cartoon style, large head)",
        limbs: "short, rounded, soft features",
        overall_style: "cute, child-friendly proportions"
      },
      lighting: {
        type: "soft studio-like lighting (inherited from original scene)",
        intensity: "medium",
        shadows: "very soft, minimal due to background removal",
        highlights: "gentle highlights on hair, cheeks, and glasses"
      },
      mood: "curious, playful, excited",
      theme: "exploration, discovery, childhood curiosity"
    },
    female: {
      image_type: "illustration",
      category: "children_character",
      style: "3D cartoon, soft shading, Pixar-like",
      background: {
        type: "none",
        description: "transparent or removed background, slight soft gradient remnants from original scene"
      },
      main_subject: {
        type: "child",
        gender: "female",
        age_range: "young child (4-6)",
        pose: "kneeling on both knees, leaning slightly forward with hands extended as if exploring or reacting",
        facial_expression: "surprised, excited, open-mouthed smile",
        face_details: {
          shape: "round with soft, chubby cheeks",
          skin_tone: "light with warm peach undertones",
          nose: "small and rounded",
          mouth: "open wide in amazement",
          cheeks: "rosy and slightly lifted"
        },
        eye_details: {
          size: "large",
          color: "light blue-green",
          style: "cartoon exaggerated with glossy highlights"
        },
        hair: {
          color: "medium brown",
          style: "long with slight volume and natural tousle",
          texture: "smooth"
        },
        accessories: [
          {
            type: "glasses",
            style: "large rounded rectangular frames",
            color: "dark blue",
            fit: "slightly oversized for cute effect"
          }
        ]
      },
      clothing: {
        top: {
          type: "short-sleeve polo shirt",
          color: "blue",
          fit: "regular",
          style: "casual"
        },
        bottom: {
          type: "skirt",
          color: "light turquoise / mint blue",
          pattern: "solid",
          length: "above knee"
        },
        footwear: {
          type: "sneakers",
          color: "blue with white sole",
          style: "casual sporty"
        }
      },
      proportions: {
        head_to_body_ratio: "exaggerated (cartoon style, large head)",
        limbs: "short, rounded, soft features",
        overall_style: "cute, child-friendly proportions"
      },
      lighting: {
        type: "soft studio-like lighting (inherited from original scene)",
        intensity: "medium",
        shadows: "very soft, minimal due to background removal",
        highlights: "gentle highlights on hair, cheeks, and glasses"
      },
      mood: "curious, playful, excited",
      theme: "exploration, discovery, childhood curiosity"
    }
  },
  "spread-04": {
    male: {
      image_type: "illustration",
      category: "children_character",
      style: "3D cartoon, soft shading, Pixar-like",
      background: {
        type: "none",
        description: "no background, isolated character, soft neutral gradient remnants"
      },
      main_subject: {
        type: "child",
        gender: "male",
        age_range: "young child (5-8)",
        pose: "walking forward, slightly angled to the right, left leg stepping ahead, arms relaxed and slightly bent",
        facial_expression: "happy, excited smile with open mouth",
        gaze_direction: "forward",
        face_details: {
          shape: "round with soft cheeks",
          skin_tone: "light with warm peach undertones",
          nose: "small and rounded",
          mouth: "open smile showing upper teeth",
          cheeks: "slightly chubby and lifted"
        },
        eye_details: {
          size: "large",
          color: "brown",
          style: "cartoon exaggerated with glossy highlights"
        },
        hair: {
          color: "brown",
          style: "short, side-swept with volume",
          texture: "smooth and slightly glossy"
        },
        accessories: [
          {
            type: "glasses",
            style: "large rounded rectangular frames",
            color: "dark gray/black",
            fit: "slightly oversized for cute effect"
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
          color: "turquoise/green",
          pattern: "tropical leaf pattern",
          length: "above knee"
        },
        footwear: {
          type: "sneakers",
          color: "blue with white sole and laces",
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
      mood: "playful, energetic, friendly",
      theme: "childhood, movement, curiosity"
    },
    female: {
      image_type: "illustration",
      category: "children_character",
      style: "3D cartoon, soft shading, Pixar-like",
      background: {
        type: "none",
        description: "no background, isolated character, soft neutral gradient remnants"
      },
      main_subject: {
        type: "child",
        gender: "female",
        age_range: "young child (5-8)",
        pose: "walking forward, slightly angled to the right, left leg stepping ahead, arms relaxed and slightly bent",
        facial_expression: "happy, excited smile with open mouth",
        gaze_direction: "forward",
        face_details: {
          shape: "round with soft cheeks",
          skin_tone: "light with warm peach undertones",
          nose: "small and rounded",
          mouth: "open smile showing upper teeth",
          cheeks: "slightly chubby and lifted"
        },
        eye_details: {
          size: "large",
          color: "brown",
          style: "cartoon exaggerated with glossy highlights"
        },
        hair: {
          color: "brown",
          style: "long",
          texture: "smooth and slightly glossy"
        },
        accessories: [
          {
            type: "glasses",
            style: "large rounded rectangular frames",
            color: "dark gray/black",
            fit: "slightly oversized for cute effect"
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
          type: "skirt",
          color: "turquoise/green",
          pattern: "tropical leaf pattern",
          length: "above knee"
        },
        footwear: {
          type: "sneakers",
          color: "blue with white sole and laces",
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
      mood: "playful, energetic, friendly",
      theme: "childhood, movement, curiosity"
    }
  }
};
