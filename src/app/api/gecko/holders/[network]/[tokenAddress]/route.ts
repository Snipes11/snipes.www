import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: { network: string; tokenAddress: string } }
) {
  const { network, tokenAddress } = params;
  try {
    const res = await fetch(
      `https://api.geckoterminal.com/api/v2/networks/${network}/tokens/${tokenAddress}/top_pools?page=1`,
      {
        headers: {
          Accept: "application/json;version=20230302",
          "User-Agent": "TickerBooster/1.0",
        },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) {
      return NextResponse.json({ error: `GeckoTerminal error: ${res.status}` }, { status: res.status });
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to fetch holders" }, { status: 500 });
  }
}
