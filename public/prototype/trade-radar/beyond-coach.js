// These prompts are deterministic and never transmit the rationale.
export function objection(id,reason,t){
 const text=reason.trim()
 if(!text)return ''
 if(/保證|已核准|一定|guarantee|approved|definitely/i.test(text))return t('你用了確定語氣。誰在哪份文件核准了這個版本？','You made a firm claim. Who signed off this version and where?')
 if(/轉售|別的市場|其他市場|resell|resale|another market/i.test(text))return t('有哪一筆轉售需求可以核對？商標能跨市場使用嗎？折價多少就該停止？','Which resale enquiry can you verify? Do branding rights travel, and what markdown ends the plan?')
 if(/預估|明年|預測|forecast|next year/i.test(text))return t('如果明年完全沒有補單，這次的承擔上限是多少？','What is the loss limit if there is no repeat order next year?')
 const questions={
 ae:['走廊已經貼了一半才發現色差，誰支付停工與重貼？','Who pays for downtime and rehanging if a shade break appears halfway through?'],
 de:['客戶烘乾後多縮一個百分點，原裁長還在允收區間嗎？','Would one more percentage point of shrinkage put the hem outside tolerance?'],
 us:['如果維修點還要收第二次到府費，誰支付？','Who pays for the second visit if the repair fails?'],
 sg:['如果試裝時還沒有客戶最厚的保護套，誰有權先印？','Who can release printing without testing the thickest sleeve?'],
 jp:['補貨若只要一個色號，剩下兩色的資金要占用到哪一天？','If only one shade reorders, how long will the other two tie up cash?'],
 uk:['如果活動日不能動，最後一天能從哪個環節拿回來？','If the event date is fixed, where can you recover the last day?'],
 au:['如果品牌改版，代存方需要在何時支付多少錢？','If branding changes, how much must the stock holder pay, and when?'],
 'tools-us':['買方在鎖價失效後才簽，誰有權重開報價？','Who can reopen the quote if the buyer signs after expiry?']
 }
 return t(...questions[id])
}
export function prompt(v,a,question,t){
 return [t('模擬一場國際業務主管會議，以下全為示範條件。','Simulate an export management review. All inputs are illustrative.'),v.rule,a.name,a.gain,a.cost,a.stop,question,
 t('請從採購、財務和品管三方各提一項反證，再提出一條不同的交易結構。分開列待詢價、驗證文件、責任人與撤回條件。不猜報價或買意，不聯絡企業。','Give one counterexample each from procurement, finance and quality. Propose a different deal structure. Separate quotes needed, evidence, owners and withdrawal conditions. Do not assume pricing or intent. No outreach.')].join('\n')
}