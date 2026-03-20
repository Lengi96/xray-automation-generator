import { PrismaClient } from "@prisma/client";

import { demoImportedTestCases } from "../src/lib/demo-data";
import { assessAutomationSuitability } from "../src/services/assessment-service";
import { generateNotesMarkdown, generateSummaryJson } from "../src/services/export-service";
import { generateGherkin } from "../src/services/gherkin-generation-service";
import { normalizeImportedTestCase } from "../src/services/normalization-service";
import { generatePlaywrightSkeleton } from "../src/services/playwright-generation-service";

const prisma = new PrismaClient();

function toJsonValue<T>(value: T) {
  return JSON.parse(JSON.stringify(value));
}

async function main() {
  const project = await prisma.project.upsert({
    where: { slug: "xray-automation-generator-demo" },
    update: {
      name: "Xray Automation Generator Demo",
      jiraProjectKey: "AUTH"
    },
    create: {
      name: "Xray Automation Generator Demo",
      slug: "xray-automation-generator-demo",
      jiraProjectKey: "AUTH",
      description: "Demo portfolio project for converting Xray manual test cases into automation-ready assets."
    }
  });

  const integration = await prisma.integrationConfig.upsert({
    where: { id: "demo-mock-config" },
    update: {
      name: "Demo Mock Import",
      provider: "MOCK_XRAY",
      mode: "MOCK",
      isActive: true,
      projectId: project.id,
      jiraProjectKey: "AUTH"
    },
    create: {
      id: "demo-mock-config",
      name: "Demo Mock Import",
      provider: "MOCK_XRAY",
      mode: "MOCK",
      isActive: true,
      projectId: project.id,
      jiraProjectKey: "AUTH",
      credentialsHint: "No credentials required in mock mode."
    }
  });

  for (const item of demoImportedTestCases) {
    const normalized = normalizeImportedTestCase(item);
    const assessment = assessAutomationSuitability(normalized);
    const gherkin = generateGherkin(normalized, assessment);
    const playwright = generatePlaywrightSkeleton(normalized, assessment);
    const draft = {
      source: item,
      normalized,
      assessment,
      artifacts: {
        gherkin,
        playwright,
        notesMarkdown: "",
        summaryJson: ""
      }
    };

    const testCase = await prisma.importedTestCase.upsert({
      where: { externalKey: item.externalKey },
      update: {
        projectId: project.id,
        integrationConfigId: integration.id,
        title: item.title,
        summary: item.summary,
        preconditions: item.preconditions,
        labels: item.labels,
        priority: item.priority,
        component: item.component,
        linkedIssueKeys: item.linkedIssueKeys,
        manualStatus: "MANUAL",
        sourceMode: "MOCK",
        rawPayload: toJsonValue(item),
        normalizedContent: toJsonValue(normalized),
        importedAt: new Date(item.importedAt)
      },
      create: {
        projectId: project.id,
        integrationConfigId: integration.id,
        externalKey: item.externalKey,
        title: item.title,
        summary: item.summary,
        preconditions: item.preconditions,
        labels: item.labels,
        priority: item.priority,
        component: item.component,
        linkedIssueKeys: item.linkedIssueKeys,
        manualStatus: "MANUAL",
        sourceMode: "MOCK",
        rawPayload: toJsonValue(item),
        normalizedContent: toJsonValue(normalized),
        importedAt: new Date(item.importedAt)
      }
    });

    await prisma.importedTestStep.deleteMany({
      where: { testCaseId: testCase.id }
    });

    await prisma.importedTestStep.createMany({
      data: normalized.steps.map((step) => ({
        testCaseId: testCase.id,
        orderIndex: step.index,
        rawAction: step.originalAction,
        rawExpected: step.originalExpectedResult || null,
        normalizedAction: step.action,
        normalizedExpected: step.expectedResult || null,
        isAmbiguous: step.warnings.some((warning) => warning.includes("ambiguous")),
        isMissingExpected: !step.expectedResult,
        warnings: step.warnings
      }))
    });

    const run = await prisma.generationRun.create({
      data: {
        projectId: project.id,
        testCaseId: testCase.id,
        inputHash: `${item.externalKey}-seed`,
        generatorVersion: "mvp-1",
        status: "COMPLETED"
      }
    });

    await prisma.automationAssessment.create({
      data: {
        generationRunId: run.id,
        classification: mapClassification(assessment.classification),
        confidence: assessment.confidence,
        explanation: assessment.explanation,
        blockers: assessment.blockers,
        missingInformation: assessment.missingInformation,
        flakinessRisks: assessment.flakinessRisks,
        recommendedRefactoring: assessment.recommendations,
        reusableAbstractions: assessment.reusableAbstractions
      }
    });

    await prisma.generatedArtifact.createMany({
      data: [
        {
          generationRunId: run.id,
          testCaseId: testCase.id,
          type: "GHERKIN",
          language: "gherkin",
          content: gherkin
        },
        {
          generationRunId: run.id,
          testCaseId: testCase.id,
          type: "PLAYWRIGHT",
          language: "typescript",
          content: playwright
        },
        {
          generationRunId: run.id,
          testCaseId: testCase.id,
          type: "NOTES",
          language: "markdown",
          content: generateNotesMarkdown(draft)
        },
        {
          generationRunId: run.id,
          testCaseId: testCase.id,
          type: "SUMMARY_JSON",
          language: "json",
          content: generateSummaryJson(draft)
        }
      ]
    });
  }
}

function mapClassification(classification: string) {
  switch (classification) {
    case "fully_automatable":
      return "FULLY_AUTOMATABLE";
    case "partially_automatable":
      return "PARTIALLY_AUTOMATABLE";
    case "manual_only":
      return "MANUAL_ONLY";
    default:
      return "REQUIRES_TEST_DESIGN_IMPROVEMENT";
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
