import { describe, it, expect, vi } from "vitest";

const { createRootMock } = vi.hoisted(() => ({
  createRootMock: vi.fn(() => ({ render: vi.fn() })),
}));

vi.mock("react-dom/client", () => ({
  createRoot: createRootMock,
}));

describe("app entry", () => {
  it("mounts the app into #root", async () => {
    document.body.innerHTML = '<div id="root"></div>';
    await import("../index");
    expect(createRootMock).toHaveBeenCalledWith(document.getElementById("root"));
    expect(createRootMock.mock.results[0]?.value.render).toHaveBeenCalled();
  });

  it("throws when #root is missing", async () => {
    vi.resetModules();
    document.body.innerHTML = "";
    await expect(import("../index")).rejects.toThrow("Root element #root was not found");
  });
});
