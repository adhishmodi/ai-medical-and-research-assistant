import { afterEach, describe, expect, it, vi } from "vitest";
import { searchPubMed } from "./pubmed.server";

afterEach(() => {
  vi.unstubAllGlobals();
});

function mockPubMedResponses(xml: string, ids = ["111", "222"]): void {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input));
      if (url.pathname.endsWith("/esearch.fcgi")) {
        return new Response(JSON.stringify({ esearchresult: { idlist: ids } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      if (url.pathname.endsWith("/efetch.fcgi")) {
        return new Response(xml, { status: 200 });
      }
      throw new Error("Unexpected PubMed endpoint: " + url.pathname);
    }),
  );
}

describe("searchPubMed", () => {
  it("keeps only fetched article records and decodes XML metadata", async () => {
    mockPubMedResponses(`
      <PubmedArticle>
        <MedlineCitation>
          <PMID>111</PMID>
          <Article>
            <Journal>
              <ISSN>1234-5678</ISSN>
              <JournalIssue><PubDate><Year>2024</Year></PubDate></JournalIssue>
              <Title>Example Journal</Title>
            </Journal>
            <ArticleTitle>Study &amp; outcomes</ArticleTitle>
            <Abstract><AbstractText>Alpha &#946; &amp; beta.</AbstractText></Abstract>
            <PublicationTypeList><PublicationType>Clinical Trial</PublicationType></PublicationTypeList>
          </Article>
        </MedlineCitation>
      </PubmedArticle>
    `);

    const articles = await searchPubMed("clinical evidence", 5);

    expect(articles).toHaveLength(1);
    expect(articles[0]).toMatchObject({
      pmid: "111",
      title: "Study & outcomes",
      journal: "Example Journal",
      publicationDate: "2024",
      abstract: "Alpha β & beta.",
      studyType: "Clinical Trial",
      url: "https://pubmed.ncbi.nlm.nih.gov/111/",
    });
  });

  it("returns no fabricated source when EFetch has no matching article records", async () => {
    mockPubMedResponses("<PubmedArticleSet />");

    await expect(searchPubMed("clinical evidence", 5)).resolves.toEqual([]);
  });
});
