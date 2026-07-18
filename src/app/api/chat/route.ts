import { UIMessage, streamText, convertToModelMessages } from "ai";
import { openai } from "@ai-sdk/openai"

import { type MyUIMessage } from "../message-metadata/types";

export async function POST(req: Request){
    try{
        const { messages }: {messages: MyUIMessage[]} = await req.json();
        const result = streamText({
            model: openai('gpt-4.1-nano'),
            messages: await convertToModelMessages(messages)
        })
        return result.toUIMessageStreamResponse();
    }catch(error){
        console.error("Error streaming chat completion:", error);
        return Response.json({ error: "Failed to stream chat completion" }, { status: 500 });
    }
   
}

