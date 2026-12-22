import { prisma } from "@/lib/prisma";

export async function GET() {
  const permits = await prisma.permit.findMany({
    orderBy: { createdAt: "desc" },
  });
  return Response.json(permits);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const applicant = String(body?.applicant ?? "").trim();
  const location = String(body?.location ?? "").trim();

  if (!applicant || !location) {
    return Response.json(
      { error: "Applicant and location are required" },
      { status: 400 }
    );
  }

  const permit = await prisma.permit.create({
    data: { applicant, location },
  });
  return Response.json(permit, { status: 201 });
}