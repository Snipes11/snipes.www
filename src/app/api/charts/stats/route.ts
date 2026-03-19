import { NextResponse } from 'next/server';
import axios from 'axios';

/**
 * GET /api/charts/stats
 * Proxies to: GET {BACKEND}/api/charts/stats
 * Returns indexing stats (total pairs indexed, chains covered, last update, etc.)
 */

const BACKEND = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:3001';

export async function GET() {
  try {
    const url = `${BACKEND}/api/charts/stats`;
    console.log(`📡 [charts/stats] ${url}`);
    const { data } = await axios.get(url, { timeout: 8000 });
    return NextResponse.json({ success: true, ...data });
  } catch (err: any) {
    console.error(`❌ [charts/stats] ${err.message}`);
    // Return a safe empty response so the client never hard-crashes
    return NextResponse.json(
      {
        success: false,
        error: err.message ?? 'Stats unavailable',
        totalPairs: 0,
        chains: [],
        lastUpdated: null,
      },
      { status: err?.response?.status ?? 502 }
    );
  }
}
