import { NextResponse } from "next/server";

import { getExportArtifact } from "@/services/pipeline-service";

export async function GET(
  _: Request,
  context: { params: Promise<{ caseId: string; artifact: string }> }
) {
  try {
    const { caseId, artifact } = await context.params;
    const exportArtifact = await getExportArtifact(caseId, artifact);

    if (!exportArtifact) {
      return NextResponse.json({ error: "Artifact not found." }, { status: 404 });
    }

    return new NextResponse(exportArtifact.content, {
      headers: {
        "Content-Type": `${exportArtifact.contentType}; charset=utf-8`,
        "Content-Disposition": `attachment; filename="${exportArtifact.filename}"`
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Export failed." },
      { status: 500 }
    );
  }
}
