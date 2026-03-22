import sampleCases from "../../../../public/sample-data/xray-upload-sample-30.json";

export async function GET() {
  return new Response(JSON.stringify(sampleCases, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="xray-upload-sample-30.json"'
    }
  });
}
