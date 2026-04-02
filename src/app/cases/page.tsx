import { AppShell } from "@/components/app-shell";
import { UploadWorkspace } from "@/components/upload-workspace";

export default function CasesPage() {
  return (
    <AppShell currentPath="/cases">
      <UploadWorkspace />
    </AppShell>
  );
}
