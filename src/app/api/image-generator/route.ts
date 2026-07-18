import { openai } from "@ai-sdk/openai";
import { generateImage } from "ai";

export async function POST(req: Request) {
  debugger;
  try {
    const { prompt } = await req.json();
    console.log("Prompt:", prompt);
    const { image } = await generateImage({
      model: openai.imageModel("dall-e-3"),
      prompt,
      size: "1024x1024",
      providerOptions: {
        openai: {
          style: "vivid",
          quality: "hd",
        },
      },
    });
    return Response.json(image.base64);
  } catch (err) {
    console.error("Error generating image:", err);
    return Response.json("Failed to generate image", { status: 500 });
  }
}
