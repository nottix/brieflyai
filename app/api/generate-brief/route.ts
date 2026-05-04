import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { createClient } from "../../lib/supabase/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface ContentBrief {
  keyword: string;
  seoTitle: string;
  h1Suggestion: string;
  searchIntent: string;
  targetAudience: string;
  recommendedWordCount: string;
  outline: { level: "h2" | "h3"; text: string }[];
  primaryKeywords: string[];
  secondaryKeywords: string[];
  questionsToAnswer: string[];
  competitorAngles: string[];
}

const BRIEF_SYSTEM_PROMPT = `You are an expert SEO content strategist. Generate structured content briefs in JSON format.
Always respond with valid JSON only — no markdown, no explanation, just the JSON object.`;

function buildBriefPrompt(keyword: string, language: string, tone: string): string {
  return `Generate a complete SEO content brief for the keyword: "${keyword}"
Language: ${language}
Tone: ${tone}

Return a JSON object with exactly these fields:
{
  "keyword": "${keyword}",
  "seoTitle": "SEO-optimized title (50-60 chars)",
  "h1Suggestion": "H1 headline variant",
  "searchIntent": "informational | commercial | transactional | navigational",
  "targetAudience": "1-2 sentence description of the target reader",
  "recommendedWordCount": "e.g. 1500-2000 words",
  "outline": [
    { "level": "h2", "text": "Section title" },
    { "level": "h3", "text": "Subsection title" }
  ],
  "primaryKeywords": ["keyword1", "keyword2", "keyword3"],
  "secondaryKeywords": ["related1", "related2", "related3", "related4", "related5"],
  "questionsToAnswer": ["Question 1?", "Question 2?", "Question 3?", "Question 4?", "Question 5?"],
  "competitorAngles": ["Angle 1", "Angle 2", "Angle 3"]
}

Provide at least 5 outline items (mix of h2 and h3), 5 questions, 3 competitor angles.`;
}

const FREE_BRIEF_LIMIT = 3;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { keyword, language = "English", tone = "professional" } = body;

    if (!keyword || typeof keyword !== "string" || keyword.trim().length === 0) {
      return Response.json({ error: "keyword is required" }, { status: 400 });
    }

    if (keyword.trim().length > 200) {
      return Response.json({ error: "keyword too long" }, { status: 400 });
    }

    // Check subscription status
    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("status")
      .eq("user_id", user.id)
      .single();

    const isPro = subscription?.status === "active";

    if (!isPro) {
      // Count briefs generated this month
      const { data: countData, error: countError } = await supabase.rpc(
        "count_briefs_this_month",
        { p_user_id: user.id }
      );

      if (countError) {
        console.error("count_briefs_this_month error:", countError);
      }

      const briefsThisMonth = countData ?? 0;

      if (briefsThisMonth >= FREE_BRIEF_LIMIT) {
        return Response.json(
          {
            error: "Monthly limit reached",
            limitReached: true,
            briefsUsed: briefsThisMonth,
            briefsLimit: FREE_BRIEF_LIMIT,
          },
          { status: 403 }
        );
      }
    }

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1500,
      system: BRIEF_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildBriefPrompt(keyword.trim(), language, tone),
        },
      ],
    });

    const rawText = message.content[0].type === "text" ? message.content[0].text : "";

    let brief: ContentBrief;
    try {
      brief = JSON.parse(rawText);
    } catch {
      return Response.json(
        { error: "Failed to parse AI response. Please try again." },
        { status: 500 }
      );
    }

    // Save brief to database
    await supabase.from("briefs").insert({
      user_id: user.id,
      keyword: keyword.trim(),
      language,
      tone,
      content: brief,
    });

    return Response.json({ brief });
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      return Response.json(
        { error: `AI service error: ${error.message}` },
        { status: error.status ?? 500 }
      );
    }
    console.error("generate-brief error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
