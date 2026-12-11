import { describe, expect, it } from "vitest";
import {
  cloneTextSection,
  defaultTextSection,
  hasTextSectionDocumentFields,
  normaliseTextSection,
  parseTextSection,
} from "~~/shared/website/text-section.schema";
import { DEFAULT_INFOS_INTRODUCTION } from "~~/shared/website/text-section.seed";

describe("defaultTextSection", () => {
  it("returns the seed document", () => {
    expect(defaultTextSection(DEFAULT_INFOS_INTRODUCTION)).toEqual(
      DEFAULT_INFOS_INTRODUCTION,
    );
  });
});

describe("cloneTextSection", () => {
  it("returns a deep copy of paragraphs and their runs", () => {
    const cloned = cloneTextSection(DEFAULT_INFOS_INTRODUCTION);
    const firstRun = cloned.paragraphs[0]?.[0];
    const seedRun = DEFAULT_INFOS_INTRODUCTION.paragraphs[0]?.[0];

    if (firstRun === undefined || seedRun === undefined) {
      throw new Error("seed should include at least one paragraph");
    }

    expect(cloned).toEqual(DEFAULT_INFOS_INTRODUCTION);
    firstRun.text = "changed";
    expect(seedRun.text).not.toBe("changed");
  });
});

describe("normaliseTextSection", () => {
  it("falls back to seed when raw is null", () => {
    expect(normaliseTextSection(null, DEFAULT_INFOS_INTRODUCTION)).toEqual(
      DEFAULT_INFOS_INTRODUCTION,
    );
  });

  it("merges a stored title and keeps seed paragraphs", () => {
    expect(
      normaliseTextSection(
        {
          title: "  Infos du club  ",
        },
        DEFAULT_INFOS_INTRODUCTION,
      ),
    ).toEqual({
      ...DEFAULT_INFOS_INTRODUCTION,
      title: "Infos du club",
    });
  });

  it("keeps an empty stored subtitle instead of the seed", () => {
    expect(
      normaliseTextSection(
        {
          title: DEFAULT_INFOS_INTRODUCTION.title,
          subtitle: "",
          paragraphs: DEFAULT_INFOS_INTRODUCTION.paragraphs,
        },
        DEFAULT_INFOS_INTRODUCTION,
      ).subtitle,
    ).toBe("");
  });

  it("upgrades stored plain-string paragraphs to single runs", () => {
    expect(
      normaliseTextSection(
        {
          title: DEFAULT_INFOS_INTRODUCTION.title,
          subtitle: "",
          paragraphs: ["  Ancien paragraphe  ", "Deuxième"],
        },
        DEFAULT_INFOS_INTRODUCTION,
      ).paragraphs,
    ).toEqual([[{ text: "Ancien paragraphe" }], [{ text: "Deuxième" }]]);
  });

  it("falls back to seed paragraphs when the stored list is empty", () => {
    expect(
      normaliseTextSection(
        {
          title: DEFAULT_INFOS_INTRODUCTION.title,
          subtitle: DEFAULT_INFOS_INTRODUCTION.subtitle,
          paragraphs: ["  ", ""],
        },
        DEFAULT_INFOS_INTRODUCTION,
      ).paragraphs,
    ).toEqual(DEFAULT_INFOS_INTRODUCTION.paragraphs);
  });
});

describe("parseTextSection", () => {
  it("parses and trims a valid document", () => {
    expect(
      parseTextSection({
        title: "  Titre  ",
        subtitle: "  Sous-titre  ",
        paragraphs: [
          [
            { text: "  Premier ", bold: true },
            { text: "mot  ", highlight: true, color: "primary" },
          ],
          [{ text: "  Deuxième  " }],
        ],
      }),
    ).toEqual({
      title: "Titre",
      subtitle: "Sous-titre",
      paragraphs: [
        [
          { text: "Premier ", bold: true },
          { text: "mot", highlight: true, color: "primary" },
        ],
        [{ text: "Deuxième" }],
      ],
    });
  });

  it("accepts plain-string paragraphs from older clients", () => {
    expect(
      parseTextSection({
        title: "Titre",
        subtitle: "",
        paragraphs: ["  Premier  "],
      }).paragraphs,
    ).toEqual([[{ text: "Premier" }]]);
  });

  it("drops empty paragraphs", () => {
    expect(
      parseTextSection({
        title: "Titre",
        subtitle: "",
        paragraphs: [
          [{ text: "Premier" }],
          "   ",
          [{ text: "  ", bold: true }],
          [],
          [{ text: "Deuxième" }],
        ],
      }).paragraphs,
    ).toEqual([[{ text: "Premier" }], [{ text: "Deuxième" }]]);
  });

  it("rejects an empty title", () => {
    expect(() => {
      return parseTextSection({
        title: "   ",
        subtitle: "",
        paragraphs: ["Un paragraphe"],
      });
    }).toThrow();
  });

  it("rejects a document with no non-empty paragraph", () => {
    expect(() => {
      return parseTextSection({
        title: "Titre",
        subtitle: "",
        paragraphs: ["  ", ""],
      });
    }).toThrow();
  });
});

describe("hasTextSectionDocumentFields", () => {
  it("requires title, subtitle, and paragraphs", () => {
    expect(
      hasTextSectionDocumentFields({
        title: "Titre",
        subtitle: "",
        paragraphs: ["Un paragraphe"],
      }),
    ).toBe(true);
    expect(
      hasTextSectionDocumentFields({
        title: "Titre",
        paragraphs: ["Un paragraphe"],
      }),
    ).toBe(false);
  });
});
