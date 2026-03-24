export const spreadDefinitions = [
  {
    id: "spread-cover",
    background: {
      src: "/assets/categories/dino-adventures/books/in-lumea-dinozaurilor/spreads/spread-cover/backgrounds/background-main.webp",
      alt: ""
    },
    layers: [
      {
        id: "cover-title-name",
        type: "text",
        contentTemplate: "{name}",
        styleToken: "coverTitleName",
        position: {
          left: "52%",
          top: "9.5%",
          width: "47%",
          maxWidth: "68%",
          zIndex: 1
        },
        options: {
          scaleWithNameLength: true,
          noWrap: true
        }
      },
      {
        id: "cover-title-subtitle",
        type: "text",
        contentTemplate: "În lumea dinozaurilor",
        styleToken: "coverTitleSubtitle",
        position: {
          left: "52%",
          top: "19.2%",
          width: "47%",
          maxWidth: "68%",
          zIndex: 1
        }
      },
      {
        id: "main-child-cover",
        type: "character",
        characterId: "main-child",
        variantId: "default",
        alt: "Personajul principal al povestii",
        dimensions: {
          width: 339,
          height: 766
        },
        position: {
          position: "absolute",
          left: "64.6%",
          top: "33.9%",
          width: "25.93%",
          height: "auto",
          zIndex: 1
        }
      }
    ]
  },
  {
    id: "spread-02",
    background: {
      src: "/assets/categories/dino-adventures/books/in-lumea-dinozaurilor/spreads/spread-02/backgrounds/background-main.webp",
      alt: ""
    },
    layers: [
      {
        id: "story-intro",
        type: "text",
        contentByGender: {
          male: "A fost o dată ca niciodată, într-o lume plină de verdeață și de vulcani fumegând, un mic explorator pe nume {name}",
          female: "A fost o dată ca niciodată, într-o lume plină de verdeață și de vulcani fumegând, o mică exploratoare pe nume {name}"
        },
        styleToken: "storyBody",
        position: {
          left: "6.8%",
          top: "11.5%",
          width: "31%",
          zIndex: 1
        }
      },
      {
        id: "main-child-story",
        type: "character",
        characterId: "main-child",
        variantId: "spread-02",
        alt: "Personajul principal al povestii",
        dimensions: {
          width: 357,
          height: 508
        },
        position: {
          position: "absolute",
          top: "10.9%",
          left: "76.6%",
          width: "19.93%",
          height: "auto",
          zIndex: 1
        }
      }
    ]
  },
  {
    id: "spread-03",
    background: {
      src: "/assets/categories/dino-adventures/books/in-lumea-dinozaurilor/spreads/spread-03/backgrounds/background-main.webp",
      alt: ""
    },
    layers: [
      {
        id: "spread-03-story",
        type: "text",
        contentTemplate: "{name} avea {age} ani și o curiozitate mai mare decât a unui Brontosaurus! Astăzi era ziua marei expediții!",
        styleToken: "storyBody",
        position: {
          left: "6.2%",
          top: "10.2%",
          width: "34%",
          zIndex: 1
        }
      },
      {
        id: "main-child-spread-03",
        type: "character",
        characterId: "main-child",
        variantId: "spread-03",
        alt: "Personajul principal al povestii",
        dimensions: {
          width: 483,
          height: 568
        },
        position: {
          position: "absolute",
          left: "68.1%",
          top: "34.4%",
          width: "24.8%",
          height: "auto",
          zIndex: 1
        }
      }
    ]
  }
];
