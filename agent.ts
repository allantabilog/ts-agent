import { generateText, tool } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

try {
  const result = await generateText({
    model: openai("gpt-4o"),
    tools: {
      weather: tool({
        description: "Get the weather for a location",
        inputSchema: z.object({
          location: z.string(),
        }),
        execute: async ({ location }) =>
          `72°F and sunny in ${location}`,
      }),
    },
    prompt: "What's the weather in Sydney?",
  });

  console.log(result.text);
} catch (error) {
  const apiError = error as {
    statusCode?: number;
    data?: { error?: { code?: string; message?: string } };
    message?: string;
  };

  const debug = process.env.DEBUG === "true";
  if (debug) console.error("[DEBUG] Raw error:", error);

  const code = apiError?.data?.error?.code;
  const statusCode = apiError?.statusCode;

  if (code === "insufficient_quota") {
    console.error(
      "OpenAI quota exceeded. Update billing or use a different API key, then retry.",
    );
    process.exit(1);
  }

  if (statusCode === 429) {
    console.error(
      "OpenAI rate limit hit (429). Wait a moment and retry, or lower request frequency.",
    );
    process.exit(1);
  }

  console.error(apiError?.message ?? "Unexpected error while generating text.");
  process.exit(1);
}
