import {test,expect} from "@playwright/test";
const url="/prototype/price-rise/";
const pick=(page,name)=>page.getByRole("button",{name,exact:true}).click();
const tab=(page,name)=>page.getByRole("tab",{name}).click();
const group=(page,name)=>page.locator("#rows tr").evaluateAll((rows,name)=>{let g="";for(const r of rows){if(r.classList.contains("group"))g=r.querySelector("b").textContent.split(" ")[0];else if(r.classList.contains("row")&&r.querySelector("button").textContent===name)return g}},name);
for(const width of [390,1440])test(`${width}: from the papers to a one-page decision`,async({page},info)=>{
  const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>m.type()==="error"&&errors.push(m.text()));
  await page.setViewportSize({width,height:width===390?844:900});
  const fits=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const shot=n=>page.screenshot({path:info.outputPath(n+".png"),fullPage:["start","sheet","thirty"].includes(n)});
  await page.goto(url);
  await expect(page.locator("#lost")).toHaveText("US$111.5 萬");await expect(page.locator("#up")).toHaveText("7.8%");
  await fits();await shot("start");
  // Distrusting one paper moves the customer at once; trusting it again moves them back.
  await pick(page,"禾川連鎖茶飲");await shot("facts");
  await page.getByRole("button",{name:/原文：年度供應合約/}).nth(1).click();
  await expect(page.locator(".paper mark")).toHaveCount(1);
  const trust=page.locator('[data-signal="clause"]');
  await trust.uncheck();expect(await group(page,"禾川連鎖茶飲")).toBe("換條件");
  await expect(trust).toBeFocused();
  await trust.check();expect(await group(page,"禾川連鎖茶飲")).toBe("立即談");
  // Graham's offer: days alone are refused without a reason, and pass when cash is tight.
  await page.locator("#close").click();await pick(page,"Harbour & Pine Supply");await tab(page,"試算與決定");
  await page.locator('[data-term="days"]').selectOption("0");
  await expect(page.locator(".cover b")).toHaveText("26%");await expect(page.locator(".warn.term")).toBeVisible();
  await page.locator("#decide").click();await expect(page.locator("#said")).toContainText("理由");await expect(page.locator("#reason")).toBeFocused();
  await page.locator('[data-term="risk"]').check();await expect(page.locator(".warn.shield")).toBeVisible();await expect(page.locator("#reason")).toHaveCount(0);
  await page.locator("#suggest").click();await expect(page.locator(".cover b")).toHaveText("100%");await shot("sums");
  await fits();
  await page.locator("#decide").click();await expect(page.locator("#said")).toContainText("已記下");
  // Work through the rest.
  for(const name of ["禾川連鎖茶飲","Norrvik Kaffe","Solenne Foods","小樹手作冰"]){
    await page.locator("#said [data-pick]").click();await expect(page.locator("#panel-title")).toHaveText(name);
    await tab(page,"AI 反方");if(name==="小樹手作冰")await shot("against");
    await tab(page,"談判演練");await page.locator('[data-say="1"]').click();await expect(page.locator(".coach")).toBeVisible();if(name==="Solenne Foods")await shot("talk");
    await tab(page,"試算與決定");await page.locator("#suggest").click();await page.locator("#decide").click();
  }
  // The ten with news are read one by one. The queue offers them in turn and never offers a quiet one.
  const queue=["德國咖啡器材商","新加坡茶飲加盟","日本便利店代工商","阿聯航空餐廠","英國販賣機業者","越南手搖飲代工","美國餐飲批發","荷蘭環保包材商","韓國杯材貿易商","墨西哥果汁連鎖"];
  for(const name of queue){
    await page.locator("#said [data-pick]").click();await expect(page.locator("#panel-title")).toHaveText(name);
    await expect(page.getByRole("tab")).toHaveCount(2);await expect(page.locator(".paper mark")).toHaveCount(1);if(name==="墨西哥果汁連鎖")await shot("note");
    await tab(page,"試算與決定");await page.locator("#suggest").click();
    if(/德國|美國|墨西哥/.test(name))await page.locator("#reason").fill("先問清楚，再決定要不要加一條規則");
    await page.locator("#decide").click();
  }
  await expect(page.locator("#said")).toContainText("剩下 15 家");
  await page.locator("#said #batch-go").click();
  await page.locator("#to-sheet").click();
  await expect(page.locator("#sheet tbody tr")).toHaveCount(17);await expect(page.locator("#back-label")).toContainText("30 家");
  await expect(page.locator("#gaps")).toContainText("策略性過渡吸收成本");await expect(page.locator("#gaps")).toContainText("合約鎖價期間");
  await expect(page.locator("#batch")).toContainText("整批決定 15 家");await expect(page.locator("#sheet")).toContainText("2027-03-17 前確認");
  await fits();await shot("sheet");
  // The printed decision really is one page.
  const pdf=(await page.pdf({path:info.outputPath("sheet.pdf"),preferCSSPageSize:true})).toString("latin1");expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  await page.locator('[data-letter="B"] summary').click();await expect(page.locator('[data-letter="B"] pre')).not.toContainText("price");
  await page.reload();await expect(page.locator("#sheet tbody tr")).toHaveCount(17);
  for(const w of width===390?[320,360,760]:[768,1024,1341]){
    await page.setViewportSize({width:w,height:844});await fits();
    await pick(page,"小樹手作冰");await fits();
    if(w===1341)expect(await page.locator(".board").evaluate(b=>b.scrollWidth<=b.clientWidth)).toBe(true);
    await page.locator("#close").click();
  }
  await page.setViewportSize({width,height:900});
  // A new paper price asks for every decision to be looked at again.
  await page.locator("#rise").fill("15");await expect(page.locator(".status .stale")).toHaveCount(15);
  await page.locator("#batch-go").click();await expect(page.locator("#batch-undo")).toBeVisible();await expect(page.locator(".fold")).toHaveCount(2);
  await page.locator("#batch-undo").click();await expect(page.locator("#back-label")).toContainText("15 家");
  await page.locator('[data-fold="now"]').click();await expect(page.getByRole("button",{name:"沖繩刨冰店"})).toBeVisible();
  await page.locator("#reset").click();await expect(page.locator("#lost")).toHaveText("US$111.5 萬");await expect(page.locator("#sheet tbody tr")).toHaveCount(0);await shot("thirty");
  expect(errors).toEqual([]);
});
test("leaving the rules needs a written reason, and broken saved work is ignored",async({page})=>{
  await page.addInitScript(()=>localStorage.setItem("ptc-price-rise-1",'{"s":{"rise":"x"},"done":{"A":{"terms":{"price":99}}},"rejected":["nope"]}'));
  await page.goto(url);await expect(page.locator("#lost")).toHaveText("US$111.5 萬");await expect(page.locator("#sheet tbody tr")).toHaveCount(0);
  await pick(page,"Norrvik Kaffe");await tab(page,"試算與決定");
  await page.locator('input[name=bucket][value=now]').check();await page.locator("#suggest").click();await page.locator("#decide").click();
  await expect(page.locator("#said")).toContainText("理由");
  await page.locator("#reason").fill("<b>先談</b>");await page.locator("#decide").click();
  await expect(page.locator("#sheet li").last()).toContainText("<b>先談</b>");expect(await group(page,"Norrvik Kaffe")).toBe("立即談");
  await page.keyboard.press("Escape");await expect(page.locator("#panel")).toBeHidden();await expect(page.getByRole("button",{name:"Norrvik Kaffe",exact:true})).toBeFocused();
});
