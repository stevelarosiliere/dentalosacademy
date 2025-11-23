# PlayHT Voice Cloning APIs

## List Cloned Voices
### Endpoint
`GET https://api.play.ht/api/v2/cloned-voices`

Lists all cloned voices associated with your account.

### Headers
- Authentication required
- Accept: application/json

### Response
Returns a list of cloned voices with their details and capabilities.

## Create Instant Voice Clone
### Endpoint
`POST https://api.play.ht/api/v2/cloned-voices/instant`

Creates a new voice clone instantly from provided audio samples.

### Headers
- Authentication required
- Content-Type: multipart/form-data

### Request Body
- Audio samples (files)
- Voice configuration parameters
- Cloning settings

### Response
Returns the created voice clone details including:
- Voice ID
- Status
- Configuration settings
- Usage limitations

## Important Notes
1. Voice cloning requires proper audio samples that meet quality requirements
2. The instant cloning API has rate limits and usage quotas
3. Voice clones may take some time to be fully processed and ready for use
4. Make sure to handle the authentication and error cases appropriately

## Integration Guidelines
1. Always validate audio files before sending to the API
2. Implement proper error handling for API responses
3. Cache voice IDs for frequently used voices
4. Monitor rate limits and implement appropriate backoff strategies
