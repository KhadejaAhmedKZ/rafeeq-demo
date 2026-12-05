/**
 * Routes of the clinician and admin dashboard.
 *
 *   /sign-in                         email + password, then MFA
 *   /patients                        neurologist: my patients
 *   /patients/:childId               one patient: summary, trends, timeline
 *   /patients/:childId/events/:id    one detected or logged event
 *   /patients/:childId/report        printable report (save as PDF)
 *   /review                          events waiting for classification
 *   /messages(/:childId)             messages with caregivers
 *   /admin/verification              admin: verify neurologists
 *   /admin/knowledge                 admin: vetted documents for the assistant
 *   /admin/audit                     admin: audit log
 */
import { createBrowserRouter, RouterProvider } from "react-router";

import { HomeRedirect, RequireAuth, RequireRole } from "@/components/guards";
import { AppLayout } from "@/components/layout";
import { AuditPage } from "@/features/admin/audit-page";
import { KnowledgePage } from "@/features/admin/knowledge-page";
import { VerificationPage } from "@/features/admin/verification-page";
import { SignInPage } from "@/features/auth/sign-in-page";
import { MessagesPage } from "@/features/messages/messages-page";
import { NotFoundPage } from "@/features/not-found-page";
import { EventPage } from "@/features/patient/event-page";
import { PatientPage } from "@/features/patient/patient-page";
import { ReportPage } from "@/features/patient/report-page";
import { PatientListPage } from "@/features/patients/patient-list-page";
import { ReviewPage } from "@/features/review/review-page";
import { LanguageProvider } from "@/i18n";
import { DemoStoreProvider } from "@/lib/demo-store";
import { SessionProvider } from "@/lib/session";
import "@/lib/charts";

const router = createBrowserRouter([
  { path: "/sign-in", element: <SignInPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <HomeRedirect /> },
          {
            element: <RequireRole role="neurologist" />,
            children: [
              { path: "patients", element: <PatientListPage /> },
              { path: "patients/:childId", element: <PatientPage /> },
              { path: "patients/:childId/events/:eventId", element: <EventPage /> },
              { path: "patients/:childId/report", element: <ReportPage /> },
              { path: "review", element: <ReviewPage /> },
              { path: "messages", element: <MessagesPage /> },
              { path: "messages/:childId", element: <MessagesPage /> },
            ],
          },
          {
            path: "admin",
            element: <RequireRole role="admin" />,
            children: [
              { path: "verification", element: <VerificationPage /> },
              { path: "knowledge", element: <KnowledgePage /> },
              { path: "audit", element: <AuditPage /> },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" }); // web demo: sub-path on GitHub Pages

export function App() {
  return (
    <LanguageProvider>
      <SessionProvider>
        <DemoStoreProvider>
          <RouterProvider router={router} />
        </DemoStoreProvider>
      </SessionProvider>
    </LanguageProvider>
  );
}
