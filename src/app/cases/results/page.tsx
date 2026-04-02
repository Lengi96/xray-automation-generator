import { AppShell } from "@/components/app-shell";
import { UploadResultsWorkspace } from "@/components/upload-results-workspace";

export default function UploadResultsPage() {
  return (
    <AppShell currentPath="/cases">
      <UploadResultsWorkspace />
    </AppShell>
  );
}
