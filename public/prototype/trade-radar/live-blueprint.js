// Pure deterministic Live Discovery Blueprint generator & UI renderer for TradeRadar.
// Keeps the public demo 100% offline/keyless while showing exactly how connecting an LLM API key
// + live web search / trade directory scales discovery from 9 sample leads to real overseas companies.

const esc = value => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')

export const PROVIDERS = Object.freeze([
  {
    id: 'gemini',
    name: 'Gemini API + Google Search',
    envVar: 'GEMINI_API_KEY',
    modelHint: 'gemini-2.5-pro / gemini-2.5-flash',
    searchTool: 'google_search (Search Grounding)',
    noteZh: '直接啟用內建 Google Search Grounding，邊搜尋真實企業官網與展商頁、邊按下方 JSON 格式整理來源網址與待查項。',
    noteEn: 'Enable built-in Google Search Grounding to fetch live company websites and trade directories while outputting structured source URLs.',
  },
  {
    id: 'openai',
    name: 'OpenAI API + Web Search',
    envVar: 'OPENAI_API_KEY',
    modelHint: 'gpt-5 / gpt-4.1 (Responses API)',
    searchTool: 'web_search_preview + Structured Outputs',
    noteZh: '透過 Responses API 掛載 Web Search 與 Structured Outputs，強制每家候選公司附上至少兩個獨立來源網址才進短名單。',
    noteEn: 'Use the Responses API with Web Search and Structured Outputs to require two independent source URLs per shortlisted company.',
  },
  {
    id: 'claude',
    name: 'Claude API + Search / MCP',
    envVar: 'ANTHROPIC_API_KEY',
    modelHint: 'claude-sonnet-4 / claude-opus-4',
    searchTool: 'web_search tool or Trade Directory MCP',
    noteZh: '搭配內建 Web Search 工具或公司內部展商／海關名錄 MCP，將初篩名單交由同一套證據分級與人工審核門檻過濾。',
    noteEn: 'Pair Claude with built-in web search or an internal directory/customs MCP server, then apply the same evidence gates before outreach.',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek API + Search / MCP',
    envVar: 'DEEPSEEK_API_KEY',
    modelHint: 'deepseek-chat / deepseek-reasoner (OpenAI-compatible)',
    searchTool: 'Web Search API (Tavily/Brave) or Trade Directory MCP',
    noteZh: '相容 OpenAI SDK 格式且批量篩選成本低；外掛即時網路搜尋（Tavily／Brave）或展商名錄 MCP 後，適合大批量初篩，再交由人工核實採購權。',
    noteEn: 'OpenAI-compatible SDK with low batch-screening cost; pair with live web search (Tavily/Brave) or a directory MCP server for high-volume screening before human review.',
  },
])

const LENS_LABELS = {
  balanced: ['Balanced fit & evidence', '均衡考量（適配＋證據）'],
  evidence: ['Evidence-first (2+ sources required)', '證據優先（須雙來源佐證）'],
  channel: ['Channel-first (target buyer type)', '通路優先（鎖定目標買方類型）'],
}

export function buildLiveSearchBrief({
  query = {},
  lens = 'balanced',
  shownProduct = '',
  shownCountry = '',
  buyerTypeLabel = '',
  providerId = 'gemini',
  zh = true,
} = {}) {
  const provider = PROVIDERS.find(p => p.id === providerId) ?? PROVIDERS[0]
  const product = String(shownProduct || query.product || '').trim() || (zh ? '未指定產品' : 'Unspecified product')
  const country = String(shownCountry || query.country || '').trim() || (zh ? '不限國家' : 'Any target market')
  const buyerType = String(buyerTypeLabel || query.type || '').trim() || (zh ? '不限客戶類型' : 'Any buyer type')
  const lensText = (LENS_LABELS[lens] ?? LENS_LABELS.balanced)[zh ? 1 : 0]
  const limit = Math.max(10, Math.min(100, Number(query.limit) || 30))
  const mustInclude = String(query.extra || '').trim()
  const exclude = String(query.exclude || '').trim()

  const promptText = zh
    ? [
        `你是國際 B2B 商機研究助理（TradeRadar 私有擴充模式）。請使用【${provider.searchTool}】進行即時網路檢索，不要憑記憶編造公司名稱、網域或聯絡信箱。`,
        '',
        '【目標條件】',
        `- 產品品類：${product}`,
        `- 目標市場：${country}`,
        `- 優先買方類型：${buyerType}${query.strict ? '（嚴格限定此類型）' : ''}`,
        `- 排序視角：${lensText}`,
        ...(mustInclude ? [`- 必須包含關鍵字：${mustInclude}`] : []),
        ...(exclude ? [`- 排除關鍵字：${exclude}`] : []),
        `- 建議目標筆數：${limit} 家以上真實候選企業`,
        '',
        '【證據與查核規則（不可省略）】',
        '1. 每家公司必須標明來源網址（官網產品頁、展商名錄或公開企業資訊）；達兩筆獨立來源才標記為 FACT（雙來源），單一來源標記為待補證。',
        '2. 明確區分：已觀察事實（FACT）、通路推論（INFERENCE）、未知待核（UNKNOWN）。',
        '3. 採購權限、實際訂量與更換供應商意願一律標註「UNKNOWN（待人工確認）」，禁止宣稱對方有採購意願，也禁止自動寄信。',
        '4. 為每家公司產出 1 句「首次接洽前最該核實的關鍵提問」。',
        '',
        '【輸出格式】回傳 JSON 陣列，每筆包含：company, country, website, channelType, productEvidence[], sourceUrls[], confidenceTier (A|B|C), openUnknowns[], firstQuestion。',
      ].join('\n')
    : [
        `You are an international B2B sourcing researcher running in TradeRadar Live Discovery mode. Use [${provider.searchTool}] to search live public sources. Never fabricate company names, domains, or contact emails from memory.`,
        '',
        '[Target Criteria]',
        `- Product category: ${product}`,
        `- Target market: ${country}`,
        `- Preferred buyer type: ${buyerType}${query.strict ? ' (strict match only)' : ''}`,
        `- Priority lens: ${lensText}`,
        ...(mustInclude ? [`- Must include terms: ${mustInclude}`] : []),
        ...(exclude ? [`- Exclude terms: ${exclude}`] : []),
        `- Target discovery batch: ${limit}+ verifiable companies`,
        '',
        '[Evidence & Verification Guardrails]',
        '1. Attach live source URLs (company catalogue page, exhibitor listing, or trade directory) for every candidate; only mark two independent sources as verified FACT.',
        '2. Explicitly separate observed FACT, channel INFERENCE, and open UNKNOWN items.',
        '3. Mark buying authority, order volume, and switching intent as UNKNOWN pending human check. Never send unsolicited outreach automatically.',
        '4. Include one concise qualifying question per company to confirm before shipping samples.',
        '',
        '[Output Format] Return a JSON array with: company, country, website, channelType, productEvidence[], sourceUrls[], confidenceTier (A|B|C), openUnknowns[], firstQuestion.',
      ].join('\n')

  const jsonSpec = {
    schemaVersion: 'trade-radar.live-brief.v1',
    mode: 'byok-private-deployment',
    securityNote: 'Inject API keys only via local or backend environment variables; never store secret keys in a public static browser page.',
    provider: {
      id: provider.id,
      name: provider.name,
      envVar: provider.envVar,
      modelHint: provider.modelHint,
      searchTool: provider.searchTool,
    },
    criteria: {
      product,
      country,
      buyerType,
      strictBuyerType: Boolean(query.strict),
      priorityLens: lens,
      mustInclude: mustInclude || null,
      exclude: exclude || null,
      targetBatchSize: limit,
    },
    guardrails: {
      requireLiveSearchGrounding: true,
      minIndependentSourcesForTierA: 2,
      defaultBuyingIntent: 'unknown',
      autoOutreachAllowed: false,
    },
    prompt: promptText,
  }

  return { provider, promptText, jsonSpec }
}

export function renderLiveExpandCard(host, { shownProduct, shownCountry, count, zh }) {
  if (!host) return
  const title = zh
    ? '想針對你的產品與市場，找出更多真實公司？'
    : 'Want to discover more real companies for your product & market?'
  const body = zh
    ? `公開示範版離線顯示 ${count} 家範例公司，讓你免金鑰就能體驗篩選、排序與證據把關。在私有部署或本機工作流接上你的大模型 API Key（搭配即時網路搜尋／展商名錄），就能針對「${shownProduct} × ${shownCountry}」或任意品類持續擴充 30–100+ 家真實候選名單。`
    : `This public demo runs offline on ${count} curated sample companies so you can test qualification logic without a key. Connect your own LLM API key with live web search or trade directories in a private deployment to expand "${shownProduct} · ${shownCountry}" (or any product) to 30–100+ verifiable candidates.`
  const cta = zh ? '查看 API 擴充接法與匯出查詢任務' : 'View API blueprint & export search brief'
  const pill = zh ? '可擴充架構 · BYOK' : 'EXTENSIBLE · BYOK'

  host.hidden = false
  host.innerHTML = `<div class="live-expand-head">
      <span class="live-pill">${pill}</span>
      <h3>${esc(title)}</h3>
    </div>
    <p>${esc(body)}</p>
    <div class="live-expand-actions">
      <button type="button" class="live-expand-btn" data-open-api-blueprint="1">${esc(cta)} →</button>
      <small>${zh ? '本展示頁維持零外部連線、不收你的金鑰' : 'Public demo stays offline and never collects your API key'}</small>
    </div>`
}

export function renderApiDialog(dialog, { query, lens, shownProduct, shownCountry, buyerTypeLabel, providerId = 'gemini', viewTab = 'prompt', zh = true }) {
  if (!dialog) return
  const brief = buildLiveSearchBrief({ query, lens, shownProduct, shownCountry, buyerTypeLabel, providerId, zh })
  const jsonText = JSON.stringify(brief.jsonSpec, null, 2)
  const previewText = viewTab === 'json' ? jsonText : brief.promptText

  dialog.innerHTML = `<div class="api-head">
      <div>
        <span class="live-pill">${zh ? 'LIVE DISCOVERY · API 擴充' : 'LIVE DISCOVERY · BYOK'}</span>
        <h2 id="apiDialogTitle">${zh ? '接上大模型 API Key，把雷達擴充到真實市場' : 'Connect an LLM API key to scale discovery to live markets'}</h2>
      </div>
      <button id="apiClose" type="button" aria-label="${zh ? '關閉' : 'Close'}">✕</button>
    </div>

    <p class="api-lead">${zh
      ? '單靠大模型記憶容易編造名單；真正可落地的是「大模型 API Key ＋ 即時網路搜尋（Search Grounding）或展商／海關名錄」，再把結果送回 TradeRadar 的雙來源佐證與採購權把關流程。'
      : 'An LLM alone can hallucinate companies. Real-world discovery pairs your LLM API key with live web search grounding or trade directories, then routes results through TradeRadar’s two-source verification and buyer-authority gates.'}</p>

    <div class="api-compare">
      <div class="api-col api-col-demo">
        <b>${zh ? '公開示範模式（目前畫面）' : 'Public Demo Mode (Current)'}</b>
        <ul>
          <li>${zh ? '每市場 9 家離線合成樣本，免金鑰即可操作' : '9 offline synthetic leads per market — zero setup'}</li>
          <li>${zh ? '驗證篩選、供貨試算、優先順序與查核把關' : 'Test filters, supply terms, lenses, and readiness gates'}</li>
          <li>${zh ? '零外部連線、不記錄或上傳任何商業資料' : 'Zero external calls; all edits stay in your browser'}</li>
        </ul>
      </div>
      <div class="api-col api-col-live">
        <b>${zh ? '私有部署模式（接上 API Key ＋ 即時搜尋）' : 'Private Deployment (LLM API Key + Live Search)'}</b>
        <ul>
          <li>${zh ? '自由輸入任意產品與國家，持續撈取 30–100+ 家真實企業' : 'Search any product & country for 30–100+ live candidates'}</li>
          <li>${zh ? '強制附原始官網／名錄網址，自動區分 FACT / INFERENCE / UNKNOWN' : 'Enforce source URLs and FACT / INFERENCE / UNKNOWN separation'}</li>
          <li>${zh ? '金鑰透過環境變數注入後端或本機 CLI，絕不暴露在公開前端' : 'Inject keys via backend or local env vars — never in public HTML'}</li>
        </ul>
      </div>
    </div>

    <div class="api-builder">
      <div class="api-builder-top">
        <b>${zh ? '已自動帶入你目前的雷達條件' : 'Synced to your current TradeRadar filters'}</b>
        <span class="api-chip">${esc(shownProduct)} · ${esc(shownCountry)} · ${esc(buyerTypeLabel || (zh ? '不限類型' : 'Any type'))}</span>
      </div>

      <div class="api-providers" role="tablist" aria-label="${zh ? '選擇大模型與搜尋架構' : 'Select LLM provider stack'}">
        ${PROVIDERS.map(p => `<button type="button" role="tab" data-api-provider="${p.id}" aria-selected="${p.id === brief.provider.id}">${esc(p.name)}</button>`).join('')}
      </div>

      <p class="api-provider-note"><code>${esc(brief.provider.envVar)}</code> · ${esc(brief.provider.modelHint)} — ${esc(zh ? brief.provider.noteZh : brief.provider.noteEn)}</p>

      <div class="api-preview-tabs">
        <button type="button" data-api-tab="prompt" aria-pressed="${viewTab === 'prompt'}">${zh ? '即時搜尋 Prompt' : 'Discovery Prompt'}</button>
        <button type="button" data-api-tab="json" aria-pressed="${viewTab === 'json'}">${zh ? 'API 任務規格 JSON' : 'Brief JSON Schema'}</button>
      </div>

      <pre class="api-code" id="apiPreviewCode">${esc(previewText)}</pre>

      <div class="api-actions">
        <button type="button" class="primary" id="apiCopyPrompt">${zh ? '複製查詢 Prompt' : 'Copy discovery prompt'}</button>
        <button type="button" id="apiDownloadJson">${zh ? '下載任務規格 JSON' : 'Download brief JSON'}</button>
        <span class="api-status" id="apiCopyStatus" role="status" aria-live="polite"></span>
      </div>
    </div>

    <p class="api-security">${zh
      ? '安全邊界：為保護你的付費金鑰，本公開展示頁不提供也不儲存 API Key 輸入欄。需要實跑真實市場名單時，請複製上方任務規格到本地工作流或私有後端執行，且最終採購權與報價仍由人核定。'
      : 'Security boundary: This public static page intentionally does not collect or store API keys. Run the exported brief in your local CLI or private backend proxy, and keep final buyer verification human-approved.'}</p>`
}
