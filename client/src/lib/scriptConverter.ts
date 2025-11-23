import Anthropic from '@anthropic-ai/sdk';

// the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
const anthropic = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY // Frontend env variable
});

export async function convertScriptToPodcastFormat(inputScript: string): Promise<string> {
  try {
    const response = await anthropic.messages.create({
      model: "claude-3-7-sonnet-20250219",
      max_tokens: 8000,
      system: `You are a podcast script formatter. Your task is to take any input text and convert it into a natural conversation between two hosts.
Rules:
- Always use "Host 1:" and "Host 2:" to denote speakers
- Maintain a natural conversational flow
- Keep the original content and meaning intact
- Distribute speaking parts evenly between hosts
- Each host's part should be concise and engaging
- End with a natural conclusion`,
      messages: [
        {
          role: "user",
          content: `Please convert this text into a podcast script format: \n\n${inputScript}`
        }
      ],
    });

    return response.content[0].text;
  } catch (error) {
    console.error('Error converting script:', error);
    throw new Error('Failed to convert script to podcast format');
  }
}