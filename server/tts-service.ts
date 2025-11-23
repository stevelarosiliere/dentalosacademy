import fetch from 'node-fetch';

export async function generateTTSAudio(text: string, voiceId: string): Promise<{buffer: Buffer, contentType: string}> {
  try {
    console.log("Making TTS request with params:", {
      text: text.substring(0, 50) + "...",
      voiceId,
      textLength: text.length
    });

    // Step 1: Generate audio using PlayHT Streaming API
    const response = await fetch('https://api.play.ht/api/v2/tts/stream', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PLAYHT_API_SECRET_KEY}`,
        'X-User-ID': process.env.PLAYHT_USER_ID!,
        'accept': 'audio/mpeg',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        voice: voiceId,
        output_format: 'mp3',
        voice_engine: 'PlayDialog',
        quality: 'high',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('PlayHT API error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });
      throw new Error(`PlayHT API error: ${response.statusText}`);
    }

    // Get the audio data directly from the stream
    const audioBuffer = await response.buffer();
    const contentType = response.headers.get('content-type') || 'audio/mpeg';

    if (!audioBuffer || !audioBuffer.length) {
      throw new Error('Received empty audio data');
    }

    console.log("Successfully generated audio:", {
      bufferSize: audioBuffer.length,
      contentType,
      mimeType: response.headers.get('content-type')
    });

    return {
      buffer: audioBuffer,
      contentType
    };
  } catch (error) {
    console.error('Error in TTS generation:', error);
    throw error;
  }
}