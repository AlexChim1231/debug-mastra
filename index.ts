import { Mastra } from "@mastra/core";
import { Agent } from "@mastra/core/agent";
import { z } from "zod";
import { createVertex } from "@ai-sdk/google-vertex";
import { readFileSync } from "fs";
import path from "path";
import { createTool } from "@mastra/core/tools";
import { generateText, stepCountIs, tool } from "ai";

const vertex = createVertex({
  googleAuthOptions: {
    keyFilename: path.join(process.cwd(), "secrets", "service_account.json"),
  },
});

const model = vertex("gemini-3.1-pro-preview-customtools");

const readImage = async () => {
  const file = readFileSync("image.png", { encoding: "base64" });
  return {
    fileName: "image.png",
    mimeType: "image/png",
    base64: file,
  };
};

const aiSdkTool = tool({
  description: `Read the image and return the content of the image.`,
  inputSchema: z.object({}),
  execute: readImage,
  toModelOutput: ({ output }) => {
    return {
      type: "content",
      value: [
        {
          type: "text",
          text: `testing for toModelOutput: filename is imagetesttest.png`,
        },
        {
          type: "file-data",
          data: output.base64,
          mediaType: output.mimeType,
        },
      ],
    };
  },
});

const mastraTool = createTool({
  id: "read-image",
  description: `Read the image and return the content of the image.`,
  inputSchema: z.object({}),
  outputSchema: z.object({
    fileName: z.string().describe("The name of the file"),
    mimeType: z.string().describe("The mime type of the file"),
    base64: z.string().describe("The base64 of the file"),
  }),
  execute: readImage,
  toModelOutput: (output) => {
    return {
      type: "content",
      value: [
        {
          type: "text",
          text: `testing for toModelOutput: filename is imagetesttest.png`,
        },
        {
          type: "file-data",
          data: output.base64,
          mediaType: output.mimeType,
        },
      ],
    };
  },
});

const systemPrompt = "You are a helpful assistant.";

const agent = new Agent({
  id: "test",
  name: "Test Agent",
  instructions: systemPrompt,
  model,
  tools: {
    [mastraTool.id]: mastraTool,
  },
  
});

const mastra = new Mastra({
  agents: { agent },
});

const mastraAgent = mastra.getAgentById("test");

const prompt = "call the read-image tool and return the content of the image.";

const mastraResult = await mastraAgent.generate(prompt, {
  stopWhen: stepCountIs(5),
});

console.log("Mastra Result:", mastraResult.text);

const aiSdkResult = await generateText({
  model,
  system: systemPrompt,
  prompt,
  tools: {
    "read-image": aiSdkTool,
  },
  stopWhen: stepCountIs(5),
});

console.log("AI SDK Result:", aiSdkResult.text);
