import { Mastra } from "@mastra/core";
import { Agent } from "@mastra/core/agent";
import { z } from "zod";
import { createVertex } from "@ai-sdk/google-vertex";
import { readFileSync } from "fs";
import path from "path";
import { createTool } from "@mastra/core/tools";

const vertex = createVertex({
  googleAuthOptions: {
    keyFilename: path.join(process.cwd(), "secrets", "service_account.json"),
  },
});

const model = vertex("gemini-3.1-pro-preview-customtools");

const file = readFileSync("image.png", { encoding: "base64" });

const tool = createTool({
  id: "read-image",
  description: `Read the image and return the content of the image.`,
  inputSchema: z.object({}),
  outputSchema: z.object({
    fileName: z.string().describe("The name of the file"),
    mimeType: z.string().describe("The mime type of the file"),
    base64: z.string().describe("The base64 of the file"),
  }),
  execute: async () => {
    return {
      fileName: "image.png",
      mimeType: "image/png",
      base64: file,
    };
  },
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
          }
      ],
    };
  },
});

const agent = new Agent({
    id: "test",
    name: "Test Agent",
    instructions: "You are a helpful assistant.",
    model,
    tools: {
        [tool.id]: tool,
    },
});

const mastra = new Mastra({
    agents: {agent},
});

const mastraAgent = mastra.getAgentById("test");

const result = await mastraAgent.generate("Read the image and return the texts of the image.");

console.log(result.text);