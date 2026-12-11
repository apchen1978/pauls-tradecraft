"""Generate AI Lab 3-part Executive Audio Briefs (ZH + EN) using Microsoft Edge Neural TTS.
Uses the local edge-tts package at ~/.codex/tools/toeic-edge-tts (24 kHz 48 kbps MP3, no ffmpeg needed).
Usage: python scripts/generate-ailab-audio.py
"""
import asyncio
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(os.environ["USERPROFILE"]) / ".codex" / "tools" / "toeic-edge-tts"))
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "ai-lab" / "audio"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VOICES = {
    "zh": ("zh-TW-HsiaoChenNeural", "-4%"),
    "en": ("en-US-AriaNeural", "-4%"),
}

SCRIPTS = [
    {
        "id": "brief-p1-zh",
        "lang": "zh",
        "text": (
            "歡迎收聽 A.I. Lab 第一部語音導讀：個人實作篇。"
            "很多人對 A.I. 的印象還停留在「問一句、答一段」的聊天視窗，但真正拉開差距的，是把 A.I. 從聊天對象變成一起工作的夥伴。"
            "在第一部裡，我們用真實的貿易情境帶你走過這段轉變。"
            "當一封海外詢價進來，單純聊天只會給你一段看似流暢、卻可能漏掉交期與規格的草稿；"
            "但如果交辦給 A.I. agent，它會先拆步驟：讀信、對照規格表、標出缺少的欄位、起草報價，再自己檢查數字有沒有前後矛盾，最後在對外寄出前停下來，交由人點頭拍板。"
            "你也會看到為什麼不需要一上來就開十個 A.I. agent——先把背景資料整理清楚、把查核順序定好，一個清楚的流程，往往比一堆失控的自動化更有威力。"
            "接下來在頁面裡，你可以親手點開每個小互動，看看人與 A.I. 怎麼分工，以及人應該站在哪一個位置把關。"
        ),
    },
    {
        "id": "brief-p2-zh",
        "lang": "zh",
        "text": (
            "歡迎收聽 A.I. Lab 第二部語音導讀：企業治理篇。"
            "當 A.I. 從個人工具走進公司團隊，卡關的原因通常不是模型不夠聰明，而是負責人不敢放手——大家最擔心的，往往是權限失控與機密外洩。"
            "第二部把企業導入前最關鍵的四道防線，做成可以直接動手試的互動工作台。"
            "第一道是權限台：區分讀取、寫入與對外送出。整理資料可以開放唯讀，但只要碰到財務系統寫入或對外寄信，就必須設下明確的人工簽核點。"
            "第二道是資料台：並不是所有公司文件都能丟進外部模型。公開型錄、內部流程、客戶報價、合約個資到密碼金鑰，必須先分類、再決定哪些能去識別化處理、哪些絕對不能上雲。"
            "第三道是宣稱台：A.I. 起草的行銷文案、影片與帳號貼文，每一句承諾都要對照事實表，再由人簽核，真實性才有人負責。"
            "第四道是驗收與稽核軌跡：每一次交接都留下「已知事實、推論、未知缺口」與可回退紀錄。"
            "把護欄先立好，團隊用起 A.I. 才會既快又安心。"
        ),
    },
    {
        "id": "brief-p3-zh",
        "lang": "zh",
        "text": (
            "歡迎收聽 A.I. Lab 第三部語音導讀：公司導入篇。"
            "一個人自己用 A.I.，公司只看到報表變快、簡報變漂亮，但做法留在個人視窗裡，換人就斷了。"
            "公司級的導入，核心不在買一套昂貴的大系統，而在讓一個人的微光，慢慢連成一群人的星圖，並且在每一次交接底下，留下一層屬於公司的記憶。"
            "在第三部裡，你可以先從第 20 章模擬同一條跨部門交接鏈：看看「各做各的」為什麼總在格式與口頭確認卡住，而「串起來加上人把關」怎麼讓採購、商品資料、設計、業務與客服順暢接力。"
            "接著在第 21 章，用導入沙盤推演你的公司目前在哪一關、最值得先試哪一個小試點；"
            "最後在第 22 與 23 章，認識記憶階梯與六步知識飛輪——從一件又痛又重複的小事開始，跑順了、沉澱下來，再一步步擴大。"
        ),
    },
    {
        "id": "brief-p1-en",
        "lang": "en",
        "text": (
            "Welcome to the AI Lab Part One Audio Brief: Personal Practice. "
            "Most people still treat AI as a chat box—ask a question, get a paragraph. "
            "The real shift happens when AI moves from answering to working alongside you. "
            "In Part One, we walk through a concrete trade enquiry to show the difference. "
            "A quick chat gives you a smooth reply that may miss lead times or specs. "
            "When you delegate to an agent with clear steps, it reads the enquiry, checks product sheets, flags missing fields, drafts the quote, audits the numbers for consistency, and stops before sending so a human makes the final call. "
            "You will also see why you rarely need a swarm of agents on day one. Clear context, a clean checklist, and explicit human review beat flashy automation every time. "
            "Explore the interactive panels below to see where the human stands at every step."
        ),
    },
    {
        "id": "brief-p2-en",
        "lang": "en",
        "text": (
            "Welcome to the AI Lab Part Two Audio Brief: Enterprise Governance. "
            "When AI moves from individual use into a company, adoption rarely stalls because models are not smart enough. "
            "It stalls because leaders need to know permissions will not drift and sensitive data will not leak. "
            "Part Two turns the four essential enterprise guardrails into hands-on desks you can test directly. "
            "First, the Access Desk: separate read-only lookup from system writes and external sends, keeping mandatory human sign-off on high-impact actions. "
            "Second, the Data Desk: classify every document—from public catalogues and internal SOPs to client quotes, contracts, and credentials—so teams know what can be masked and what never leaves the building. "
            "Third, the Claim Desk: every promise in AI-drafted copy, video and account posts is checked against a fact sheet and signed off by a person, so someone answers for the truth. "
            "Fourth, verifiable audit trails: keep verified facts, inferences, and unknowns apart with clean rollback. "
            "With clear guardrails in place, teams can move fast without losing control."
        ),
    },
    {
        "id": "brief-p3-en",
        "lang": "en",
        "text": (
            "Welcome to the AI Lab Part Three Audio Brief: Company Rollout. "
            "When one employee uses AI privately, the company sees faster slides, but the method stays trapped in one chat window and disappears when roles change. "
            "Company-level adoption is not about buying a massive platform overnight. It is about connecting one person's spark into a shared constellation—leaving behind a layer of durable company memory at every hand-off. "
            "In Part Three, simulate a cross-functional chain in Chapter 20 to contrast fragmented hand-offs against a connected workflow with two human gates. "
            "Use the Chapter 21 sandbox to map where your team stands today and pick one high-friction pilot. "
            "Then explore the Memory Ladder and six-step flywheel in Chapters 22 and 23: start with one painful, repetitive task, prove the rhythm, and let company knowledge compound."
        ),
    },
]


async def synth(item):
    voice, rate = VOICES[item["lang"]]
    for attempt in range(5):
        try:
            out = b""
            async for chunk in edge_tts.Communicate(item["text"], voice, rate=rate).stream():
                if chunk["type"] == "audio":
                    out += chunk["data"]
            if len(out) < 5000:
                raise RuntimeError(f"audio too short: {len(out)} bytes")
            path = OUT_DIR / f"{item['id']}.mp3"
            path.write_bytes(out)
            secs = round(len(out) * 8 / 48000, 1)
            print(f"OK {path.name}: {len(out):,} bytes (~{secs}s)", flush=True)
            return
        except Exception as err:
            print(f"retry {item['id']} ({attempt + 1}): {err}", flush=True)
            await asyncio.sleep(2 * (attempt + 1))
    raise RuntimeError(f"failed to generate {item['id']}")


async def main():
    import sys
    only = set(sys.argv[1:])
    for item in SCRIPTS:
        if only and item["id"] not in only:
            continue
        await synth(item)


if __name__ == "__main__":
    asyncio.run(main())
