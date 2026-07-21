import { GoogleGenerativeAI } from "@google/generative-ai";
import { readFileSync } from "fs";
import { join } from "path";
import { db } from "../db";
import { organization } from "../db/schema";
import { eq } from "drizzle-orm";

export async function generateChatbotReply(
  orgId: string,
  chatHistory: { direction: "inbound" | "outbound"; content: string }[],
  newMessage: string
): Promise<string | null> {
  let apiKey = process.env.GEMINI_API_KEY || "";
  let modelName = "gemini-1.5-flash";
  let provider = "gemini";
  let aiBaseUrl = "";

  try {
    const org = await db.select().from(organization).where(eq(organization.id, orgId)).limit(1);
    if (org.length > 0 && org[0].metadata) {
      const metadata = JSON.parse(org[0].metadata);
      if (metadata.aiApiKey) apiKey = metadata.aiApiKey;
      if (metadata.aiModel) modelName = metadata.aiModel;
      if (metadata.aiProvider) provider = metadata.aiProvider;
      if (metadata.aiBaseUrl) aiBaseUrl = metadata.aiBaseUrl;
    }
  } catch (err) {
    console.error("Failed to fetch org metadata for AI config", err);
  }

  if (!apiKey) {
    console.warn("API_KEY is not set. Cannot generate AI reply.");
    return null;
  }

  // Currently supporting Gemini
  if (provider === "gemini") {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const promptPath = join(__dirname, "prompts", "bundle_new.md");
      const systemInstruction = readFileSync(promptPath, "utf-8");

      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: systemInstruction,
      });

      // Limit history to the last 20 messages to keep context window manageable
      const recentHistory = chatHistory.slice(-20);

      const historyParams = recentHistory.map((msg) => ({
        role: msg.direction === "inbound" ? "user" : "model",
        parts: [{ text: msg.content }],
      }));

      const chat = model.startChat({
        history: historyParams,
      });

      const result = await chat.sendMessage(newMessage);
      return result.response.text();
    } catch (error) {
      console.error("Error generating AI reply:", error);
      return null;
    }
  } else if (provider === "openai_compatible") {
    try {
      const promptPath = join(__dirname, "prompts", "bundle_new.md");
      const systemInstruction = readFileSync(promptPath, "utf-8");

      const recentHistory = chatHistory.slice(-20);

      const messages = [
        { role: "system", content: systemInstruction },
        ...recentHistory.map((msg) => ({
          role: msg.direction === "inbound" ? "user" : "assistant",
          content: msg.content,
        })),
        { role: "user", content: newMessage }
      ];

      const url = `${aiBaseUrl.replace(/\/$/, "")}/chat/completions`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: modelName,
          messages,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI compatible endpoint returned ${response.status}: ${await response.text()}`);
      }

      const result = await response.json();
      return result?.choices?.[0]?.message?.content || null;
    } catch (error) {
      console.error("Error generating AI reply via OpenAI compatible provider:", error);
      return null;
    }
  } else {
    console.warn(`Provider ${provider} is not yet implemented.`);
    return null;
  }
}
