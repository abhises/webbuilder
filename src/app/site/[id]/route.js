import { NextResponse } from "next/server";
import { getProjectById } from "@/lib/db";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const project = getProjectById(id);

    if (!project || !project.html) {
      const notFoundHtml = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <title>Website Not Found</title>
          <style>
            body { background: #0B0F19; color: #F8FAFC; font-family: sans-serif; display: flex; height: 100vh; align-items: center; justify-content: center; margin: 0; text-align: center; }
            .box { padding: 2rem; background: #1E293B; border-radius: 12px; border: 1px solid #334155; }
            h1 { color: #EF4444; margin-bottom: 0.5rem; }
            p { color: #94A3B8; }
            a { display: inline-block; margin-top: 1rem; padding: 0.6rem 1.2rem; background: #6366F1; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="box">
            <h1>404 — Website Not Found</h1>
            <p>The saved website project '${id}' could not be located in the database.</p>
            <a href="/">Return to AI Website Studio</a>
          </div>
        </body>
        </html>
      `;
      return new NextResponse(notFoundHtml, { status: 404, headers: { "Content-Type": "text/html" } });
    }

    // Return the pure generated HTML directly to the browser!
    return new NextResponse(project.html, {
      status: 200,
      headers: {
        "Content-Type": "text/html",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (error) {
    return new NextResponse("Error rendering saved website.", { status: 500 });
  }
}
