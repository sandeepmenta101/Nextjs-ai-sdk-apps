import { UIMessage, streamText, convertToModelMessages } from "ai";
import { openai } from './models';

export async function POST(req: Request){
    try{
        const { messages }: {messages: UIMessage[]} = await req.json();
        const result = streamText({
            model: openai.languageModel("reasoning"),
            messages: await convertToModelMessages(messages)
        })
        return result.toUIMessageStreamResponse();
    }catch(error){
        console.error("Error streaming chat completion:", error);
        return Response.json({ error: "Failed to stream chat completion" }, { status: 500 });
    }
   
}

