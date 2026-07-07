import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

// System instruction for generating a clean, modern, responsive website
const SYSTEM_INSTRUCTION = `You are an expert frontend web architect and designer.
Your task is to generate a complete, visually stunning, modern, responsive single-page HTML website based on the user's business details and chosen aesthetic color theme.

CRITICAL OUTPUT INSTRUCTIONS:
1. Output ONLY valid, raw, un-fenced HTML/CSS/JS code.
2. Do NOT wrap code in markdown backticks or code fences (such as \`\`\`html or \`\`\`).
3. Do NOT include any introductory text, concluding remarks, or explanations.
4. Your output must start directly with <!DOCTYPE html> and end with </html>.
5. All styling must be included inside <style> tags within <head>. Use modern CSS (Flexbox, Grid, CSS Variables, smooth gradients, dark/light aesthetics, and responsive media queries).
6. STRICTLY adhere to the user's chosen Color Palette & Aesthetic Theme for all primary buttons, headers, accents, gradients, and background sections.
7. All interactivity must be included inside <script> tags before closing </body>. Write clean ES6+ JavaScript.
8. Ensure exceptional visual aesthetics, modern typography (importing Google Fonts like Inter or Outfit), and dynamic hover effects.
9. Make the website self-contained, high-converting, and engaging.`;

export async function POST(request) {
  try {
    const body = await request.json();
    const { fullName, businessName, location, service, experience, whyChooseUs, colorPalette } = body;

    // Read API key securely from server-side environment variables (.env / .env.local)
    const apiKey =
      process.env.GEMINI_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key is not configured in .env file." }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });

    // Synthesize prompt from simple business details and chosen color theme
    const prompt = `Create a complete, modern, responsive single-page website for this business:
- Business Name: ${businessName || "My Business"}
- Owner/Contact Name: ${fullName || "Owner"}
- Location: ${location || "Global"}
- Core Service/Industry: ${service || "Professional Services"}
- Years of Experience: ${experience || "Experienced Team"}
- Why Choose Us (Key Benefits): ${whyChooseUs || "High quality service and customer satisfaction."}
- Color Palette & Aesthetic Theme: **MUST USE ${colorPalette || "Modern Curated Palette"}** as the primary and secondary color scheme! Ensure all buttons, headers, accents, gradients, and backgrounds follow this color palette!

Please ensure the website includes:
1. A captivating Hero Section styled in the chosen color palette with the business name, tagline, location, and a strong Call to Action (e.g. Request a Quote / Book Now).
2. An 'About Us' section highlighting their ${experience || "years"} of industry expertise and leadership by ${fullName || "our team"}.
3. A detailed 'Services' section showcasing ${service} with interactive cards.
4. A dedicated 'Why Choose Us' feature grid highlighting: ${whyChooseUs || "excellence in service"}.
5. An interactive element (such as a pricing calculator, FAQ accordion, or simulated booking modal).
6. Customer testimonials/reviews section with realistic praise for ${businessName || "the company"}.
7. A contact/inquiry form footer with location details for ${location || "our headquarters"}.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    const rawText = typeof response.text === "function" ? response.text() : response.text;

    if (!rawText || !rawText.trim()) {
      throw new Error("Received empty response from Gemini API.");
    }

    // Clean up any accidental markdown fences
    let cleaned = rawText.trim();
    cleaned = cleaned.replace(/^```[a-z]*\s*/i, "");
    cleaned = cleaned.replace(/\s*```$/, "");
    const fenceMatch = cleaned.match(/```(?:html)?\s*([\s\S]*?)\s*```/i);
    if (fenceMatch && fenceMatch[1]) {
      cleaned = fenceMatch[1].trim();
    }

    const doctypeIndex = cleaned.indexOf("<!DOCTYPE");
    const htmlIndex = cleaned.indexOf("<html");
    const startIndex =
      doctypeIndex !== -1 && (doctypeIndex < htmlIndex || htmlIndex === -1)
        ? doctypeIndex
        : htmlIndex !== -1
        ? htmlIndex
        : 0;

    const endIndex = cleaned.lastIndexOf("</html>");
    if (endIndex !== -1 && startIndex !== -1 && endIndex > startIndex) {
      cleaned = cleaned.substring(startIndex, endIndex + 7);
    }

    return NextResponse.json({ html: cleaned.trim() });
  } catch (error) {
    console.error("API Generation Error:", error);
    return NextResponse.json(
      { error: error.message || "An unexpected error occurred while generating the website." },
      { status: 500 }
    );
  }
}
