import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePictureManagement } from "~/composables/usePictureManagement";

const UPLOAD_ENDPOINT = "/api/admin/website/gallery/upload";

const fetchMock = vi.fn();

const uploadedFilenames = (): string[] => {
  return fetchMock.mock.calls
    .filter(([url]) => {
      return url === UPLOAD_ENDPOINT;
    })
    .map(([, options]) => {
      const files = (options.body as FormData).getAll("files") as File[];
      return files
        .map((file) => {
          return file.name;
        })
        .join("+");
    });
};

beforeEach(() => {
  vi.stubGlobal("$fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("usePictureManagement uploadPictures", () => {
  it("sends one request per picture and carries on after a refused one", async () => {
    fetchMock.mockImplementation(
      async (url: string, options?: { body?: FormData }) => {
        if (url !== UPLOAD_ENDPOINT) {
          return { images: [], settings: { data: [] } };
        }

        const file = options?.body?.get("files") as File;
        if (file.name === "refused.jpg") {
          throw new Error("413");
        }

        return {
          results: [{ filename: file.name, success: true, image: null }],
        };
      },
    );

    const { uploadPictures } = usePictureManagement();
    const { results } = await uploadPictures([
      new File(["a"], "first.jpg"),
      new File(["b"], "refused.jpg"),
      new File(["c"], "last.jpg"),
    ]);

    expect(uploadedFilenames()).toEqual([
      "first.jpg",
      "refused.jpg",
      "last.jpg",
    ]);
    expect(
      results.map((result) => {
        return [result.filename, result.success];
      }),
    ).toEqual([
      ["first.jpg", true],
      ["refused.jpg", false],
      ["last.jpg", true],
    ]);
  });
});
