import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import z from "zod";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    const result = await generateObject({
      model: openai("gpt-4.1-mini"),
      output: "enum",
      enum: ["positive", "negative", "neutral"],
      prompt: `Classify the sentiment in this text: ${text}`,
    });
    return result.toJsonResponse();
  } catch (error) {
    console.error("Error generating statement:", error);
    return Response.json("Failed to generate statement", { status: 500 });
  }
}
