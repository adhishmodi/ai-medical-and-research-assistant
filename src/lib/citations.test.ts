import { describe, expect, it } from "vitest";
import {
  cleanTextEntities,
  exportBibliography,
  formatSourceCitation,
  isSafeHttpUrl,
  isSpecificEvidenceUrl,
} from "./citations";

describe("citations utilities", () => {
  it("allows only http/https URLs and blocks unsafe schemes", () => {
    expect(isSafeHttpUrl("https://pubmed.ncbi.nlm.nih.gov/12345678/")).toBe(true);
    expect(isSafeHttpUrl("http://example.org/paper")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHttpUrl("")).toBe(false);
    expect(isSafeHttpUrl(undefined)).toBe(false);
  });

  it("decodes HTML/numeric entities cleanly", () => {
    expect(cleanTextEntities("TNF-&alpha; &amp; IL-6 &ndash; meta&#45;analysis")).toBe(
      "TNF-α & IL-6 – meta-analysis",
    );
  });

  it("formats citations in plain, APA, Vancouver, and BibTeX", () => {
    const source = {
      title: "Intensive versus Standard Blood-Pressure Control",
      organization: "PubMed",
      description: "Landmark trial.",
      url: "https://pubmed.ncbi.nlm.nih.gov/26551272/",
      publicationYear: "2015",
      studyType: "Randomized Controlled Trial",
    };

    expect(formatSourceCitation(source, "plain")).toContain("2015");
    expect(formatSourceCitation(source, "apa")).toBe(
      "PubMed. (2015). Intensive versus Standard Blood-Pressure Control. https://pubmed.ncbi.nlm.nih.gov/26551272/",
    );
    expect(formatSourceCitation(source, "vancouver")).toContain("Available from:");
    expect(formatSourceCitation(source, "bibtex")).toContain("@misc{");
    expect(formatSourceCitation(source, "bibtex")).toContain("year = {2015}");
  });

  it("exports bibliography in BibTeX and Markdown formats", () => {
    const sources = [
      {
        title: "Diabetes Fact Sheet",
        organization: "World Health Organization",
        description: "Global overview.",
        url: "https://www.who.int/news-room/fact-sheets/detail/diabetes",
      },
    ];
    expect(exportBibliography(sources, "bibtex")).toContain("World Health Organization");
    expect(exportBibliography(sources, "markdown")).toContain("# Bibliography");
    expect(exportBibliography(sources, "markdown")).toContain(
      "[Diabetes Fact Sheet](https://www.who.int/news-room/fact-sheets/detail/diabetes)",
    );
  });
});

describe("isSpecificEvidenceUrl", () => {
  it("accepts specific PubMed article and WHO condition pages", () => {
    expect(isSpecificEvidenceUrl("https://pubmed.ncbi.nlm.nih.gov/12345678/")).toBe(true);
    expect(
      isSpecificEvidenceUrl("https://www.who.int/news-room/fact-sheets/detail/diabetes"),
    ).toBe(true);
  });

  it("rejects platform homepages and broad catalogue pages", () => {
    expect(isSpecificEvidenceUrl("https://pubmed.ncbi.nlm.nih.gov/")).toBe(false);
    expect(isSpecificEvidenceUrl("https://pubmed.ncbi.nlm.nih.gov/?term=diabetes")).toBe(false);
    expect(isSpecificEvidenceUrl("https://www.cochranelibrary.com/")).toBe(false);
    expect(isSpecificEvidenceUrl("https://www.who.int/health-topics")).toBe(false);
  });
});
