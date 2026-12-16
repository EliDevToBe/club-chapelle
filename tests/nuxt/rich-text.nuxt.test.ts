import { mountSuspended } from "@nuxt/test-utils/runtime";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import RichParagraph from "~/components/website/RichParagraph.vue";
import {
  findBindingMarks,
  isAllowedLinkHref,
  NON_BREAKING_SPACE,
  NonBreakingSpace,
  normaliseLinkInput,
  richParagraphsToTiptapDoc,
  richTextToolbarHandlers,
  tiptapDocToRichParagraphs,
  WORD_JOINER,
} from "~/utils/rich-text-editor";
import type { RichParagraph as RichParagraphContent } from "~~/shared/website/rich-text.schema";

const formatted: RichParagraphContent = [
  { text: "Bienvenue " },
  { text: "au club", bold: true, highlight: true, color: "primary" },
  { text: " !" },
  { text: " Vraiment.", italic: true },
  { text: " Souligné", underline: true },
  { text: " Écrivez-nous", href: "mailto:archerschapelle@gmail.com" },
];

describe("rich-text editor conversion", () => {
  it("round-trips stored paragraphs through an editor document", () => {
    const paragraphs: RichParagraphContent[] = [
      formatted,
      [{ text: "Deuxième", color: "highlighted" }],
    ];

    expect(
      tiptapDocToRichParagraphs(richParagraphsToTiptapDoc(paragraphs)),
    ).toEqual(paragraphs);
  });

  it("gives an empty line to type into when there is no paragraph", () => {
    expect(richParagraphsToTiptapDoc([])).toEqual({
      type: "doc",
      content: [{ type: "paragraph" }],
    });
  });

  it("splits each editor paragraph into its own stored paragraph", () => {
    expect(
      tiptapDocToRichParagraphs({
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: "Un" }] },
          { type: "paragraph" },
          { type: "paragraph", content: [{ type: "text", text: "Deux" }] },
        ],
      }),
    ).toEqual([[{ text: "Un" }], [{ text: "Deux" }]]);
  });

  it("drops nodes and marks the stored format does not support", () => {
    expect(
      tiptapDocToRichParagraphs({
        type: "doc",
        content: [
          { type: "horizontalRule" },
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "code",
                marks: [{ type: "code" }, { type: "strike" }],
              },
              {
                type: "text",
                text: " rouge",
                marks: [{ type: "textColor", attrs: { color: "#ff0000" } }],
              },
              {
                type: "text",
                text: " piège",
                marks: [
                  { type: "link", attrs: { href: "javascript:alert(1)" } },
                ],
              },
              { type: "hardBreak" },
            ],
          },
        ],
      }),
    ).toEqual([[{ text: "code" }, { text: " rouge" }, { text: " piège" }]]);
  });
});

describe("RichParagraph", () => {
  it("renders formatting as semantic markup", async () => {
    const wrapper = await mountSuspended(RichParagraph, {
      props: { paragraph: formatted },
    });

    expect(wrapper.text()).toBe(
      "Bienvenue au club ! Vraiment. Souligné Écrivez-nous",
    );
    expect(wrapper.find("mark > strong > span.text-primary").text()).toBe(
      "au club",
    );
    expect(wrapper.find("em").text()).toBe("Vraiment.");
    expect(wrapper.find("u.underline").text()).toBe("Souligné");

    const mailLink = wrapper.find("a");
    expect(mailLink.attributes("href")).toBe(
      "mailto:archerschapelle@gmail.com",
    );
    expect(mailLink.attributes("target")).toBeUndefined();
  });

  it("opens external links in a new tab and site paths in place", async () => {
    const wrapper = await mountSuspended(RichParagraph, {
      props: {
        paragraph: [
          { text: "FFTA", href: "https://www.ffta.fr" },
          { text: " concours", href: "/contests" },
        ],
      },
    });
    const [external, internal] = wrapper.findAll("a");

    expect(external?.attributes("target")).toBe("_blank");
    expect(external?.attributes("rel")).toBe("noopener noreferrer");
    expect(internal?.attributes("href")).toBe("/contests");
    expect(internal?.attributes("target")).toBeUndefined();
  });

  it("escapes text instead of rendering it as HTML", async () => {
    const wrapper = await mountSuspended(RichParagraph, {
      props: {
        paragraph: [{ text: '<img src="x" onerror="alert(1)">' }],
      },
    });

    expect(wrapper.find("img").exists()).toBe(false);
    expect(wrapper.text()).toBe('<img src="x" onerror="alert(1)">');
  });
});

describe("link input", () => {
  it.each([
    ["  archerschapelle@gmail.com ", "mailto:archerschapelle@gmail.com"],
    ["www.ffta.fr", "https://www.ffta.fr"],
    ["ffta.fr/competitions", "https://ffta.fr/competitions"],
    ["https://www.ffta.fr", "https://www.ffta.fr"],
    ["/contests", "/contests"],
    ["javascript:alert(1)", "javascript:alert(1)"],
  ])("completes %j as %j", (input, expected) => {
    expect(normaliseLinkInput(input)).toBe(expected);
  });

  it("uses the server rule to accept or refuse a link", () => {
    expect(isAllowedLinkHref("https://www.ffta.fr")).toBe(true);
    expect(isAllowedLinkHref("javascript:alert(1)")).toBe(false);
  });
});

describe("RichParagraph inline", () => {
  it("renders the runs in a span when asked", async () => {
    const wrapper = await mountSuspended(RichParagraph, {
      props: { paragraph: [{ text: "en ligne" }], tag: "span" },
    });

    expect(wrapper.element.tagName).toBe("SPAN");
    expect(wrapper.text()).toBe("en ligne");
  });
});

describe("non-breaking spaces in the editor", () => {
  const nonBreaking = richTextToolbarHandlers.nonBreakingSpace;
  let editor: Editor;

  const storedParagraphs = () => {
    return tiptapDocToRichParagraphs(editor.getJSON());
  };

  // Positions count the paragraph's opening token, so text offset n is n + 1.
  const selectText = (fromOffset: number, toOffset: number) => {
    editor.commands.setTextSelection({
      from: fromOffset + 1,
      to: toOffset + 1,
    });
  };

  beforeEach(() => {
    editor = new Editor({
      extensions: [StarterKit, NonBreakingSpace],
      content: richParagraphsToTiptapDoc([
        [{ text: "Un club de " }, { text: "tir à l’arc", bold: true }],
      ]),
    });
  });

  afterEach(() => {
    editor.destroy();
  });

  it("binds the selected words, keeping their formatting", () => {
    selectText(8, 21);

    expect(nonBreaking.canExecute(editor)).toBe(true);
    nonBreaking.execute(editor).run();

    expect(storedParagraphs()).toEqual([
      [
        { text: `Un club de${NON_BREAKING_SPACE}` },
        {
          text: `tir${NON_BREAKING_SPACE}à${NON_BREAKING_SPACE}l’arc`,
          bold: true,
        },
      ],
    ]);
    expect(nonBreaking.isActive(editor)).toBe(true);
  });

  it("unbinds them when the selection has only non-breaking spaces", () => {
    selectText(8, 21);
    nonBreaking.execute(editor).run();
    nonBreaking.execute(editor).run();

    expect(storedParagraphs()).toEqual([
      [{ text: "Un club de " }, { text: "tir à l’arc", bold: true }],
    ]);
    expect(nonBreaking.isActive(editor)).toBe(false);
  });

  it("leaves spaces outside the selection alone", () => {
    selectText(8, 15);
    nonBreaking.execute(editor).run();

    expect(storedParagraphs()).toEqual([
      [
        { text: `Un club de${NON_BREAKING_SPACE}` },
        { text: `tir${NON_BREAKING_SPACE}à l’arc`, bold: true },
      ],
    ]);
  });

  it("keeps a hyphenated word whole, and frees it again", () => {
    editor.commands.setContent(
      richParagraphsToTiptapDoc([[{ text: "entraide et fair-play" }]]),
    );
    selectText(9, 21);
    nonBreaking.execute(editor).run();

    expect(storedParagraphs()).toEqual([
      [{ text: `entraide et${NON_BREAKING_SPACE}fair-${WORD_JOINER}play` }],
    ]);
    expect(nonBreaking.isActive(editor)).toBe(true);

    selectText(9, 22);
    nonBreaking.execute(editor).run();

    expect(storedParagraphs()).toEqual([[{ text: "entraide et fair-play" }]]);
  });

  it("is unavailable when the selection has no space", () => {
    selectText(0, 2);

    expect(nonBreaking.canExecute(editor)).toBe(false);
  });

  it("finds each non-breaking space so the editor can mark it", () => {
    selectText(8, 21);
    nonBreaking.execute(editor).run();

    expect(findBindingMarks(editor.state.doc)).toEqual([11, 15, 17]);
  });

  it("marks a bound hyphen, not its invisible word joiner", () => {
    editor.commands.setContent(
      richParagraphsToTiptapDoc([[{ text: "et fair-play" }]]),
    );
    selectText(0, 12);
    nonBreaking.execute(editor).run();

    // « et », space at offset 2, hyphen at offset 7, joiner at offset 8.
    expect(findBindingMarks(editor.state.doc)).toEqual([3, 8]);
  });
});
