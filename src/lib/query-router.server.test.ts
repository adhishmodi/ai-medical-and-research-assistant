import { describe, expect, it } from "vitest";
import { classifyQuery, inferMedicalTopic } from "./query-router.server";

describe("classifyQuery", () => {
  it("routes research questions to PubMed and trusted sources", () => {
    const route = classifyQuery("What does recent research say about COPD treatment?");
    expect(route.category).toBe("research");
    expect(route.usePubMed).toBe(true);
    expect(route.useTrustedSources).toBe(true);
    expect(route.pubMedLimit).toBe(8);
    expect(route.trustedLimit).toBe(4);
    expect(route.safetyFirst).toBe(false);
  });

  it("prioritizes urgent safety routing", () => {
    const route = classifyQuery("I have severe chest pain and difficulty breathing");
    expect(route.category).toBe("urgent-safety");
    expect(route.usePubMed).toBe(false);
    expect(route.useTrustedSources).toBe(true);
    expect(route.safetyFirst).toBe(true);
  });

  it("routes medication questions with safety-focused research", () => {
    const route = classifyQuery(
      "What are common side effects and interactions of this medication?",
    );
    expect(route.category).toBe("medication");
    expect(route.usePubMed).toBe(true);
    expect(route.useTrustedSources).toBe(true);
    expect(route.safetyFirst).toBe(true);
  });

  it("keeps educational stroke research out of the urgent-safety route", () => {
    const route = classifyQuery("What does current research say about stroke prevention?");

    expect(route.category).toBe("research");
    expect(route.safetyFirst).toBe(false);
    expect(route.usePubMed).toBe(true);
  });

  it("routes a first-person possible stroke as urgent", () => {
    const route = classifyQuery("I think I am having a stroke right now");

    expect(route.category).toBe("urgent-safety");
    expect(route.safetyFirst).toBe(true);
  });

  it("classifies drug discovery research as research, not medication advice", () => {
    const route = classifyQuery("Summarize research on drug discovery mechanisms");

    expect(route.category).toBe("research");
    expect(route.safetyFirst).toBe(false);
  });

  it("does not retrieve medical evidence for clearly non-medical questions", () => {
    const route = classifyQuery("How do I improve my JavaScript code?");
    expect(route.category).toBe("non-medical");
    expect(route.usePubMed).toBe(false);
    expect(route.useTrustedSources).toBe(false);
  });
});


describe("medical topic inference", () => {
  it("recognizes detailed diabetes diagnosis and management questions", () => {
    const question =
      "A patient has polyuria, polydipsia and an HbA1c of 7.2%. Explain diabetes mellitus diagnosis and management.";
    expect(inferMedicalTopic(question)).toBe("Diabetes Mellitus Diagnosis and Management");
    expect(classifyQuery(question).usePubMed).toBe(true);
    expect(classifyQuery(question).useTrustedSources).toBe(true);
  });

  it("recognizes diabetes-related questions that do not use the word diabetes", () => {
    expect(inferMedicalTopic("Explain elevated HbA1c and fasting blood glucose")).toBe(
      "Diabetes Mellitus Diagnosis and Management",
    );
  });

  it("distinguishes type 1 and gestational diabetes topics", () => {
    expect(inferMedicalTopic("Management of type 1 diabetes")).toBe("Type 1 Diabetes Mellitus");
    expect(inferMedicalTopic("Gestational diabetes screening")).toBe("Gestational Diabetes");
  });
});
