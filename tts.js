const googleTTS = require('google-tts-api');
const fetch = require('node-fetch');
const fs = require('fs');

// Maximum characters per single Google TTS request (conservative)
const MAX_CHUNK = 200;

function splitTextIntoChunks(text, maxLen = MAX_CHUNK) {
  if (!text) return [];
  // Try to split by sentence endings to keep natural breaks
  const sentences = text
    .replace(/\r\n/g, '\n')
    .split(/(?<=\.|\?|!|\n)\s+/g)
    .map(s => s.trim())
    .filter(Boolean);

  const chunks = [];
  let current = '';

  for (const s of sentences) {
    if ((current + ' ' + s).trim().length <= maxLen) {
      current = (current + ' ' + s).trim();
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        // sentence itself too long: hard split
        let start = 0;
        while (start < s.length) {
          const piece = s.slice(start, start + maxLen);
          chunks.push(piece);
          start += maxLen;
        }
        current = '';
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/**
 * Convert (possibly long) text to speech and save to outPath (mp3).
 * If text is longer than the TTS size limit, it will be chunked and the
 * resulting MP3 parts appended into a single file.
 * @param {string} text
 * @param {string} outPath
 * @param {string} lang
 * @param {number} speed 1 = normal
 */
async function textToSpeech(text, outPath, lang = 'vi', speed = 1) {
  if (!text) throw new Error('No text provided');

  const chunks = splitTextIntoChunks(text, MAX_CHUNK);
  if (chunks.length === 0) throw new Error('No text to convert after splitting');

  // Remove output file if exists
  try { await fs.promises.unlink(outPath); } catch (e) { /* ignore */ }

  for (let i = 0; i < chunks.length; i++) {
    const part = chunks[i];
    const url = googleTTS.getAudioUrl(part, {
      lang,
      slow: false,
      host: 'https://translate.google.com',
      speed
    });

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch audio chunk ${i}: ${res.status} ${res.statusText}`);
    const buffer = await res.buffer();

    // Append each chunk's raw MP3 bytes to the output file.
    // For small concatenated MP3s this generally works and most players play them.
    // If you need perfectly stitched audio with metadata, consider decoding/encoding libraries.
    if (i === 0) {
      await fs.promises.writeFile(outPath, buffer);
    } else {
      await fs.promises.appendFile(outPath, buffer);
    }
  }
}

module.exports = textToSpeech;
