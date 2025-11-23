# PlayHT Text-to-Speech Audio Stream API

## Endpoint
`POST https://api.play.ht/api/v2/tts/stream`

## Headers
- `accept: audio/mpeg`
- `content-type: application/json`

## Request Body Parameters

### Required Fields
- `text` (string): The text to be converted to speech. Limited to 20k characters when `voice_engine` is set to `Play3.0-mini`, or 2000 characters otherwise.
- `voice` (string): The unique ID for a PlayHT or Cloned Voice.

### Optional Fields
- `quality` (string): Draft, low, medium, high, or premium
- `output_format` (string): Defaults to mp3. Options: mp3, mulaw, wav, ogg, flac
- `speed` (number): Between 0.1 to 5
- `sample_rate` (number): Between 8000 to 48000
- `seed` (number): ≥ 0
- `temperature` (number): Between 0 to 2
- `voice_engine` (string): Play3.0-mini, PlayDialog, PlayHT2.0-turbo, PlayHT2.0, PlayHT1.0
- `emotion` (string): Various emotion options available for male/female voices
- `voice_guidance` (number): Between 1 and 6
- `style_guidance` (number): Between 1 and 30
- `text_guidance` (number): Between 1 and 2
- `language` (string): Supported languages include English, French, German, etc.

## Response
- 200: Success - Returns audio stream
- 400: Invalid parameters
- 401: Unauthorized
- 403: Access denied
- 415: Unsupported media type
- 429: Rate limit exceeded
- 500: Server error

## Example Request
```json
{
  "voice": "s3://voice-cloning-zero-shot/d9ff78ba-d016-47f6-b0ef-dd630f59414e/female-cs/manifest.json",
  "text": "Hello world!",
  "output_format": "mp3",
  "voice_engine": "PlayDialog"
}
```
