import { requireUser } from "@/lib/auth";
import { errorResponse } from "@/lib/api";
import { fetchMarketNews } from "@/lib/news";

// GET /api/news — market headlines for the signed-in user's dashboard.
export async function GET() {
  try {
    await requireUser();
    const items = await fetchMarketNews();
    return Response.json({ items });
  } catch (err) {
    return errorResponse(err);
  }
}
