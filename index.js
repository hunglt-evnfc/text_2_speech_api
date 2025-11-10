const tts = require('./tts');
const path = require('path');
const fs = require('fs');

const args = process.argv.slice(2);
if (args.length === 0) {
  console.log('Usage: node index.js <text|input.md> [out.mp3]');
  console.log('Example: node index.js "Xin chào thế giới" output.mp3');
  console.log('Example: node index.js text.md output.mp3');
  process.exit(0);
}

let out = 'output.mp3';
let inputArgs = args.slice();
// If last arg ends with .mp3 treat it as output filename
if (args.length >= 2 && args[args.length - 1].toLowerCase().endsWith('.mp3')) {
  out = args[args.length - 1];
  inputArgs = args.slice(0, -1);
}

let text = inputArgs.join(' ');

// If the single inputArg is a path to an existing file, read it (supports .md/.txt)
if (inputArgs.length === 1) {
  const candidate = inputArgs[0];
  const candidatePath = path.resolve(process.cwd(), candidate);
  if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
    try {
      text = fs.readFileSync(candidatePath, 'utf8');
    } catch (e) {
      console.error('Failed reading input file:', e.message || e);
      process.exit(1);
    }
  }
}

const outPath = path.resolve(process.cwd(), out);

(async () => {
  try {
    console.log(`Converting text to speech -> ${outPath}`);
    await tts(text, outPath, 'vi', 1);
    console.log('Saved:', outPath);
    // On Windows you can optionally open the file with the default player
    // Uncomment the next lines if you want the script to open the file automatically
    // const { exec } = require('child_process');
    // exec(`start "" "${outPath}"`);
  } catch (err) {
    console.error('Error:', err.message || err);
    process.exit(1);
  }
})();
