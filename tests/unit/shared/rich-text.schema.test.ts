import { describe, expect, it } from "vitest";
import {
  cloneRichParagraph,
  isTextColorPreset,
  joinRichParagraphs,
  prepareRichParagraph,
  prepareRichParagraphs,
  richParagraphSchema,
  richTextLinkHrefSchema,
} from "~~/shared/website/rich-text.schema";

describe("prepareRichParagraph", () => {
  it("turns a plain string into one trimmed run", () => {
    expect(prepareRichParagraph("  Bonjour  ")).toEqual([{ text: "Bonjour" }]);
  });

  it("returns an empty paragraph for blank or unsupported input", () => {
    expect(prepareRichParagraph("   ")).toEqual([]);
    expect(prepareRichParagraph(null)).toEqual([]);
    expect(prepareRichParagraph({ text: "pas une liste" })).toEqual([]);
    expect(prepareRichParagraph([{ text: "" }, { text: "  " }])).toEqual([]);
  });

  it("keeps only true flags and preset colours", () => {
    expect(
      prepareRichParagraph([
        {
          text: "texte",
          bold: false,
          italic: "yes",
          underline: "yes",
          highlight: "yes",
          color: "red",
          style: "font-size: 40px",
        },
      ]),
    ).toEqual([{ text: "texte" }]);
  });

  it("keeps supported formatting", () => {
    expect(
      prepareRichParagraph([
        { text: "gras ", bold: true },
        { text: "penché ", italic: true },
        { text: "souligné ", underline: true },
        { text: "orange", highlight: true, color: "primary" },
      ]),
    ).toEqual([
      { text: "gras ", bold: true },
      { text: "penché ", italic: true },
      { text: "souligné ", underline: true },
      { text: "orange", highlight: true, color: "primary" },
    ]);
  });

  it("trims a link and keeps it on its run", () => {
    expect(
      prepareRichParagraph([
        { text: "le club", href: "  https://example.com  " },
        { text: " et ", href: "   " },
      ]),
    ).toEqual([
      { text: "le club", href: "https://example.com" },
      { text: " et" },
    ]);
  });

  it("does not merge neighbouring runs with different links", () => {
    expect(
      prepareRichParagraph([
        { text: "un", href: "/a" },
        { text: "deux", href: "/b" },
      ]),
    ).toEqual([
      { text: "un", href: "/a" },
      { text: "deux", href: "/b" },
    ]);
  });

  it("merges neighbouring runs that share formatting", () => {
    expect(
      prepareRichParagraph([
        { text: "un ", bold: true },
        { text: "deux", bold: true },
        { text: " trois" },
      ]),
    ).toEqual([{ text: "un deux", bold: true }, { text: " trois" }]);
  });

  it("trims the paragraph edges but keeps spaces between runs", () => {
    expect(
      prepareRichParagraph([
        { text: "   ", bold: true },
        { text: "  début " },
        { text: "milieu", highlight: true },
        { text: " fin  " },
        { text: " ", color: "primary" },
      ]),
    ).toEqual([
      { text: "début " },
      { text: "milieu", highlight: true },
      { text: " fin" },
    ]);
  });

  it("does not mutate its input", () => {
    const raw = [{ text: "  a" }, { text: "b  " }];
    prepareRichParagraph(raw);

    expect(raw).toEqual([{ text: "  a" }, { text: "b  " }]);
  });
});

describe("richParagraphSchema", () => {
  it("rejects an empty paragraph", () => {
    expect(richParagraphSchema.safeParse([]).success).toBe(false);
  });

  it("rejects a colour outside the presets", () => {
    expect(
      richParagraphSchema.safeParse([{ text: "a", color: "#ff0000" }]).success,
    ).toBe(false);
  });
});

describe("richTextLinkHrefSchema", () => {
  it.each([
    "https://www.ffta.fr",
    "http://example.com/page?id=1",
    "mailto:archerschapelle@gmail.com",
    "/contests",
    "/#informations",
  ])("accepts %s", (href) => {
    expect(richTextLinkHrefSchema.safeParse(href).success).toBe(true);
  });

  it.each([
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "//evil.example",
    "/\\evil.example",
    "https:evil.example",
    "ftp://example.com",
    "mailto:a@b.c?body=hello",
    "mailto:not-an-address",
    "example.com",
    "",
  ])("rejects %s", (href) => {
    expect(richTextLinkHrefSchema.safeParse(href).success).toBe(false);
  });

  it("makes a paragraph with an unsafe link invalid", () => {
    expect(
      richParagraphSchema.safeParse([
        { text: "clic", href: "javascript:alert(1)" },
      ]).success,
    ).toBe(false);
  });
});

describe("isTextColorPreset", () => {
  it("accepts preset names only", () => {
    expect(isTextColorPreset("primary")).toBe(true);
    expect(isTextColorPreset("red")).toBe(false);
    expect(isTextColorPreset(undefined)).toBe(false);
  });
});

describe("cloneRichParagraph", () => {
  it("copies each run", () => {
    const paragraph = [{ text: "a", bold: true }];
    const cloned = cloneRichParagraph(paragraph);
    const clonedRun = cloned[0];

    if (clonedRun === undefined) {
      throw new Error("clone should keep the run");
    }

    clonedRun.text = "changed";
    expect(paragraph[0]?.text).toBe("a");
  });
});

describe("prepareRichParagraphs", () => {
  it("reads a plain string as one paragraph and drops blank ones", () => {
    expect(prepareRichParagraphs("  Texte  ")).toEqual([[{ text: "Texte" }]]);
    expect(prepareRichParagraphs(["Un", "   ", [{ text: "Deux" }]])).toEqual([
      [{ text: "Un" }],
      [{ text: "Deux" }],
    ]);
    expect(prepareRichParagraphs(42)).toEqual([]);
  });
});

describe("joinRichParagraphs", () => {
  it("joins paragraphs with a space and merges matching runs", () => {
    expect(
      joinRichParagraphs([
        [{ text: "ouvert à" }],
        [{ text: "toutes", underline: true }, { text: " et tous" }],
        [{ text: "le soir" }],
      ]),
    ).toEqual([
      { text: "ouvert à " },
      { text: "toutes", underline: true },
      { text: " et tous le soir" },
    ]);
  });

  it("gives an empty paragraph for no input", () => {
    expect(joinRichParagraphs([])).toEqual([]);
  });
});
