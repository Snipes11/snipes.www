import { NextResponse } from "next/server";

/**
 * DEPRECATED — this static path is no longer used.
 * Use GET /api/affiliates/[affiliateUuid]/earnings?year=&month= instead.
 */
export async function GET() {
  return NextResponse.json(
    { error: "Use GET /api/affiliates/{affiliateUuid}/earnings?year=&month= instead" },
    { status: 410 }
  );
}

export async function POST() {
  return NextResponse.json(
    { error: "Use GET /api/affiliates/{affiliateUuid}/earnings?year=&month= instead" },
    { status: 410 }
  );
}
