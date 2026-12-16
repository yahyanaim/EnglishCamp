import { accessJson } from './access';

type SpeechCheckEnv = { AZURE_SPEECH_KEY?: string; AZURE_SPEECH_REGION?: string };

/** What the provider's answer means for the owner. Generic: no key, region or response text is shown. */
function meaning(status: number) {
  if (status === 200) return 'Microsoft Speech works: a short test clip was made.';
  if (status === 401) return 'Microsoft refused the speech key. Check AZURE_SPEECH_KEY and that it belongs to the region in AZURE_SPEECH_REGION.';
  if (status === 403) return 'Microsoft refused the request. The free tier quota may be used up for this month, or the resource is disabled.';
  if (status === 404) return 'Microsoft could not find this region. Check AZURE_SPEECH_REGION.';
  if (status === 429) return 'Microsoft is limiting requests right now (free tier: 20 per minute). Try again in a minute.';
  return 'Microsoft Speech did not make the clip. Try again later.';
}

/**
 * Admin › Infrastructure: makes one short test clip ("Hello.") with the same voice and format as lesson audio and reports
 * the provider's status code. It does not use a learner's allowance and stores nothing.
 */
export async function speechCheck(env: SpeechCheckEnv, fetcher: typeof fetch = fetch) {
  const key = env.AZURE_SPEECH_KEY?.trim(), region = env.AZURE_SPEECH_REGION || '';
  if (!key || !/^[a-z0-9-]{2,40}$/.test(region)) return accessJson({ configured: false, ok: false, message: 'The speech key or region is not set on the Worker.' });
  try {
    const response = await fetcher(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'EnglishCamp' },
      body: '<speak version="1.0" xml:lang="en-GB"><voice name="en-GB-SoniaNeural">Hello.</voice></speak>',
      signal: AbortSignal.timeout(20_000),
    });
    const bytes = response.ok ? (await response.arrayBuffer()).byteLength : (await response.body?.cancel(), 0);
    const ok = response.ok && bytes >= 1200;
    return accessJson({ configured: true, ok, providerStatus: response.status, message: response.ok && !ok ? 'Microsoft answered but the clip was empty.' : meaning(response.status) });
  } catch {
    return accessJson({ configured: true, ok: false, message: 'Microsoft Speech could not be reached from the Worker.' });
  }
}
