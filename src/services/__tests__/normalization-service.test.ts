import { describe, it, expect } from "vitest";
import { normalizeImportedTestCase } from "../normalization-service";
import type { ImportedTestCase } from "@/lib/domain";

// ─── Fixtures ─────────────────────────────────────────────────────────────────

function makeCase(overrides: Partial<ImportedTestCase> = {}): ImportedTestCase {
  return {
    id: "tc-1",
    externalKey: "TC-001",
    title: "Submit a form",
    summary: "Submit a basic form and verify the result",
    preconditions: [],
    labels: [],
    linkedIssueKeys: [],
    sourceMode: "mock",
    manualStatus: "manual",
    importedAt: new Date().toISOString(),
    rawPayload: {},
    steps: [
      {
        id: "step-1",
        index: 1,
        action: "Click the submit button",
        expectedResult: "Form is submitted",
        raw: { action: "Click the submit button", expectedResult: "Form is submitted" }
      }
    ],
    ...overrides
  };
}

// ─── Basic normalization ───────────────────────────────────────────────────────

describe("normalizeImportedTestCase — basic normalization", () => {
  it("preserves id and externalKey", () => {
    const result = normalizeImportedTestCase(makeCase());
    expect(result.id).toBe("tc-1");
    expect(result.externalKey).toBe("TC-001");
  });

  it("normalizes whitespace in action text", () => {
    const result = normalizeImportedTestCase(makeCase({
      steps: [{
        id: "s1", index: 1,
        action: "  Click   the   button  ",
        raw: { action: "  Click   the   button  " }
      }]
    }));
    expect(result.steps[0].action).toBe("Click the button");
  });

  it("produces featureTitle from component + title when component is set", () => {
    const result = normalizeImportedTestCase(makeCase({ component: "Checkout" }));
    expect(result.featureTitle).toBe("Checkout: Submit a form");
  });

  it("uses title as featureTitle when no component", () => {
    const result = normalizeImportedTestCase(makeCase());
    expect(result.featureTitle).toBe("Submit a form");
  });

  it("maps preconditions through cleanText", () => {
    const result = normalizeImportedTestCase(makeCase({ preconditions: ["  User is logged in.  "] }));
    expect(result.preconditions).toEqual(["User is logged in."]);
  });

  it("filters out empty preconditions", () => {
    const result = normalizeImportedTestCase(makeCase({ preconditions: ["", "  ", "Valid precondition"] }));
    expect(result.preconditions).toEqual(["Valid precondition"]);
  });
});

// ─── Tag generation ───────────────────────────────────────────────────────────

describe("normalizeImportedTestCase — tag generation", () => {
  it("always includes an @xray tag", () => {
    const result = normalizeImportedTestCase(makeCase());
    expect(result.tags.some((t) => t.startsWith("@xray_TC_001"))).toBe(true);
  });

  it("includes @priority tag when priority is set", () => {
    const result = normalizeImportedTestCase(makeCase({ priority: "High" }));
    expect(result.tags.some((t) => t.includes("priority_high"))).toBe(true);
  });

  it("includes @component tag when component is set", () => {
    const result = normalizeImportedTestCase(makeCase({ component: "Auth" }));
    expect(result.tags.some((t) => t.includes("component_auth"))).toBe(true);
  });

  it("includes @label tags for each label", () => {
    const result = normalizeImportedTestCase(makeCase({ labels: ["regression", "smoke"] }));
    expect(result.tags.some((t) => t.includes("label_regression"))).toBe(true);
    expect(result.tags.some((t) => t.includes("label_smoke"))).toBe(true);
  });
});

// ─── Step warnings ────────────────────────────────────────────────────────────

describe("normalizeImportedTestCase — step warnings", () => {
  it("adds missing expected result warning when expectedResult is absent", () => {
    const result = normalizeImportedTestCase(makeCase({
      steps: [{ id: "s1", index: 1, action: "Click button", raw: { action: "Click button" } }]
    }));
    expect(result.steps[0].warnings.some((w) => w.includes("expected result"))).toBe(true);
  });

  it("adds ambiguous phrasing warning for vague words", () => {
    const result = normalizeImportedTestCase(makeCase({
      steps: [{
        id: "s1", index: 1,
        action: "Verify the form submits correctly",
        expectedResult: "Form submits correctly",
        raw: { action: "Verify the form submits correctly", expectedResult: "Form submits correctly" }
      }]
    }));
    expect(result.steps[0].warnings.some((w) => w.includes("ambiguous"))).toBe(true);
  });

  it("adds multiple actions warning for steps with two or more 'and' conjunctions", () => {
    const result = normalizeImportedTestCase(makeCase({
      steps: [{
        id: "s1", index: 1,
        action: "Open the page and fill the form and click submit",
        expectedResult: "Success",
        raw: { action: "Open the page and fill the form and click submit", expectedResult: "Success" }
      }]
    }));
    expect(result.steps[0].warnings.some((w) => w.includes("multiple actions"))).toBe(true);
  });

  it("marks step automatable=false for visual signals", () => {
    const result = normalizeImportedTestCase(makeCase({
      steps: [{
        id: "s1", index: 1,
        action: "Check the font size looks correct",
        expectedResult: "Font is readable",
        raw: { action: "Check the font size looks correct", expectedResult: "Font is readable" }
      }]
    }));
    expect(result.steps[0].automatable).toBe(false);
  });

  it("marks step automatable=true for a clean step", () => {
    const result = normalizeImportedTestCase(makeCase());
    expect(result.steps[0].automatable).toBe(true);
  });
});

// ─── Implicit expected result extraction ──────────────────────────────────────

describe("normalizeImportedTestCase — implicit expected result extraction", () => {
  it("extracts expected result from action when pattern 'verify that X' is present", () => {
    const result = normalizeImportedTestCase(makeCase({
      steps: [{
        id: "s1", index: 1,
        action: "Click submit and verify that the success message appears",
        raw: { action: "Click submit and verify that the success message appears" }
      }]
    }));
    expect(result.steps[0].expectedResult).toBe("the success message appears");
  });
});

// ─── Reusable setup candidates ────────────────────────────────────────────────

describe("normalizeImportedTestCase — reusable setup candidates", () => {
  it("marks first login step as reusable setup candidate", () => {
    const result = normalizeImportedTestCase(makeCase({
      steps: [{
        id: "s1", index: 1,
        action: "Login to the application",
        expectedResult: "User is authenticated",
        raw: { action: "Login to the application", expectedResult: "User is authenticated" }
      }]
    }));
    expect(result.steps[0].reusableSetupCandidate).toBe(true);
  });

  it("does NOT mark a later login step (index > 2) as reusable", () => {
    const result = normalizeImportedTestCase(makeCase({
      steps: [
        { id: "s1", index: 1, action: "Open the app", expectedResult: "App loads", raw: { action: "Open the app", expectedResult: "App loads" } },
        { id: "s2", index: 2, action: "Navigate to settings", expectedResult: "Settings page opens", raw: { action: "Navigate to settings", expectedResult: "Settings page opens" } },
        { id: "s3", index: 3, action: "Login as admin", expectedResult: "Admin dashboard appears", raw: { action: "Login as admin", expectedResult: "Admin dashboard appears" } }
      ]
    }));
    expect(result.steps[2].reusableSetupCandidate).toBe(false);
  });
});

// ─── Mixed-language detection ─────────────────────────────────────────────────

describe("normalizeImportedTestCase — language warnings", () => {
  it("flags mixed German/English content", () => {
    const result = normalizeImportedTestCase(makeCase({
      title: "Formular submit und verify",
      steps: [{
        id: "s1", index: 1,
        action: "Klicken Sie auf Bestätigen",
        expectedResult: "Form is submitted",
        raw: { action: "Klicken Sie auf Bestätigen", expectedResult: "Form is submitted" }
      }]
    }));
    expect(result.languageWarnings.length).toBeGreaterThan(0);
  });

  it("does not flag pure English content", () => {
    const result = normalizeImportedTestCase(makeCase());
    expect(result.languageWarnings).toHaveLength(0);
  });
});
