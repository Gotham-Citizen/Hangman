import { describe, it, expect, vi, afterEach } from "vitest";

afterEach(async () => {
  vi.restoreAllMocks();
  const { default: i18n } = await import("../utils/i18n");
  await i18n.changeLanguage("en");
});

describe("i18n", () => {
  it("updates document language and title when the language changes", async () => {
    const { default: i18n } = await import("../utils/i18n");
    await i18n.changeLanguage("es");
    expect(document.documentElement.lang).toBe("es");
    expect(document.title).toBe(i18n.t("pageTitle"));
  });

  it("detects a Chinese browser language", async () => {
    vi.resetModules();
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("zh-CN");
    const { default: i18n } = await import("../utils/i18n");
    expect(i18n.language).toBe("zh");
    expect(document.documentElement.lang).toBe("zh");
  });

  it("detects a Spanish browser language", async () => {
    vi.resetModules();
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("es-MX");
    const { default: i18n } = await import("../utils/i18n");
    expect(i18n.language).toBe("es");
    expect(document.documentElement.lang).toBe("es");
  });

  it("falls back to English for other browser languages", async () => {
    vi.resetModules();
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("fr-FR");
    const { default: i18n } = await import("../utils/i18n");
    expect(i18n.language).toBe("en");
    expect(document.documentElement.lang).toBe("en");
  });

  it("uses the language when resolvedLanguage is not set", async () => {
    vi.resetModules();
    const fakeI18n = {
      language: "en",
      resolvedLanguage: undefined,
      use() { return this; },
      init() { return this; },
      t(key: string) { return key; },
      on() {},
    };
    vi.doMock("i18next", () => ({ default: fakeI18n }));
    try {
      const { default: i18n } = await import("../utils/i18n");
      expect(i18n).toBe(fakeI18n);
      expect(document.documentElement.lang).toBe("en");
    } finally {
      vi.doUnmock("i18next");
      vi.resetModules();
    }
  });
});
