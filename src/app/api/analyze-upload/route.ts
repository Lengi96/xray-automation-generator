import { NextResponse } from "next/server";

import { buildCaseAnalysis } from "@/services/pipeline-service";
import { parseUploadedCases } from "@/services/upload-parser-service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { cases: unknown };
    const cases = parseUploadedCases(body.cases);
    const analyses = cases.map((item) => buildCaseAnalysis(item));

    return NextResponse.json({
      count: analyses.length,
      analyses
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Upload analysis failed."
      },
      { status: 400 }
    );
  }
}
