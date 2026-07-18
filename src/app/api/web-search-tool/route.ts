import {
  UIMessage,
  streamText,
  convertToModelMessages,
  stepCountIs,
  ToolSet
} from "ai";
import { openai } from "@ai-sdk/openai";

const tools = {
  web_search_preview: openai.tools.webSearchPreview({}),
} as unknown as ToolSet;

export type ChatMessage = UIMessage;

export async function POST(req: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await req.json();
    const result = streamText({
      model: openai.responses("gpt-5-nano"),
      messages: await convertToModelMessages(messages),
      tools,
      stopWhen: stepCountIs(2),
    });
    return result.toUIMessageStreamResponse({
      sendSources: true
    });
  } catch (error) {
    console.error("Error streaming chat completion:", error);
    return Response.json(
      { error: "Failed to stream chat completion" },
      { status: 500 },
    );
  }
}
