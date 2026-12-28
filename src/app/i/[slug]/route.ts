import { notFound } from "next/navigation";
import { getPublishedInvitation } from "@/data/published-invitations";
import { renderPublishedTemplate } from "@/lib/published-preview";

function textResponse(status: number, message: string): Response {
  return new Response(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

/**
 * Raw invitation document, loaded full-screen inside the `/<slug>` page's
 * iframe. Only approved entries resolve; pending/unknown slugs 404 so no
 * private invitation data is served before admin approval.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
  const { slug } = await params;
  const entry = getPublishedInvitation(slug);
  if (!entry || entry.status !== "approved") notFound();

  const rendered = await renderPublishedTemplate(entry.templateId, entry.data);
  if (!rendered.ok) {
    return textResponse(500, "Published invitation could not be rendered.");
  }

  return new Response(rendered.html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      // The canonical, indexable URL is `/<slug>`; the embedded document
      // should not be indexed separately.
      "X-Robots-Tag": "noindex",
    },
  });
}
