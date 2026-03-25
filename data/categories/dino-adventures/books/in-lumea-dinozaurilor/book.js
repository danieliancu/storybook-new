import { spreadDefinitions } from "./spreads";
import { characterVariantDescriptors } from "./character-variant-descriptors";

export const bookDefinition = {
  categoryId: "dino-adventures",
  bookId: "in-lumea-dinozaurilor",
  title: "În lumea dinozaurilor",
  theme: "storybook",
  defaultLocale: "ro-RO",
  typography: {
    fonts: {
      display: '"Fredoka", "Comic Sans MS", cursive',
      story: '"Baloo 2", "Fredoka", "Comic Sans MS", cursive'
    },
    textStyles: {
      coverTitleName: {
        fontFamily: "display",
        fontWeight: 700,
        fontSize: "min(72px, calc(100vw * 72 / 1377))",
        lineHeight: "0.9",
        letterSpacing: "0.01em",
        textTransform: "uppercase",
        textAlign: "center",
        color: "var(--ink)",
        textShadow: "0 2px 6px rgba(255, 255, 255, 0.55)"
      },
      coverTitleSubtitle: {
        fontFamily: "display",
        fontWeight: 700,
        fontSize: "min(52px, calc(100vw * 51 / 1377))",
        lineHeight: "0.9",
        letterSpacing: "0.01em",
        textTransform: "uppercase",
        textAlign: "center",
        color: "var(--ink)",
        textShadow: "0 2px 6px rgba(255, 255, 255, 0.55)"
      },
      storyBody: {
        fontFamily: "story",
        fontWeight: 600,
        fontSize: "min(31px, calc(100vw * 31 / 1377))",
        lineHeight: "1.22",
        letterSpacing: "0",
        color: "var(--ink)",
        textShadow: "0 2px 6px rgba(255, 255, 255, 0.3)"
      },
      storyBodyLight: {
        fontFamily: "story",
        fontWeight: 600,
        fontSize: "min(31px, calc(100vw * 31 / 1377))",
        lineHeight: "1.22",
        letterSpacing: "0",
        color: "#ffffff",
        textShadow: "0 2px 10px rgba(0, 0, 0, 0.42)"
      }
    }
  },
  characters: {
    "main-child": {
      id: "main-child",
      role: "main",
      customizable: true,
      templateModelByGender: {
        male: "male",
        female: "female"
      },
      templateVariants: {
        default: {
          id: "default",
          label: "Spread 1",
          output: {
            width: 357,
            height: 508,
            subjectMaxWidthRatio: 0.96,
            subjectMaxHeightRatio: 0.96,
            anchor: "bottom"
          },
          generationProfileByGender: {
            male: {
              pose: "standing, slightly angled to the right, right arm raised holding a magnifying glass",
              composition: "full-body centered character in portrait layout",
              camera_angle: "front three-quarter view",
              silhouette_priority: "balanced full-body silhouette"
            },
            female: {
              pose: "standing, slightly angled to the left, right arm raised holding a magnifying glass",
              composition: "full-body centered character in portrait layout",
              camera_angle: "front three-quarter view",
              silhouette_priority: "balanced full-body silhouette"
            }
          },
          descriptiveJsonByGender: characterVariantDescriptors.default,
          imageByGender: {
            male: "/assets/categories/dino-adventures/books/in-lumea-dinozaurilor/characters/main-child/templates/template-default-male.webp",
            female: "/assets/categories/dino-adventures/books/in-lumea-dinozaurilor/characters/main-child/templates/template-default-female.webp"
          }
        },
        "spread-02": {
          id: "spread-02",
          label: "Spread 2",
          output: {
            width: 339,
            height: 766,
            subjectMaxWidthRatio: 0.94,
            subjectMaxHeightRatio: 0.96,
            minSubjectWidthRatio: 0.56,
            anchor: "bottom"
          },
          generationProfileByGender: {
            male: {
              pose: "standing sideways, facing left, relaxed posture with arms down",
              composition: "taller portrait composition with the full character visible and more vertical spacing",
              camera_angle: "side profile",
              silhouette_priority: "clear side silhouette suitable for placement on the far-right page area"
            },
            female: {
              pose: "standing sideways, facing left, relaxed posture with arms down",
              composition: "taller portrait composition with the full character visible and more vertical spacing",
              camera_angle: "side profile",
              silhouette_priority: "clear side silhouette suitable for placement on the far-right page area"
            }
          },
          descriptiveJsonByGender: characterVariantDescriptors["spread-02"],
          imageByGender: {
            male: "/assets/categories/dino-adventures/books/in-lumea-dinozaurilor/characters/main-child/templates/template-spread-02-male.webp",
            female: "/assets/categories/dino-adventures/books/in-lumea-dinozaurilor/characters/main-child/templates/template-spread-02-female.webp"
          }
        },
        "spread-03": {
          id: "spread-03",
          label: "Spread 3",
          output: {
            width: 483,
            height: 568,
            subjectMaxWidthRatio: 0.92,
            subjectMaxHeightRatio: 0.94,
            anchor: "bottom"
          },
          generationProfileByGender: {
            male: {
              pose: "kneeling on both knees, leaning slightly forward with hands extended",
              composition: "character placed in the lower-right area of the scene, with full body visible",
              camera_angle: "front three-quarter view at child height",
              silhouette_priority: "clear kneeling silhouette that fits beside the log and under the dinosaur"
            },
            female: {
              pose: "kneeling on both knees, leaning slightly forward with hands extended",
              composition: "character placed in the lower-right area of the scene, with full body visible",
              camera_angle: "front three-quarter view at child height",
              silhouette_priority: "clear kneeling silhouette that fits beside the log and under the dinosaur"
            }
          },
          descriptiveJsonByGender: characterVariantDescriptors["spread-03"],
          imageByGender: {
            male: "/assets/categories/dino-adventures/books/in-lumea-dinozaurilor/characters/main-child/templates/template-spread-03-male.webp",
            female: "/assets/categories/dino-adventures/books/in-lumea-dinozaurilor/characters/main-child/templates/template-spread-03-female.webp"
          }
        },
        "spread-04": {
          id: "spread-04",
          label: "Spread 4",
          output: {
            width: 423,
            height: 671,
            subjectMaxWidthRatio: 0.94,
            subjectMaxHeightRatio: 0.96,
            anchor: "bottom"
          },
          generationProfileByGender: {
            male: {
              pose: "walking forward, slightly angled to the right, left leg stepping ahead, arms relaxed and slightly bent",
              composition: "full-body walking character placed in the center-right area of the scene, leaving space for the dinosaur on the far right",
              camera_angle: "front three-quarter view at child height",
              silhouette_priority: "clear walking silhouette with the body oriented toward the dinosaur"
            },
            female: {
              pose: "walking forward, slightly angled to the right, left leg stepping ahead, arms relaxed and slightly bent",
              composition: "full-body walking character placed in the center-right area of the scene, leaving space for the dinosaur on the far right",
              camera_angle: "front three-quarter view at child height",
              silhouette_priority: "clear walking silhouette with the body oriented toward the dinosaur"
            }
          },
          descriptiveJsonByGender: characterVariantDescriptors["spread-04"],
          imageByGender: {
            male: "/assets/categories/dino-adventures/books/in-lumea-dinozaurilor/characters/main-child/templates/template-spread-04-male.webp",
            female: "/assets/categories/dino-adventures/books/in-lumea-dinozaurilor/characters/main-child/templates/template-spread-04-female.webp"
          }
        }
      }
    }
  },
  spreads: spreadDefinitions
};
