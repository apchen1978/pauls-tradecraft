// Layla Haddad's scripted conversation for the UAE wallpaper trial. Pure data and logic, not live AI.
// Warm and unhurried. She checks the file quickly, then spends her time on the finished wall: shade between
// rolls, embossing, seams, and who comes when something is wrong. One simulated buyer's manner. Every line is
// [English, 中文]. She never places an order, accepts a price or grants approval, and she does not say which
// fire test the project needs: her consultant decides that.
import {runScript} from './buyer-script.js?v=1'

export const KEYS=['fits','fire','width','moq']

const openings=({moq})=>({
  fits:[['Welcome, and thank you for sending such a complete file. My consultant will go through the report, so let’s talk about the wall.','歡迎，謝謝您資料準備得這麼齊。報告會請顧問看，我們來談牆面。'],
    ['The corridor is forty metres long. If the third roll is a shade darker, every guest will see it. How do you compare the rolls before they leave?','走廊有四十公尺。如果第三卷的顏色深一點，每位客人都看得到。貴公司出貨前，怎麼比對每一卷？']],
  fire:[['Welcome. The pattern is lovely, and we’ll come back to it. I couldn’t find a fire test report in the folder. Is it still on its way, or has this article not been tested?','歡迎。花色很美，我們等一下再看。資料夾裡我沒找到防火測試報告。是還在路上，還是這一款沒有測過？']],
  width:[['Welcome. It’s a beautiful texture. The drawings are set out for 106 cm, though, and yours is 53. In a forty-metre corridor that is about twice the seams. How would you handle them?','歡迎，紋理很漂亮。不過圖面是照 106 公分排的，您的是 53 公分。四十公尺的走廊，接縫大約多一倍。您打算怎麼處理？']],
  moq:[[`Welcome. I’d love to use more than one colour. At ${moq} rolls for each, though, I’d have more wallpaper than hotel. Is that number fixed?`,`歡迎。我很想多用幾個顏色。不過每色 ${moq} 卷，我的壁紙會比飯店還大。這個數字是固定的嗎？`]]
})

const first={
  fits:{
    check:['I’ll ask the factory how they compare each roll, and what they do when one is off. I’ll send you photographs, not just a yes.','我去問工廠怎麼比對每一卷，發現不合又怎麼處理。我會附照片，不只回您一句「有」。'],
    ask:['Will you judge the shade under the corridor lights, or in daylight?','您看顏色，是在走廊的燈光下，還是在自然光下？'],
    promise:['Please don’t worry. Every roll is exactly the same.','您放心，每一卷都一模一樣。']
  },
  fire:{
    check:['I’m not sure which article our last report covers. I’ll check the item number and the date before I send you anything.','我不確定手上的報告測的是哪一款。我先核對型號和日期，再傳給您。'],
    ask:['Which test does your consultant accept?','您的顧問接受哪一種測試？'],
    promise:['All our wallpaper is fire-rated. Any of our reports will do.','我們的壁紙都有防火，拿哪一份報告都可以。']
  },
  width:{
    check:['I’ll ask the factory whether this pattern can be made at 106 cm, and whether the embossing stays the same.','我去問工廠，這個花色能不能做 106 公分，壓紋會不會不一樣。'],
    ask:['Can the drawings still change, or is 106 cm settled?','圖面還能改嗎？還是已經定了 106 公分？'],
    promise:['53 is no problem. Nobody will notice the seams.','53 公分沒問題，沒有人會注意到接縫。']
  },
  moq:{
    check:['I’ll ask the factory for the lowest quantity per colour, and whether the colours can share one base.','我去問工廠每個顏色最少要多少，幾個顏色能不能共用同一種底材。'],
    ask:['How many rolls does each colour really need?','每個顏色實際需要幾卷？'],
    promise:['We can do any quantity you like.','您要多少，我們都能做。']
  }
}

const pressed=({moq})=>({
  fits:['Exactly the same? Then let’s open the first roll and the last roll, side by side. Which one would you like to hold?','一模一樣？那我們把第一卷和最後一卷打開，並排看。您想拿哪一卷？'],
  fire:['If my consultant asks why the report shows a different item number, what shall I tell them?','如果顧問問我，報告上為什麼是另一個型號，我該怎麼回答？'],
  width:['The hotel’s general manager walks that corridor every morning, slowly, with a coffee. I think someone will notice.','飯店總經理每天早上都會走那條走廊，端著咖啡，慢慢走。我想，還是有人會注意到。'],
  moq:[`Any quantity? A moment ago it was ${moq}. Which number may I show my project team?`,`多少都可以？剛才還是 ${moq} 卷。我該拿哪個數字給專案團隊看？`]
})
const ANSWER={
  fits:['Under the corridor lights. They are warm, and they come in at an angle, so they forgive nothing.','在走廊的燈光下。光是暖的，又從側面打過來，什麼都藏不住。'],
  fire:['That is decided project by project, so please don’t guess. I’ll ask for the exact wording and pass it on.','這要看每個案子，請先不要猜。我去要原文，再轉給您。'],
  width:['Settled, I’m afraid. The wall panels are already drawn.','恐怕已經定了，牆面分割都畫好了。'],
  moq:['The main colour takes most of them. The other two are small, and I haven’t confirmed them yet.','主色用得最多。另外兩個顏色量很少，我還沒確認。']
}
const REPLACE=['And there is one question I always ask. If the installer opens the rolls and finds marks, or a different shade, who comes to look, and who replaces them?','還有一題，我每次都會問。師傅開卷以後，發現有刮痕或色差，誰來看？誰負責換？']
const steady={
  date:['You’ll have one page by Thursday: whether each corridor can come from one batch, photographs of the rolls side by side, and who to call. I’ll mark what isn’t confirmed.','週四前給您一頁：每條走廊能不能用同一批、幾卷並排的照片，還有出問題找誰。還沒確認的，我會標出來。'],
  vague:['Our quality is very stable. It rarely happens.','我們品質很穩定，很少發生這種事。'],
  push:['Shall we settle the quantity now, and look at quality later?','我們先把數量定下來，品質晚點再看，好嗎？']
}
const promised={
  correct:['I spoke too soon. I haven’t checked that with the factory. Let me check, then tell you what I can confirm and what I can’t.','我說得太快了，這件事我還沒跟工廠確認。我先去查，再告訴您哪些能確認，哪些還不能。'],
  insist:['Please trust us. We have supplied many hotels.','請相信我們，我們供過很多飯店。'],
  push:['If you confirm today, I’ll reserve the rolls for you.','您今天確認的話，我就先把貨留給您。']
}
const LAST={
  date:['That is just what I need. Please put the batch number on the page. I’ll read it with the installer before any roll is opened.','這正是我需要的。請把批號也寫上去。開卷之前，我會和師傅一起看過。'],
  vague:['“Rarely” is lovely, until it’s my corridor. What happens on the rare day?','「很少」聽起來很好，除非剛好是我的走廊。真的發生那天，怎麼辦？'],
  push:['Later means after it’s on the wall. By then we wouldn’t be discussing quality. We’d be discussing repairs.','晚點，就是貼上牆以後了。到那時候，我們談的就不是品質，是重做。'],
  correct:['Thank you for telling me. It’s much easier to put right in this room than in a corridor. Do take the time to check.','謝謝您告訴我。在這裡改，比在走廊上改容易多了。請慢慢查清楚。'],
  insist:['I’m sure those hotels are happy. Mine will ask me about this wall, though. May we go back to my question?','我相信那些飯店都很滿意。只是我的飯店會問我這面牆。我們回到剛才那一題，好嗎？'],
  pushed:['That’s kind, but please don’t reserve anything for me yet. My question is still on the table.','謝謝您的好意，不過請先不要幫我留貨。我剛才那一題還沒有答案。']
}
const follow={
  promise:['You gave an assurance the factory hasn’t confirmed. Correct that with the buyer first.','你保證了工廠還沒確認的事。先向買方更正。'],
  insist:['Other hotels are not evidence for this batch. Show the evidence for this one.','別家飯店不能證明這一批。改拿這一批的依據給買方看。'],
  vague:['Write down what happens when a roll is wrong: who looks, who replaces it, and how long it takes.','寫下出問題時的做法：誰來看、誰換、要多久。'],
  push:['Settle how rolls are compared and replaced before you discuss quantity.','先談好怎麼比對、怎麼換貨，再談數量。'],
  date:['Send one page by Thursday: batch, side-by-side photographs, and a contact for problems.','週四前寄出一頁：批號、並排照片、出問題的聯絡窗口。'],
  correct:['Ask the factory, then list what is confirmed and what is not.','問過工廠，再把已確認和還沒確認的分開列。']
}

// Pure: the whole conversation so far. re: {key, moq}
export function wallConversation(re,picks=[]){
  const lines=pressed(re)
  const second=(key,pick)=>pick==='promise'?[lines[key]]
    :pick==='ask'?[ANSWER[key],REPLACE]
    :[['Thank you. A careful answer is worth waiting for.','謝謝您。謹慎的回答，值得等。'],REPLACE]
  return runScript({opening:openings(re),first,second,steady,promised,last:(key,pick)=>LAST[pick],follow},re.key,re.key==='fits'?'neutral':'skeptical',picks)
}
