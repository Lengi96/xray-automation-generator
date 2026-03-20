import { addDays, subDays } from "date-fns";

import type { ImportedTestCase, IntegrationProfile } from "@/lib/domain";

const now = new Date();

export const demoIntegrationProfiles: IntegrationProfile[] = [
  {
    provider: "mock-xray",
    mode: "mock",
    name: "Demo Mock Import",
    credentialsHint: "No credentials required. Uses seeded local Xray-like JSON fixtures.",
    summary: "Recommended for portfolio demos, local development, and deterministic stakeholder walkthroughs."
  },
  {
    provider: "jira-xray",
    mode: "live",
    name: "Jira + Xray Live Import",
    jiraBaseUrl: process.env.JIRA_BASE_URL,
    jiraProjectKey: process.env.JIRA_PROJECT_KEY,
    credentialsHint: "Configured via server-side environment variables for internal use.",
    summary: "Uses Jira REST metadata and configurable Xray step field mappings."
  }
];

export const demoImportedTestCases: ImportedTestCase[] = [
  {
    id: "demo-auth-101",
    externalKey: "AUTH-101",
    summary: "Allow a valid consultant to sign in and reach the dashboard.",
    title: "Successful login with valid consultant account",
    preconditions: [
      "A seeded consultant user exists with valid credentials.",
      "The login page is reachable in the target environment."
    ],
    labels: ["smoke", "auth", "web"],
    priority: "High",
    component: "Authentication",
    linkedIssueKeys: ["REQ-12"],
    sourceMode: "mock",
    manualStatus: "manual",
    importedAt: subDays(now, 2).toISOString(),
    rawPayload: {
      issueId: "10001",
      xrayTestId: "XR-201"
    },
    steps: [
      {
        id: "auth-101-step-1",
        index: 1,
        action: "Navigate to the login page.",
        expectedResult: "The login form is displayed.",
        raw: {
          action: "Navigate to the login page.",
          expectedResult: "The login form is displayed."
        }
      },
      {
        id: "auth-101-step-2",
        index: 2,
        action: "Enter a valid email and password and submit the form.",
        expectedResult: "The user is redirected to the dashboard.",
        raw: {
          action: "Enter a valid email and password and submit the form.",
          expectedResult: "The user is redirected to the dashboard."
        }
      },
      {
        id: "auth-101-step-3",
        index: 3,
        action: "Observe the top navigation after login.",
        expectedResult: "The user name and logout action are visible.",
        raw: {
          action: "Observe the top navigation after login.",
          expectedResult: "The user name and logout action are visible."
        }
      }
    ]
  },
  {
    id: "demo-auth-204",
    externalKey: "AUTH-204",
    summary: "Reset the account password through an email-based recovery link.",
    title: "Reset password via email link",
    preconditions: ["An active user account exists.", "The email service is available."],
    labels: ["auth", "email", "recovery"],
    priority: "Medium",
    component: "Authentication",
    linkedIssueKeys: ["REQ-29"],
    sourceMode: "mock",
    manualStatus: "manual",
    importedAt: subDays(now, 1).toISOString(),
    rawPayload: {
      issueId: "10002",
      xrayTestId: "XR-204"
    },
    steps: [
      {
        id: "auth-204-step-1",
        index: 1,
        action: "Open the forgot password page and submit the registered email address.",
        expectedResult: "A confirmation message indicates that reset instructions were sent.",
        raw: {
          action: "Open the forgot password page and submit the registered email address.",
          expectedResult: "A confirmation message indicates that reset instructions were sent."
        }
      },
      {
        id: "auth-204-step-2",
        index: 2,
        action: "Open the reset email and follow the reset link.",
        expectedResult: "The password reset form opens for the correct user.",
        raw: {
          action: "Open the reset email and follow the reset link.",
          expectedResult: "The password reset form opens for the correct user."
        }
      },
      {
        id: "auth-204-step-3",
        index: 3,
        action: "Set a new password and confirm it.",
        expectedResult: "The user can sign in with the new password.",
        raw: {
          action: "Set a new password and confirm it.",
          expectedResult: "The user can sign in with the new password."
        }
      }
    ]
  },
  {
    id: "demo-bill-309",
    externalKey: "BILL-309",
    summary: "Export an invoice PDF and verify that it matches the approved brand template.",
    title: "Export invoice PDF matches branded template",
    preconditions: ["A paid invoice exists for the selected customer.", "The branding pack is configured for the tenant."],
    labels: ["billing", "pdf", "visual"],
    priority: "High",
    component: "Billing",
    linkedIssueKeys: ["REQ-88"],
    sourceMode: "mock",
    manualStatus: "manual",
    importedAt: addDays(now, -5).toISOString(),
    rawPayload: {
      issueId: "10003",
      xrayTestId: "XR-309"
    },
    steps: [
      {
        id: "bill-309-step-1",
        index: 1,
        action: "Open the invoice detail page and trigger PDF export.",
        expectedResult: "A PDF file is generated for the selected invoice.",
        raw: {
          action: "Open the invoice detail page and trigger PDF export.",
          expectedResult: "A PDF file is generated for the selected invoice."
        }
      },
      {
        id: "bill-309-step-2",
        index: 2,
        action: "Open the generated PDF and review the layout.",
        expectedResult: "The logo, typography, alignment, totals section, and footer match the approved branded template.",
        raw: {
          action: "Open the generated PDF and review the layout.",
          expectedResult: "The logo, typography, alignment, totals section, and footer match the approved branded template."
        }
      }
    ]
  },
  {
    id: "demo-chk-411",
    externalKey: "CHK-411",
    summary: "Ensure an invalid promotion code is rejected at checkout.",
    title: "Reject invalid discount code during checkout",
    preconditions: ["A shippable product is in the cart.", "The checkout page is reachable."],
    labels: ["checkout", "promo", "negative"],
    priority: "Medium",
    component: "Checkout",
    linkedIssueKeys: ["REQ-143"],
    sourceMode: "mock",
    manualStatus: "manual",
    importedAt: addDays(now, -3).toISOString(),
    rawPayload: {
      issueId: "10004",
      xrayTestId: "XR-411"
    },
    steps: [
      {
        id: "chk-411-step-1",
        index: 1,
        action: "Proceed to checkout and enter an invalid discount code.",
        expectedResult: "",
        raw: {
          action: "Proceed to checkout and enter an invalid discount code.",
          expectedResult: ""
        }
      },
      {
        id: "chk-411-step-2",
        index: 2,
        action: "Click apply and verify the response.",
        expectedResult: "The system should handle the invalid code properly.",
        raw: {
          action: "Click apply and verify the response.",
          expectedResult: "The system should handle the invalid code properly."
        }
      }
    ]
  }
];
