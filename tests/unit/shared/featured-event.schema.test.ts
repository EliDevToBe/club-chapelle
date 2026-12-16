import { beforeEach, describe, expect, it } from "vitest";
import {
  cloneFeaturedEvent,
  defaultFeaturedEvent,
  type FeaturedEvent,
  hasFeaturedEventDocumentFields,
  normaliseFeaturedEvent,
  parseFeaturedEvent,
  toPublicFeaturedEvent,
} from "~~/shared/website/featured-event.schema";
import { DEFAULT_FEATURED_EVENT } from "~~/shared/website/featured-event.seed";

const UNSAFE_URLS = [
  "javascript:alert(1)",
  "JavaScript:alert(1)",
  "data:text/html,<script>alert(1)</script>",
  "//evil.example.com/flyer.pdf",
  "/\\evil.example.com",
  "ftp://example.com/flyer.pdf",
  "mailto:club@example.com",
  "flyer.pdf",
  "https:evil.example.com",
  "http:/evil.example.com",
];

describe("defaultFeaturedEvent", () => {
  it("returns the seed document", () => {
    expect(defaultFeaturedEvent(DEFAULT_FEATURED_EVENT)).toEqual(
      DEFAULT_FEATURED_EVENT,
    );
  });
});

describe("cloneFeaturedEvent", () => {
  it("returns a deep copy of the paragraphs", () => {
    const cloned = cloneFeaturedEvent(DEFAULT_FEATURED_EVENT);

    expect(cloned).toEqual(DEFAULT_FEATURED_EVENT);
    const firstRun = cloned.paragraphs[0]?.[0];
    if (firstRun) {
      firstRun.text = "changed";
    }
    expect(DEFAULT_FEATURED_EVENT.paragraphs[0]?.[0]?.text).not.toBe("changed");
  });
});

describe("normaliseFeaturedEvent", () => {
  it("falls back to seed when raw is null", () => {
    expect(normaliseFeaturedEvent(null, DEFAULT_FEATURED_EVENT)).toEqual(
      DEFAULT_FEATURED_EVENT,
    );
  });

  it("falls back to seed per field when stored settings omit or garble them", () => {
    expect(
      normaliseFeaturedEvent(
        {
          enabled: "yes",
          title: "   ",
          paragraphs: "not a list",
          cta_url: 42,
        },
        DEFAULT_FEATURED_EVENT,
      ),
    ).toEqual(DEFAULT_FEATURED_EVENT);
  });

  it("keeps stored empty values instead of the seed", () => {
    expect(
      normaliseFeaturedEvent(
        {
          ...DEFAULT_FEATURED_EVENT,
          enabled: false,
          image_url: "",
          image_alt: "",
          paragraphs: [],
          cta_label: "",
        },
        DEFAULT_FEATURED_EVENT,
      ),
    ).toEqual({
      ...DEFAULT_FEATURED_EVENT,
      enabled: false,
      image_url: "",
      image_alt: "",
      paragraphs: [],
      cta_label: "",
    });
  });

  it("gives events stored before the background choice the white background", () => {
    const { background: _background, ...storedBeforeBackground } =
      DEFAULT_FEATURED_EVENT;

    expect(
      normaliseFeaturedEvent(
        { ...storedBeforeBackground, background: "neon" },
        DEFAULT_FEATURED_EVENT,
      ).background,
    ).toBe("white");
    expect(
      normaliseFeaturedEvent(storedBeforeBackground, DEFAULT_FEATURED_EVENT)
        .background,
    ).toBe("white");
  });

  it("keeps a stored background", () => {
    expect(
      normaliseFeaturedEvent(
        { ...DEFAULT_FEATURED_EVENT, background: "orange_texture" },
        DEFAULT_FEATURED_EVENT,
      ).background,
    ).toBe("orange_texture");
  });

  it("falls back to seed when a stored URL is unsafe", () => {
    expect(
      normaliseFeaturedEvent(
        {
          ...DEFAULT_FEATURED_EVENT,
          cta_url: "javascript:alert(1)",
        },
        DEFAULT_FEATURED_EVENT,
      ),
    ).toEqual(DEFAULT_FEATURED_EVENT);
  });
});

describe("parseFeaturedEvent", () => {
  let valid: FeaturedEvent;

  beforeEach(() => {
    valid = cloneFeaturedEvent(DEFAULT_FEATURED_EVENT);
  });

  it("reads plain-string paragraphs as unformatted runs, trimmed, dropping empty ones", () => {
    expect(
      parseFeaturedEvent({
        enabled: true,
        background: "light_grey",
        title: "  T.E.A.M  ",
        image_url: "  https://example.com/team.jpg  ",
        image_alt: "  Équipe  ",
        paragraphs: ["  Premier  ", "   ", "", 42, "Second"],
        cta_label: "  Mandat  ",
        cta_url: "  /competitions/team  ",
      }),
    ).toEqual({
      enabled: true,
      background: "light_grey",
      title: "T.E.A.M",
      image_url: "https://example.com/team.jpg",
      image_alt: "Équipe",
      paragraphs: [[{ text: "Premier" }], [{ text: "Second" }]],
      cta_label: "Mandat",
      cta_url: "/competitions/team",
    });
  });

  it("keeps inline formatting, including the white text colour", () => {
    valid.paragraphs = [
      [
        { text: "Tournoi ", bold: true },
        { text: "le 17 janvier", color: "white" },
        { text: " — mandat", href: "/mandat.pdf" },
      ],
    ];

    expect(parseFeaturedEvent(valid).paragraphs).toEqual(valid.paragraphs);
  });

  it("rejects a paragraph link with an unsafe scheme", () => {
    valid.paragraphs = [[{ text: "Cliquez", href: "javascript:alert(1)" }]];

    expect(() => {
      return parseFeaturedEvent(valid);
    }).toThrow();
  });

  it("drops an unknown text colour", () => {
    valid.paragraphs = [[{ text: "Rouge", color: "red" } as never]];

    expect(parseFeaturedEvent(valid).paragraphs).toEqual([[{ text: "Rouge" }]]);
  });

  it("accepts empty image and CTA URLs", () => {
    valid.image_url = "";
    valid.cta_url = "";

    expect(parseFeaturedEvent(valid)).toEqual(valid);
  });

  it("accepts absolute http(s) CTA URLs", () => {
    valid.cta_url = "http://example.com/mandat.pdf";
    expect(parseFeaturedEvent(valid).cta_url).toBe(
      "http://example.com/mandat.pdf",
    );

    valid.cta_url = "https://example.com/mandat.pdf";
    expect(parseFeaturedEvent(valid).cta_url).toBe(
      "https://example.com/mandat.pdf",
    );

    valid.cta_url = "HTTPS://example.com/mandat.pdf";
    expect(parseFeaturedEvent(valid).cta_url).toBe(
      "HTTPS://example.com/mandat.pdf",
    );
  });

  it("rejects an empty title", () => {
    valid.title = "   ";

    expect(() => {
      return parseFeaturedEvent(valid);
    }).toThrow();
  });

  it.each([
    "white",
    "light_grey",
    "orange_texture",
  ] as const)("accepts the %s background", (background) => {
    valid.background = background;

    expect(parseFeaturedEvent(valid).background).toBe(background);
  });

  it.each([
    "red",
    "",
    undefined,
    "url(https://example.com/bg.jpg)",
  ])("rejects the background %s", (background) => {
    expect(() => {
      return parseFeaturedEvent({ ...valid, background });
    }).toThrow("Le fond choisi est invalide");
  });

  it("rejects a non-boolean enabled flag", () => {
    expect(() => {
      return parseFeaturedEvent({ ...valid, enabled: "true" });
    }).toThrow();
  });

  it.each(UNSAFE_URLS)("rejects the CTA URL %s", (unsafeUrl) => {
    valid.cta_url = unsafeUrl;

    expect(() => {
      return parseFeaturedEvent(valid);
    }).toThrow("Le lien du bouton");
  });

  it.each([
    ...UNSAFE_URLS,
    "/images/team.jpg",
  ])("rejects the image URL %s", (unsafeUrl) => {
    valid.image_url = unsafeUrl;

    expect(() => {
      return parseFeaturedEvent(valid);
    }).toThrow("L'URL de l'image");
  });
});

describe("toPublicFeaturedEvent", () => {
  let event: FeaturedEvent;

  beforeEach(() => {
    event = {
      enabled: true,
      background: "orange_texture",
      title: "T.E.A.M",
      image_url: "https://example.com/team.png",
      image_alt: "Logo du tournoi",
      paragraphs: [[{ text: "Inscriptions ouvertes." }]],
      cta_label: "Infos & mandat",
      cta_url: "/mandat.pdf",
    };
  });

  it("returns the full event when it is enabled", () => {
    expect(toPublicFeaturedEvent(event)).toEqual(event);
  });

  it("exposes no content when the event is hidden", () => {
    event.enabled = false;

    expect(toPublicFeaturedEvent(event)).toEqual({
      enabled: false,
      background: "white",
      title: "",
      image_url: "",
      image_alt: "",
      paragraphs: [],
      cta_label: "",
      cta_url: "",
    });
  });
});

describe("hasFeaturedEventDocumentFields", () => {
  it("requires every document field", () => {
    expect(hasFeaturedEventDocumentFields({ ...DEFAULT_FEATURED_EVENT })).toBe(
      true,
    );
    expect(
      hasFeaturedEventDocumentFields({
        enabled: true,
        title: "T.E.A.M",
      }),
    ).toBe(false);
  });
});
