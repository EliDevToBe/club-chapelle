import { describe, expect, it } from "vitest";
import {
  cloneOpeningHours,
  defaultOpeningHours,
  hasOpeningHoursDocumentFields,
  normaliseOpeningHours,
  parseOpeningHours,
} from "~~/shared/website/opening-hours.schema";
import { DEFAULT_OPENING_HOURS } from "~~/shared/website/opening-hours.seed";

describe("defaultOpeningHours", () => {
  it("returns the seed document", () => {
    expect(defaultOpeningHours(DEFAULT_OPENING_HOURS)).toEqual(
      DEFAULT_OPENING_HOURS,
    );
  });
});

describe("cloneOpeningHours", () => {
  it("returns a deep copy of slots", () => {
    const cloned = cloneOpeningHours(DEFAULT_OPENING_HOURS);
    const clonedSlot = cloned.slots[0];
    const seedSlot = DEFAULT_OPENING_HOURS.slots[0];

    if (!clonedSlot || !seedSlot) {
      throw new Error("seed should include at least one slot");
    }

    expect(cloned).toEqual(DEFAULT_OPENING_HOURS);
    clonedSlot.title = "changed";
    clonedSlot.detail.push({ text: " ajouté" });
    expect(seedSlot.title).toBe("le lundi soir de 19h30 à minuit");
    expect(seedSlot.detail).toHaveLength(1);
  });
});

describe("normaliseOpeningHours", () => {
  it("falls back to seed when raw is null", () => {
    expect(normaliseOpeningHours(null, DEFAULT_OPENING_HOURS)).toEqual(
      DEFAULT_OPENING_HOURS,
    );
  });

  it("reads a legacy string intro as one unformatted paragraph", () => {
    expect(
      normaliseOpeningHours(
        {
          intro: "  Nouveau texte d'introduction  ",
        },
        DEFAULT_OPENING_HOURS,
      ),
    ).toEqual({
      ...DEFAULT_OPENING_HOURS,
      intro: [[{ text: "Nouveau texte d'introduction" }]],
    });
  });

  it("falls back to the seed for a blank legacy string epilogue", () => {
    expect(
      normaliseOpeningHours({ epilogue: "   " }, DEFAULT_OPENING_HOURS)
        .epilogue,
    ).toEqual(DEFAULT_OPENING_HOURS.epilogue);
  });

  it("keeps stored formatted paragraphs", () => {
    const intro = [
      [{ text: "Quatre créneaux", bold: true }, { text: " au gymnase" }],
      [{ text: "Plan d'accès", href: "/infos#acces" }],
    ];

    expect(
      normaliseOpeningHours({ intro }, DEFAULT_OPENING_HOURS).intro,
    ).toEqual(intro);
  });

  it("keeps a stored empty paragraph list instead of the seed", () => {
    expect(
      normaliseOpeningHours(
        { intro: [], epilogue: [[{ text: "  " }]] },
        DEFAULT_OPENING_HOURS,
      ),
    ).toMatchObject({ intro: [], epilogue: [] });
  });

  it("falls back to seed when a stored link is not allowed", () => {
    expect(
      normaliseOpeningHours(
        { epilogue: [[{ text: "clic", href: "javascript:alert(1)" }]] },
        DEFAULT_OPENING_HOURS,
      ),
    ).toEqual(DEFAULT_OPENING_HOURS);
  });

  it("keeps a stored empty slots list instead of replacing with seed", () => {
    expect(
      normaliseOpeningHours(
        {
          intro: DEFAULT_OPENING_HOURS.intro,
          slots: [],
          epilogue: DEFAULT_OPENING_HOURS.epilogue,
        },
        DEFAULT_OPENING_HOURS,
      ),
    ).toEqual({
      title: DEFAULT_OPENING_HOURS.title,
      subtitle: DEFAULT_OPENING_HOURS.subtitle,
      intro: DEFAULT_OPENING_HOURS.intro,
      slots: [],
      epilogue: DEFAULT_OPENING_HOURS.epilogue,
    });
  });

  it("keeps an empty stored subtitle instead of the seed", () => {
    expect(
      normaliseOpeningHours(
        {
          title: DEFAULT_OPENING_HOURS.title,
          subtitle: "",
          intro: DEFAULT_OPENING_HOURS.intro,
          slots: DEFAULT_OPENING_HOURS.slots,
          epilogue: DEFAULT_OPENING_HOURS.epilogue,
        },
        { ...DEFAULT_OPENING_HOURS, subtitle: "Ancien sous-titre" },
      ).subtitle,
    ).toBe("");
  });

  it("falls back to the seed title when stored settings omit it", () => {
    expect(
      normaliseOpeningHours(
        {
          intro: DEFAULT_OPENING_HOURS.intro,
          slots: DEFAULT_OPENING_HOURS.slots,
          epilogue: DEFAULT_OPENING_HOURS.epilogue,
        },
        DEFAULT_OPENING_HOURS,
      ).title,
    ).toBe(DEFAULT_OPENING_HOURS.title);
  });

  it("falls back to seed when a stored slot is invalid", () => {
    expect(
      normaliseOpeningHours(
        {
          intro: DEFAULT_OPENING_HOURS.intro,
          epilogue: DEFAULT_OPENING_HOURS.epilogue,
          slots: [
            {
              id: "broken",
              title: "   ",
              detail: [],
              highlight: false,
            },
          ],
        },
        DEFAULT_OPENING_HOURS,
      ),
    ).toEqual(DEFAULT_OPENING_HOURS);
  });

  it("assigns a fallback id and trims slot fields", () => {
    expect(
      normaliseOpeningHours(
        {
          intro: "Intro",
          epilogue: "Outro",
          slots: [
            {
              title: "  le vendredi soir de 18h à 20h  ",
              detail: [
                { text: "  dédié ", underline: true },
                { text: "à tous  " },
              ],
              highlight: true,
            },
          ],
        },
        DEFAULT_OPENING_HOURS,
      ),
    ).toEqual({
      title: DEFAULT_OPENING_HOURS.title,
      subtitle: DEFAULT_OPENING_HOURS.subtitle,
      intro: [[{ text: "Intro" }]],
      epilogue: [[{ text: "Outro" }]],
      slots: [
        {
          id: "opening-hours-slot-0",
          title: "le vendredi soir de 18h à 20h",
          detail: [{ text: "dédié ", underline: true }, { text: "à tous" }],
          highlight: true,
        },
      ],
    });
  });

  it("reads a legacy highlighted slot as a title and an underlined detail", () => {
    expect(
      normaliseOpeningHours(
        {
          slots: [
            {
              id: "creneau-mercredi",
              label: "  le mercredi soir ",
              time_range: " 19h30 à minuit ",
              audience: " mais ouvert à toutes et tous ",
              highlight: true,
              highlight_text: " dédié à l'initiation ",
            },
          ],
        },
        DEFAULT_OPENING_HOURS,
      ).slots,
    ).toEqual([
      {
        id: "creneau-mercredi",
        title: "le mercredi soir de 19h30 à minuit",
        detail: [
          {
            text: "dédié à l'initiation",
            underline: true,
            color: "highlighted",
          },
          { text: " mais ouvert à toutes et tous" },
        ],
        highlight: true,
      },
    ]);
  });

  it("ignores a legacy highlight text when the slot was not highlighted", () => {
    expect(
      normaliseOpeningHours(
        {
          slots: [
            {
              id: "creneau-lundi",
              label: "le lundi soir",
              time_range: "19h30 à minuit",
              audience: "ouvert uniquement aux archer·e·s confirmé·e·s",
              highlight: false,
              highlight_text: "oublié",
            },
          ],
        },
        DEFAULT_OPENING_HOURS,
      ).slots,
    ).toEqual([DEFAULT_OPENING_HOURS.slots[0]]);
  });

  it("reads a legacy slot without audience as an empty detail", () => {
    expect(
      normaliseOpeningHours(
        {
          slots: [
            {
              id: "slot",
              label: "le samedi",
              time_range: "",
              audience: "",
              highlight: false,
              highlight_text: "",
            },
          ],
        },
        DEFAULT_OPENING_HOURS,
      ).slots,
    ).toEqual([
      { id: "slot", title: "le samedi", detail: [], highlight: false },
    ]);
  });
});

describe("parseOpeningHours", () => {
  it("parses and trims a valid document", () => {
    expect(
      parseOpeningHours({
        title: "  Les créneaux  ",
        subtitle: "  Horaires  ",
        intro: [[{ text: "  Intro " }, { text: "en gras  ", bold: true }]],
        epilogue: [[{ text: "  Outro  " }], [{ text: "   " }]],
        slots: [
          {
            id: "slot-1",
            title: "  le lundi soir de 19h30 à minuit  ",
            detail: [{ text: "  confirmé·e·s  " }],
            highlight: false,
          },
        ],
      }),
    ).toEqual({
      title: "Les créneaux",
      subtitle: "Horaires",
      intro: [[{ text: "Intro " }, { text: "en gras", bold: true }]],
      epilogue: [[{ text: "Outro" }]],
      slots: [
        {
          id: "slot-1",
          title: "le lundi soir de 19h30 à minuit",
          detail: [{ text: "confirmé·e·s" }],
          highlight: false,
        },
      ],
    });
  });

  it("rejects a disallowed link in the intro", () => {
    expect(() => {
      return parseOpeningHours({
        ...DEFAULT_OPENING_HOURS,
        intro: [[{ text: "clic", href: "ftp://example.com" }]],
      });
    }).toThrow();
  });

  it("allows an empty slot detail", () => {
    expect(
      parseOpeningHours({
        title: "Les créneaux",
        intro: "Intro",
        epilogue: "Outro",
        slots: [
          {
            id: "slot-1",
            title: "le lundi soir de 19h30 à minuit",
            detail: [{ text: "   " }],
            highlight: false,
          },
        ],
      }).slots[0]?.detail,
    ).toEqual([]);
  });

  it("rejects an empty slot title", () => {
    expect(() => {
      return parseOpeningHours({
        title: "Les créneaux",
        intro: "Intro",
        epilogue: "Outro",
        slots: [
          {
            id: "slot-1",
            title: "   ",
            detail: [{ text: "ouvert à toutes et tous" }],
            highlight: false,
          },
        ],
      });
    }).toThrow();
  });

  it("rejects a disallowed link in a slot detail", () => {
    expect(() => {
      return parseOpeningHours({
        ...DEFAULT_OPENING_HOURS,
        slots: [
          {
            id: "slot-1",
            title: "le lundi soir",
            detail: [{ text: "clic", href: "javascript:alert(1)" }],
            highlight: false,
          },
        ],
      });
    }).toThrow();
  });
});

describe("hasOpeningHoursDocumentFields", () => {
  it("requires title, subtitle, intro, slots, and epilogue", () => {
    expect(
      hasOpeningHoursDocumentFields({
        title: "Les créneaux",
        subtitle: "",
        intro: "Intro",
        slots: [],
        epilogue: "Outro",
      }),
    ).toBe(true);
    expect(
      hasOpeningHoursDocumentFields({
        intro: "Intro",
        slots: [],
        epilogue: "Outro",
      }),
    ).toBe(false);
  });
});
