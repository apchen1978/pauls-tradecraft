"""Record the caller lines in public/prototype/how-far-calls/model.js with Edge neural voices.
Needs edge-tts and ffmpeg. Only the public script text is sent. Usage: python scripts/generate-how-far-audio.py"""
import asyncio, json, os, subprocess, sys
from pathlib import Path
sys.path[:0] = [str(Path.home() / ".codex/tools/toeic-edge-tts")]
import edge_tts
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/prototype/how-far-calls/audio"
JS = """import {CLIENTS} from './public/prototype/how-far-calls/model.js';
console.log(JSON.stringify(CLIENTS.flatMap(c=>[[c.id+'-ask',c.ask[0],c.voice],...c.options.map(o=>[c.id+'-'+o[0],o[5],c.voice])])));"""

async def main():
    OUT.mkdir(exist_ok=True)
    lines = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", JS], cwd=ROOT))
    gate = asyncio.Semaphore(2)
    async def one(name, text, voice):
        async with gate:
            if (OUT / f"{name}.mp3").exists():  # delete a file to record it again
                return
            for attempt in range(5):
                data = bytearray()
                try:
                    async for chunk in edge_tts.Communicate(text.replace("’", "'"), voice, rate="-6%").stream():
                        if chunk["type"] == "audio":
                            data.extend(chunk["data"])
                    break
                except Exception as error:
                    print("retry", name, type(error).__name__, flush=True)
                    if attempt == 4:
                        raise
                    await asyncio.sleep(2 + 2 * attempt)
            subprocess.run([os.environ.get("FFMPEG", "ffmpeg"), "-y", "-loglevel", "error", "-i", "pipe:0", "-af",
                "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,loudnorm=I=-17:TP=-2:LRA=11",
                "-ar", "24000", "-ac", "1", "-b:a", "48k", str(OUT / f"{name}.mp3")], input=bytes(data), check=True)
            print(name, (OUT / f"{name}.mp3").stat().st_size, flush=True)
    await asyncio.gather(*(one(*line) for line in lines))
asyncio.run(main())
