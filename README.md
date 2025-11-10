# Node.js Text-to-Speech (TTS) sample

This small project shows how to convert text to speech and save an MP3 using `google-tts-api`.

Files:
- `tts.js` - TTS wrapper that downloads MP3 from Google Translate TTS URL and saves it.
- `index.js` - CLI wrapper. Usage: `node index.js <text> [out.mp3]`.

Setup (PowerShell on Windows):

```powershell
cd "c:\Users\hunglt\Documents\hunglt\all-is-well\Text to speech"
npm install google-tts-api node-fetch@2 --save
```

Run example:

```powershell
node index.js text.md output.mp3
```

This creates `output.mp3` in the current folder. You can open it by double-clicking or using `start output.mp3` in PowerShell.

Notes:
- This uses an unofficial method (no API key). For production or heavy usage consider cloud providers (Google Cloud TTS, Microsoft Azure TTS) which require API keys and provide higher quality voices.
- If you want the script to automatically open the MP3 on Windows, uncomment the `exec('start ...')` lines in `index.js`.
