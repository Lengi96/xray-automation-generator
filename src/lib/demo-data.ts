import { subDays } from "date-fns";

import type { ImportedTestCase, IntegrationProfile } from "@/lib/domain";
import { slugify } from "@/lib/utils";

const now = new Date();

type CaseSeed = {
  externalKey: string;
  title: string;
  summary: string;
  component: string;
  priority: "High" | "Medium" | "Low";
  labels: string[];
  linkedIssueKeys: string[];
  preconditions: string[];
  steps: Array<{
    action: string;
    expectedResult?: string;
  }>;
};

export const demoIntegrationProfiles: IntegrationProfile[] = [
  {
    provider: "mock-xray",
    mode: "mock",
    name: "Local Demo Dataset",
    credentialsHint: "No credentials required.",
    summary: "Seeded Xray-like cases for portfolio demos and local testing."
  },
  {
    provider: "jira-xray",
    mode: "live",
    name: "Jira + Xray Live Import",
    jiraBaseUrl: process.env.JIRA_BASE_URL,
    jiraProjectKey: process.env.JIRA_PROJECT_KEY,
    credentialsHint: "Configured via server-side environment variables.",
    summary: "Uses Jira REST metadata and configurable Xray field mappings."
  }
];

const caseSeeds: CaseSeed[] = [
  {
    externalKey: "AUTH-101",
    title: "Successful login with valid consultant account",
    summary: "Allow a valid consultant to sign in and reach the dashboard.",
    component: "Authentication",
    priority: "High",
    labels: ["smoke", "auth", "web"],
    linkedIssueKeys: ["REQ-12"],
    preconditions: ["A seeded consultant user exists with valid credentials.", "The login page is reachable in the target environment."],
    steps: [
      { action: "Navigate to the login page.", expectedResult: "The login form is displayed." },
      { action: "Enter a valid email and password and submit the form.", expectedResult: "The user is redirected to the dashboard." },
      { action: "Observe the top navigation after login.", expectedResult: "The user name and logout action are visible." }
    ]
  },
  {
    externalKey: "AUTH-102",
    title: "Sign out from the primary navigation",
    summary: "Allow an authenticated user to end the session from the header menu.",
    component: "Authentication",
    priority: "Medium",
    labels: ["auth", "navigation"],
    linkedIssueKeys: ["REQ-13"],
    preconditions: ["The user is signed in."],
    steps: [
      { action: "Open the profile menu and click logout.", expectedResult: "The active session is terminated." },
      { action: "Observe the browser after logout.", expectedResult: "The login page is shown." }
    ]
  },
  {
    externalKey: "AUTH-103",
    title: "Reject login for a locked account",
    summary: "Show a clear error when a locked account attempts to sign in.",
    component: "Authentication",
    priority: "High",
    labels: ["auth", "negative"],
    linkedIssueKeys: ["REQ-14"],
    preconditions: ["A locked user account exists."],
    steps: [
      { action: "Open the login page and submit credentials for the locked account.", expectedResult: "The system rejects the login attempt." },
      { action: "Review the error banner.", expectedResult: "The user is informed that the account is locked." }
    ]
  },
  {
    externalKey: "AUTH-104",
    title: "Reset password via email link",
    summary: "Reset the account password through an email-based recovery link.",
    component: "Authentication",
    priority: "Medium",
    labels: ["auth", "email", "recovery"],
    linkedIssueKeys: ["REQ-29"],
    preconditions: ["An active user account exists.", "The email service is available."],
    steps: [
      { action: "Open the forgot password page and submit the registered email address.", expectedResult: "A confirmation message indicates that reset instructions were sent." },
      { action: "Open the reset email and follow the reset link.", expectedResult: "The password reset form opens for the correct user." },
      { action: "Set a new password and confirm it.", expectedResult: "The user can sign in with the new password." }
    ]
  },
  {
    externalKey: "AUTH-105",
    title: "Prompt for MFA after valid credentials",
    summary: "Challenge the user for a second factor after primary authentication succeeds.",
    component: "Authentication",
    priority: "High",
    labels: ["auth", "mfa"],
    linkedIssueKeys: ["REQ-31"],
    preconditions: ["An MFA-enabled user exists."],
    steps: [
      { action: "Submit valid username and password.", expectedResult: "The MFA prompt is shown." },
      { action: "Enter a valid one-time code.", expectedResult: "The user is signed in." }
    ]
  },
  {
    externalKey: "CAT-201",
    title: "Search catalog by product name",
    summary: "Return matching catalog entries for a valid product search.",
    component: "Catalog",
    priority: "Medium",
    labels: ["catalog", "search"],
    linkedIssueKeys: ["REQ-52"],
    preconditions: ["Products exist in the catalog."],
    steps: [
      { action: "Enter a valid product name in the search field and submit.", expectedResult: "Matching products are listed." },
      { action: "Review the first result.", expectedResult: "The result includes title, price, and availability." }
    ]
  },
  {
    externalKey: "CAT-202",
    title: "Filter catalog by category",
    summary: "Limit the visible product list to a chosen category.",
    component: "Catalog",
    priority: "Medium",
    labels: ["catalog", "filter"],
    linkedIssueKeys: ["REQ-53"],
    preconditions: ["Products exist in multiple categories."],
    steps: [
      { action: "Open the category filter and select one category.", expectedResult: "Only products from the selected category remain visible." }
    ]
  },
  {
    externalKey: "CAT-203",
    title: "Show empty state for no search results",
    summary: "Inform the user when no catalog items match the query.",
    component: "Catalog",
    priority: "Low",
    labels: ["catalog", "search", "empty-state"],
    linkedIssueKeys: ["REQ-54"],
    preconditions: ["The catalog search page is reachable."],
    steps: [
      { action: "Search for a product name that does not exist.", expectedResult: "A no-results state is displayed." },
      { action: "Review the empty state action.", expectedResult: "A clear next step is offered to the user." }
    ]
  },
  {
    externalKey: "CART-301",
    title: "Add product to cart from detail page",
    summary: "Allow a shopper to add one product to the cart.",
    component: "Cart",
    priority: "High",
    labels: ["cart", "purchase"],
    linkedIssueKeys: ["REQ-61"],
    preconditions: ["A purchasable product exists."],
    steps: [
      { action: "Open a product detail page and click add to cart.", expectedResult: "The item is added to the cart." },
      { action: "Open the cart drawer.", expectedResult: "The selected product appears with quantity one." }
    ]
  },
  {
    externalKey: "CART-302",
    title: "Remove product from cart",
    summary: "Allow a shopper to remove an item from the cart.",
    component: "Cart",
    priority: "Medium",
    labels: ["cart", "negative"],
    linkedIssueKeys: ["REQ-62"],
    preconditions: ["The cart contains one product."],
    steps: [
      { action: "Open the cart and remove the existing item.", expectedResult: "The item is removed from the cart." },
      { action: "Review the cart state.", expectedResult: "The cart shows an empty state." }
    ]
  },
  {
    externalKey: "CHK-303",
    title: "Reject invalid discount code during checkout",
    summary: "Ensure an invalid promotion code is rejected at checkout.",
    component: "Checkout",
    priority: "Medium",
    labels: ["checkout", "promo", "negative"],
    linkedIssueKeys: ["REQ-143"],
    preconditions: ["A shippable product is in the cart.", "The checkout page is reachable."],
    steps: [
      { action: "Proceed to checkout and enter an invalid discount code." },
      { action: "Click apply and verify the response.", expectedResult: "The system should handle the invalid code properly." }
    ]
  },
  {
    externalKey: "CHK-304",
    title: "Complete checkout with valid card",
    summary: "Allow a shopper to place an order with a valid payment card.",
    component: "Checkout",
    priority: "High",
    labels: ["checkout", "payment"],
    linkedIssueKeys: ["REQ-144"],
    preconditions: ["A shippable product is in the cart.", "Valid payment test data is available."],
    steps: [
      { action: "Submit shipping details and valid card data.", expectedResult: "The payment is authorized." },
      { action: "Review the confirmation page.", expectedResult: "An order confirmation number is displayed." }
    ]
  },
  {
    externalKey: "CHK-305",
    title: "Reject expired payment card",
    summary: "Show a clear payment error for an expired card.",
    component: "Checkout",
    priority: "High",
    labels: ["checkout", "payment", "negative"],
    linkedIssueKeys: ["REQ-145"],
    preconditions: ["A shippable product is in the cart."],
    steps: [
      { action: "Submit checkout with an expired card.", expectedResult: "The payment request is declined." },
      { action: "Review the payment error.", expectedResult: "The user is told that the card is expired." }
    ]
  },
  {
    externalKey: "ORD-401",
    title: "Show order history for signed-in customer",
    summary: "Display previous orders to an authenticated customer.",
    component: "Orders",
    priority: "Medium",
    labels: ["orders", "account"],
    linkedIssueKeys: ["REQ-152"],
    preconditions: ["The customer has at least one order."],
    steps: [
      { action: "Navigate to the account orders page.", expectedResult: "The order history list is displayed." },
      { action: "Open one order detail page.", expectedResult: "Line items, totals, and status are shown." }
    ]
  },
  {
    externalKey: "ORD-402",
    title: "Cancel order before dispatch",
    summary: "Allow the customer to cancel an eligible order.",
    component: "Orders",
    priority: "Medium",
    labels: ["orders", "cancellation"],
    linkedIssueKeys: ["REQ-153"],
    preconditions: ["An order exists in a cancellable state."],
    steps: [
      { action: "Open the order detail page and choose cancel order.", expectedResult: "A cancellation confirmation is requested." },
      { action: "Confirm the cancellation.", expectedResult: "The order status changes to cancelled." }
    ]
  },
  {
    externalKey: "BILL-501",
    title: "Export invoice PDF matches branded template",
    summary: "Export an invoice PDF and verify that it matches the approved brand template.",
    component: "Billing",
    priority: "High",
    labels: ["billing", "pdf", "visual"],
    linkedIssueKeys: ["REQ-88"],
    preconditions: ["A paid invoice exists for the selected customer.", "The branding pack is configured for the tenant."],
    steps: [
      { action: "Open the invoice detail page and trigger PDF export.", expectedResult: "A PDF file is generated for the selected invoice." },
      { action: "Open the generated PDF and review the layout.", expectedResult: "The logo, typography, alignment, totals section, and footer match the approved branded template." }
    ]
  },
  {
    externalKey: "BILL-502",
    title: "Download billing statement as CSV",
    summary: "Allow a finance user to export billing statements as CSV.",
    component: "Billing",
    priority: "Medium",
    labels: ["billing", "export"],
    linkedIssueKeys: ["REQ-89"],
    preconditions: ["Billing statements exist for the selected month."],
    steps: [
      { action: "Open the statements page and trigger CSV export.", expectedResult: "A CSV file is downloaded." },
      { action: "Open the downloaded file.", expectedResult: "Headers and rows match the selected billing period." }
    ]
  },
  {
    externalKey: "USR-601",
    title: "Update profile contact information",
    summary: "Allow a user to save updated contact details in the profile page.",
    component: "User Profile",
    priority: "Medium",
    labels: ["profile", "account"],
    linkedIssueKeys: ["REQ-201"],
    preconditions: ["The user is signed in."],
    steps: [
      { action: "Open the profile page and update the phone number.", expectedResult: "The profile form is saved successfully." },
      { action: "Refresh the page.", expectedResult: "The new phone number remains visible." }
    ]
  },
  {
    externalKey: "USR-602",
    title: "Upload profile avatar",
    summary: "Allow a user to upload a new avatar image.",
    component: "User Profile",
    priority: "Low",
    labels: ["profile", "upload", "visual"],
    linkedIssueKeys: ["REQ-202"],
    preconditions: ["The user is signed in.", "A valid image file is available."],
    steps: [
      { action: "Open the profile page and upload a valid image.", expectedResult: "The new avatar is accepted." },
      { action: "Review the profile header.", expectedResult: "The image is displayed correctly." }
    ]
  },
  {
    externalKey: "USR-603",
    title: "Change account password from profile settings",
    summary: "Allow a signed-in user to rotate the password from account settings.",
    component: "User Profile",
    priority: "Medium",
    labels: ["profile", "security"],
    linkedIssueKeys: ["REQ-203"],
    preconditions: ["The user is signed in."],
    steps: [
      { action: "Open security settings and submit the current and new password.", expectedResult: "The password change is accepted." },
      { action: "Sign out and sign in with the new password.", expectedResult: "The user can access the account." }
    ]
  },
  {
    externalKey: "ADM-701",
    title: "Create a new internal user",
    summary: "Allow an administrator to create a new user account.",
    component: "Administration",
    priority: "High",
    labels: ["admin", "user-management"],
    linkedIssueKeys: ["REQ-251"],
    preconditions: ["An administrator account exists."],
    steps: [
      { action: "Open user management and create a new user.", expectedResult: "The account is created successfully." },
      { action: "Search for the new user.", expectedResult: "The new user appears in the results." }
    ]
  },
  {
    externalKey: "ADM-702",
    title: "Deactivate an active user account",
    summary: "Allow an administrator to deactivate a user account.",
    component: "Administration",
    priority: "High",
    labels: ["admin", "user-management"],
    linkedIssueKeys: ["REQ-252"],
    preconditions: ["An active user account exists."],
    steps: [
      { action: "Open user management and deactivate an active user.", expectedResult: "The account status changes to inactive." },
      { action: "Attempt to sign in with the deactivated user.", expectedResult: "The sign-in attempt is rejected." }
    ]
  },
  {
    externalKey: "REP-801",
    title: "Export usage report for selected date range",
    summary: "Allow a reporting user to export a usage report.",
    component: "Reporting",
    priority: "Medium",
    labels: ["reporting", "export"],
    linkedIssueKeys: ["REQ-301"],
    preconditions: ["Usage data exists for the selected period."],
    steps: [
      { action: "Open the reporting page and select a valid date range.", expectedResult: "The report preview refreshes." },
      { action: "Trigger report export.", expectedResult: "The report file is downloaded." }
    ]
  },
  {
    externalKey: "REP-802",
    title: "Review dashboard chart tooltip values",
    summary: "Ensure a reporting chart shows the expected values in the tooltip.",
    component: "Reporting",
    priority: "Low",
    labels: ["reporting", "chart", "visual"],
    linkedIssueKeys: ["REQ-302"],
    preconditions: ["Reporting data exists."],
    steps: [
      { action: "Open the reporting dashboard and hover over a chart data point.", expectedResult: "The tooltip is displayed." },
      { action: "Review the tooltip values and formatting.", expectedResult: "The values and labels are shown correctly." }
    ]
  },
  {
    externalKey: "NOT-901",
    title: "Send order confirmation email",
    summary: "Dispatch a confirmation email after a successful order.",
    component: "Notifications",
    priority: "Medium",
    labels: ["notifications", "email"],
    linkedIssueKeys: ["REQ-351"],
    preconditions: ["A successful order can be placed.", "The email service is available."],
    steps: [
      { action: "Place a valid order.", expectedResult: "The order is confirmed." },
      { action: "Open the customer mailbox.", expectedResult: "The order confirmation email is received." }
    ]
  },
  {
    externalKey: "NOT-902",
    title: "Mark in-app notification as read",
    summary: "Allow a user to mark a notification as read from the inbox.",
    component: "Notifications",
    priority: "Low",
    labels: ["notifications", "in-app"],
    linkedIssueKeys: ["REQ-352"],
    preconditions: ["An unread in-app notification exists."],
    steps: [
      { action: "Open the notification center and mark one notification as read.", expectedResult: "The notification changes to read state." }
    ]
  },
  {
    externalKey: "API-1001",
    title: "Retry webhook delivery after 500 response",
    summary: "Retry a failed webhook call after a server error.",
    component: "Integrations",
    priority: "High",
    labels: ["api", "webhook", "retry"],
    linkedIssueKeys: ["REQ-401"],
    preconditions: ["A webhook endpoint is configured.", "The receiver can return a 500 response."],
    steps: [
      { action: "Trigger an event that sends a webhook.", expectedResult: "The first delivery attempt fails with 500." },
      { action: "Observe the retry behavior.", expectedResult: "The webhook is retried according to the configured policy." }
    ]
  },
  {
    externalKey: "API-1002",
    title: "Write audit log entry for admin action",
    summary: "Create an audit log record whenever an administrator updates a user.",
    component: "Integrations",
    priority: "Medium",
    labels: ["api", "audit"],
    linkedIssueKeys: ["REQ-402"],
    preconditions: ["An administrator account exists.", "Audit logging is enabled."],
    steps: [
      { action: "Update a user record as an administrator.", expectedResult: "The update succeeds." },
      { action: "Open the audit log view.", expectedResult: "A new audit log entry is present for the action." }
    ]
  },
  {
    externalKey: "SEC-1101",
    title: "Expire inactive user session",
    summary: "Sign out the user after the configured inactivity timeout.",
    component: "Security",
    priority: "High",
    labels: ["security", "session"],
    linkedIssueKeys: ["REQ-451"],
    preconditions: ["The user is signed in.", "Session timeout is configured."],
    steps: [
      { action: "Remain inactive until the timeout threshold is reached.", expectedResult: "The session expires." },
      { action: "Interact with the application after timeout.", expectedResult: "The user is redirected to sign in again." }
    ]
  },
  {
    externalKey: "SEC-1102",
    title: "Display captcha after repeated failed logins",
    summary: "Show a captcha challenge after too many failed login attempts.",
    component: "Security",
    priority: "Medium",
    labels: ["security", "captcha", "manual"],
    linkedIssueKeys: ["REQ-452"],
    preconditions: ["A valid user account exists."],
    steps: [
      { action: "Submit invalid credentials repeatedly.", expectedResult: "A captcha challenge is triggered." },
      { action: "Review the challenge behavior.", expectedResult: "The captcha appears correctly and blocks further attempts until solved." }
    ]
  },
  {
    externalKey: "SET-1201",
    title: "Persist language preference",
    summary: "Remember the chosen UI language across sessions.",
    component: "Settings",
    priority: "Low",
    labels: ["settings", "preferences"],
    linkedIssueKeys: ["REQ-501"],
    preconditions: ["The user is signed in."],
    steps: [
      { action: "Change the interface language in settings.", expectedResult: "The UI switches to the selected language." },
      { action: "Sign out and sign in again.", expectedResult: "The selected language remains active." }
    ]
  },
  {
    externalKey: "SET-1202",
    title: "Reject duplicate API key name",
    summary: "Prevent creation of two API keys with the same display name.",
    component: "Settings",
    priority: "Low",
    labels: ["settings", "api-key", "negative"],
    linkedIssueKeys: ["REQ-502"],
    preconditions: ["One API key with a known name already exists."],
    steps: [
      { action: "Attempt to create a second API key with the same name.", expectedResult: "The request is rejected." },
      { action: "Review the validation message.", expectedResult: "A clear duplicate-name error is displayed." }
    ]
  },
  {
    externalKey: "SUP-1301",
    title: "Create support ticket from contact form",
    summary: "Allow a signed-in user to submit a support request.",
    component: "Support",
    priority: "Low",
    labels: ["support", "form"],
    linkedIssueKeys: ["REQ-551"],
    preconditions: ["The support form is reachable."],
    steps: [
      { action: "Complete the support form and submit it.", expectedResult: "The request is accepted." },
      { action: "Review the confirmation state.", expectedResult: "A ticket reference is shown." }
    ]
  },
  {
    externalKey: "SUP-1302",
    title: "Validate required support form fields",
    summary: "Require mandatory fields before a support request can be sent.",
    component: "Support",
    priority: "Low",
    labels: ["support", "validation", "negative"],
    linkedIssueKeys: ["REQ-552"],
    preconditions: ["The support form is reachable."],
    steps: [
      { action: "Submit the support form without a subject and description.", expectedResult: "Validation errors are shown for required fields." }
    ]
  }
];

function buildImportedCase(seed: CaseSeed, index: number): ImportedTestCase {
  const idBase = slugify(seed.externalKey);

  return {
    id: `demo-${idBase}`,
    externalKey: seed.externalKey,
    summary: seed.summary,
    title: seed.title,
    preconditions: seed.preconditions,
    labels: seed.labels,
    priority: seed.priority,
    component: seed.component,
    linkedIssueKeys: seed.linkedIssueKeys,
    sourceMode: "mock",
    manualStatus: "manual",
    importedAt: subDays(now, index % 10).toISOString(),
    rawPayload: {
      issueId: `${10000 + index}`,
      xrayTestId: `XR-${200 + index}`
    },
    steps: seed.steps.map((step, stepIndex) => ({
      id: `${idBase}-step-${stepIndex + 1}`,
      index: stepIndex + 1,
      action: step.action,
      expectedResult: step.expectedResult,
      raw: {
        action: step.action,
        expectedResult: step.expectedResult
      }
    }))
  };
}

export const demoImportedTestCases: ImportedTestCase[] = caseSeeds.map(buildImportedCase);
