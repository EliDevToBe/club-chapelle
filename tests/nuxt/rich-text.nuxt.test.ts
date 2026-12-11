import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import RichParagraph from "~/components/website/RichParagraph.vue";
import {
  richParagraphsToTiptapDoc,
  tiptapDocToRichParagraphs,
} from "~/utils/rich-text-editor";
import type { RichParagraph as RichParagraphContent } from "~~/shared/website/rich-text.schema";

const formatted: RichParagraphContent = [
  { text: "Bienvenue " },
  { text: "au club", bold: true, highlight: true, color: "primary" },
  { text: " !" },
  { text: " Vraiment.", italic: true },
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
              { type: "hardBreak" },
            ],
          },
        ],
      }),
    ).toEqual([[{ text: "code" }, { text: " rouge" }]]);
  });
});

describe("RichParagraph", () => {
  it("renders formatting as semantic markup", async () => {
    const wrapper = await mountSuspended(RichParagraph, {
      props: { paragraph: formatted },
    });

    expect(wrapper.text()).toBe("Bienvenue au club ! Vraiment.");
    expect(wrapper.find("mark > strong > span.text-primary").text()).toBe(
      "au club",
    );
    expect(wrapper.find("em").text()).toBe("Vraiment.");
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
