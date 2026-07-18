import { openai as OriginalOpenAI } from "@ai-sdk/openai";
import {
  defaultSettingsMiddleware,
  customProvider,
  wrapLanguageModel,
} from "ai";

export const openai = customProvider({
  languageModels: {
    fast: OriginalOpenAI("gpt-5-nano"),
    smart: OriginalOpenAI("gpt-5-mini"),
    reasoning: wrapLanguageModel({
      model: OriginalOpenAI("gpt-5-nano"),
      middleware: defaultSettingsMiddleware({
        settings: {
          providerOptions: {
            openai: {
              reasoningEffort: "high",
              
            },
          },
        },
      }),
    }),
  },
  fallbackProvider: OriginalOpenAI,
});
