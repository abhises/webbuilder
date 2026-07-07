import { NextResponse } from "next/server";
import { getProjects, saveProject } from "@/lib/db";

export async function GET() {
  try {
    const projects = getProjects();
    return NextResponse.json({ success: true, projects });
  } catch (error) {
    return NextResponse.json({ error: "Failed to retrieve saved projects." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body.html || !body.businessName) {
      return NextResponse.json({ error: "Missing required fields (businessName, html)." }, { status: 400 });
    }
    const project = saveProject(body);
    return NextResponse.json({ success: true, project });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Failed to save project to database." }, { status: 500 });
  }
}
