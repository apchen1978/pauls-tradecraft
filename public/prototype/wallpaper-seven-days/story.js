// Paul supplied the Mandarin excerpts in conversation. English is a translation.
// All dialogue from other roles, timings, amounts and outcomes are simulations.
export function story(t){
  return [
    {
      name:t('現場','Site'),time:t('開幕前 7 天','7 days to opening'),
      title:t('飯店開幕倒數七天','Seven days to opening'),
      subtitle:t('施工到第 80 卷，牆上出現一道色差。','Eighty rolls in, a line of mismatched colour appears.'),
      alt:t('代理商和設計師在飯店大廳對照兩種色澤的銀杏壁紙','A distributor and a designer inspect two shades of ginkgo wallpaper in the lobby'),
      voice:t('工程商來電','The installer calls'),
      line:t('「後面還有 420 卷。師傅都在現場，現在要停嗎？」','“There are 420 rolls left. The crew is here. Do we stop?”'),
      lead:t('你是進口壁紙代理商。原廠重做要 30 天，飯店等不起。','You distribute imported wallcoverings. The mill needs 30 days for a rerun. The hotel has seven.'),
      ask:t('第一通電話，你怎麼回？','What do you tell the crew?'),
      choices:[
        [t('先停工，保存包裝與批號','Pause and keep the wrappers'),t('親自到場查原因，先不判責。','Inspect on site before assigning blame.')],
        [t('停工，先等原廠補貨','Stop and wait for a rerun'),t('要求原色，暫不找替代品。','Keep the original shade. No alternative yet.')],
        [t('先貼完這區，再一起檢查','Finish this area, then inspect'),t('假設工班再貼 40 卷。','Assume another 40 rolls go up.')]
      ],
      paul:t('我會先打給工程商請他立即停工，保留所有壁紙的外包裝和批號，然後親自到現場確認，是壁紙本身的色差，還是施工方向、牆面或膠水尚未乾透的問題。','I would call the installer first, stop work immediately and keep all the wrappers and batch numbers. Then I would go on site to check the paper, hanging direction, wall and whether the adhesive had dried.'),
      evidence:t('現場要留什麼？','What should you keep?'),
      source:t('按牆面拍全景與接縫近照，對照包裝批號、施工方向、基層和上膠時間。等乾透後在同一光源下再比色。這時還不能斷定誰有責任。','Photograph each wall and its seams. Match wrappers to walls, hanging direction, substrate and paste time. Compare again under the same light once dry. Responsibility is still open.')
    },
    {
      name:t('調度','Stock'),time:t('現場複核後','After inspection'),
      title:t('把同一批，留給哪裡？','Where should the matching rolls go?'),
      subtitle:t('重做來不及。倉庫找到 140 卷相近花色。','A rerun will miss opening. A nearby warehouse has 140 similar rolls.'),
      alt:t('原色大廳與相近色客房之間有門廊區隔，桌上攤開兩款壁紙和配置圖','An arch separates the original lobby pattern from the substitute in a guest room'),
      voice:t('設計師','The designer'),
      line:t('「客人走進大廳，只會看到一整面牆。我不能讓它中間換色。」','“Guests see the lobby as one continuous wall. I can’t change colour halfway across.”'),
      lead:t('假設乾燥複核後確認色差。公區要 200 卷，已有 60 卷可留。客房要 300 卷。另有 300 卷同色新料可調度。','The simulated dry check confirms a mismatch. Public areas need 200 rolls, with 60 already usable. Rooms need 300. You have 300 unused matching rolls.'),
      ask:t('怎麼分這 300 卷？','Allocate the 300 matching rolls'),
      choices:[
        [t('公區先補齊，客房按樓層分色','Finish public areas first'),t('客房另劃一區用相近色。','Use a separate colour in one guest wing.')],
        [t('先完成所有客房','Finish guest rooms first'),t('同色卷全給客房，公區不能混批。','All matching stock goes to rooms. No mixing in the lobby.')],
        [t('全案等原色','Wait for the exact match'),t('保留原設計，缺口等原廠重做。','Keep the design and wait for the mill.')]
      ],
      paul:t('我會先把沒有色差的壁紙集中用在大廳、走廊等公共區域，客房可以利用不同樓層或房型做區隔，拿相近花色的現貨給設計師和業主現場確認。','I would concentrate matching rolls in the lobby and corridors. Guest rooms can be separated by floor or room type. I would show the alternative on site to the designer and owner.'),
      evidence:t('核對 500 卷的去向','Account for all 500 rolls'),
      source:t('本幕假設多貼的部分來自有色差的批次。拆下與未貼隔離的卷數只算一次。替代品按完整樓層或房型試貼，沒有簽認就不列入可用料。','Extra work is assumed to use affected rolls. Removed and quarantined rolls are counted once. Test an entire zone or room type. Unapproved substitutes cannot count as usable stock.')
    },
    {
      name:t('墊款','Funding'),time:t('搶修會議','Recovery meeting'),
      title:t('誰先把錢墊上？','Who fronts the repair bill?'),
      subtitle:t('工班在等指示。原廠還在查責任。','The crew needs instructions. Liability is still under review.'),
      alt:t('代理商在現場以視訊與原廠品質技術人員核對批次樣本','The distributor reviews batch samples with factory quality staff by video'),
      voice:t('工程商','The installer'),
      line:t('「今晚可以進場。材料、工資和急件運費，誰先付？」','“We can return tonight. Who covers materials, labour and rush freight?”'),
      lead:t('先用同一份模擬搶修估價比較資金安排。選擇墊款，不代表承認責任。','Compare funding options against one sample repair estimate. Advancing funds does not decide who is responsible.'),
      ask:t('今天先核多少預算？','How much would you front today?'),
      choices:[
        [t('先墊全額','Front the full amount'),t('同步請原廠技術人員協助。','Request factory assistance in parallel.')],
        [t('只墊材料款','Cover materials only'),t('其他支出先確認誰承擔。','Agree the rest before spending.')],
        [t('等原廠先付款','Wait for factory funds'),t('先保留現金，重排工班。','Keep cash on hand and reschedule the crew.')]
      ],
      paul:t('責任歸屬先放一邊，第一優先是讓飯店如期開幕。','I would put the question of responsibility aside for now. The first priority is to open the hotel on schedule.'),
      evidence:t('Paul 如何保留追償依據？','How would Paul document the claim?'),
      source:t('Paul 願先墊付，前提是留書面紀錄，同時協調原廠品管、品保或研發遠端或到場協助。合作前就應與原廠談好瑕疵認定及損害賠償標準。','Paul would advance costs with written records and coordinate remote or on-site help from factory quality or R&D staff. He would agree on defect criteria and compensation standards at the start of the relationship.')
    },
    {
      name:t('補償','Recovery'),time:t('代理合作第 8 年','Year 8 of the partnership'),
      title:t('一萬，還是一萬五？','US$10,000 or US$15,000?'),
      subtitle:t('能實際抵掉多少支出，才是談判的關鍵。','How much spending will the offer actually replace?'),
      alt:t('代理商與原廠代表在飯店商談補償條件','The distributor and factory representative discuss compensation'),
      voice:t('原廠代表','The manufacturer'),
      line:t('「我們把行銷支持提高到一萬五，你看這樣可以嗎？」','“We can offer fifteen thousand in marketing support. Would that work?”'),
      lead:t('假設原廠願負擔材料款 US$8,000，尚未入帳。以下三案只談其餘 US$10,000，均待書面確認。','Assume the mill offers US$8,000 for materials, not yet received. Compare three proposals for the remaining US$10,000 only. All need written agreement.'),
      ask:t('你會主談哪一案？','Which offer would you pursue?'),
      choices:[
        [t('現金補償','Cash payment'),t('一次支付，不另綁採購。','A single payment with no further purchase.')],
        [t('貸項通知單','Credit Note'),t('抵扣下期已確認的貨款。','Offset the next confirmed invoice.')],
        [t('行銷補助','Marketing Support'),t('先墊款，再憑單核銷。','Pay first, then submit eligible expenses.')]
      ],
      paul:t('我會選擇 US$10,000 的 Credit Note，因為下個月的訂單已經確定了，可以直接抵扣貨款。Marketing Support 必須是原本年度預算以外額外給我的才算補償。','I would take the US$10,000 Credit Note because next month’s order is confirmed. We can deduct it directly. Marketing Support only counts as compensation if it is additional to the original annual budget.'),
      evidence:t('談判時核對哪幾行？','What should you verify?'),
      source:t('Paul 重視八年合作關係，會先用代理合約與完整紀錄協商，不堅持現金。對照原年度預算與新提案。確認貸項適用發票、可抵金額和到期日。補助只計新增且可核銷、原來就打算支出的部分，不當現金收回。','Paul would use the agency agreement and full records to negotiate, valuing the eight-year relationship over insisting on cash. Compare budgets. Verify eligible invoices, credit limits and expiry. Count only incremental reimbursement against planned expenses. Keep it separate from cash received.')
    },
    {
      name:t('代理權','Targets'),time:t('年度協商','Annual negotiations'),
      title:t('守住下一年的代理權','Protect next year’s distribution rights'),
      subtitle:t('離年度採購目標差十五萬，哪些能算在這次事件上？','A US$150,000 shortfall. How much belongs to this incident?'),
      alt:t('飯店落成構想，完整的銀杏圖案延伸到大廳高牆','An imagined opening night with a continuous ginkgo mural in the atrium'),
      voice:t('年度會議 · 開幕情境示意','Annual meeting · opening visualisation'),
      line:t('「總部希望維持百萬目標，你有哪些訂單可以逐筆說明？」','“Head office wants the million intact. Which orders can you substantiate?”'),
      lead:t('已採購 US$700,000，年底前另估 US$150,000。以下以採購金額衡量影響，不能直接拿零售損失抵目標。','Purchases total US$700,000, with another US$150,000 forecast by year-end. Reconcile purchase values, not retail sales losses.'),
      ask:t('你要怎麼保住獎金與獨家代理權？','How would you negotiate the bonus and exclusivity?'),
      choices:[
        [t('先爭取調降年度目標','Request a lower target'),t('只調整有依據的品質缺口。','Reduce only the substantiated shortfall.')],
        [t('目標不變，加事件免責條款','Keep the target with a carve-out'),t('考核時排除已核實的事件影響。','Allow verified disruption in the performance test.')],
        [t('Carve-out ＋ 順延 60–90 天','Carve-out + 60–90 more days'),t('維持名義目標，另談追回訂單的期限。','Keep the headline target and negotiate a recovery window.')]
      ],
      paul:t('優先爭取調降年度採購目標，保留年度獎金及獨家代理權，必要時也可以協調延長達標期限。','I’d ask the mill to lower our annual purchase target and keep our bonus and exclusive rights intact. If we need more time, I’d ask for an extension.'),
      evidence:t('怎麼證明是品質事件造成的？','How do you establish attribution?'),
      source:t('依 Paul 的做法，逐筆整理取消、減量、延後的訂單，附往來信件、客訴紀錄和歷年同期銷售。排除市場變動和重複訂單後，換算對應採購額。Carve-out 在此示範為考核加回，實際條文與期限須由雙方確認。','Paul would match cancelled, reduced and delayed orders to emails, complaints and prior-year sales for the same period. Remove market effects and duplicates, then translate to purchase values. The carve-out here is a proposed performance allowance. Both parties must agree the wording and dates.')
    }
  ]
}

export function reminders(t){
  return [
    t('簽約前｜與原廠約定瑕疵認定、賠償範圍及技術支援時限。','Before signing · Agree defect criteria, claim scope and technical response time.'),
    t('施工前｜分區試貼、乾燥後簽樣，約定誰可下令停工。','Before installation · Test by zone, approve when dry and name who can stop work.'),
    t('墊款前｜書面確認費用上限，分開保存發票與責任紀錄。','Before funding · Record the spending limit and retain invoices separately from liability findings.'),
    t('談補償｜核對貸項到期日、可抵發票與新增行銷預算。','Recovery · Verify credit expiry, eligible invoices and incremental marketing budget.'),
    t('年度協商｜寫明排除範圍、訂單追回後如何扣回、期限、獎金及獨家權利。','Annual review · Specify carve-out, reversal on recovery, deadline, bonus and exclusive rights.')
  ]
}
