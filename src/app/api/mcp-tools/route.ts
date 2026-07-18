import {
  UIMessage,
  streamText,
  convertToModelMessages,
  tool,
  InferUITools,
  UIDataTypes,
  stepCountIs,
} from "ai";
import { createMCPClient } from "@ai-sdk/mcp";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const tools = {
  getWeather: tool({
    description: "Get the weather for a location",
    inputSchema: z.object({
      city: z.string().describe("The city to get the weather for"),
    }),
    execute: async ({ city }) => {
      const now = new Date().toISOString().slice(0, 16).replace("T", " ");
      if (city === "Hyderabad") {
        return {
          location: { name: "Hyderabad", country: "India", localtime: now },
          current: { temp_c: 28, condition: { text: "Cloudy", icon: "", code: 1003 } },
        };
      } else if (city === "Bangalore") {
        return {
          location: { name: "Bangalore", country: "India", localtime: now },
          current: { temp_c: 26, condition: { text: "Rainy", icon: "", code: 1063 } },
        };
      } else {
        return {
          location: { name: city, country: "Unknown", localtime: now },
          current: { temp_c: 20, condition: { text: "Unknown", icon: "", code: 1000 } },
        };
      }
    },
  }),
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(req: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await req.json();

    const httpTransport = new StreamableHTTPClientTransport(
      new URL("https://app.mockmcp.com/servers/SXMK8IiqySR9/mcp"),
      {
        requestInit: {
          headers: {
            Authorization:
              "Bearer mcp_m2m_95iFui4ywVmaDRbm7-kGFxyu9JpTC5iDKFDxEZnvD4U_141d34579434a513",
          },
        },
      },
    );

    const mcpClient = await createMCPClient({ transport: httpTransport });

    const mcpTools = await mcpClient.tools();

    const result = streamText({
      model: openai("gpt-4.1-nano"),
      messages: await convertToModelMessages(messages),
      tools: { ...mcpTools, ...tools},
      stopWhen: stepCountIs(2),
      onFinish: async () => {
        await mcpClient.close();
      },
      onError: async (error) => {
        console.error("Error streaming chat completion:", error);
        await mcpClient.close();
      },
    });
    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Error streaming chat completion:", error);
    return Response.json(
      { error: "Failed to stream chat completion" },
      { status: 500 },
    );
  }
}
