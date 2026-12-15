import { drawings, illustration } from "@/lib/plates";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => drawings.map(name => ({ name }));

export async function GET(_: Request, { params }: RouteContext<"/art/[name]">) {
  const { name } = await params;
  const drawing = drawings.find(item => item === name);
  if (!drawing) return new Response(null, { status: 404 });
  return new Response(illustration(drawing), {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=3600" },
  });
}
