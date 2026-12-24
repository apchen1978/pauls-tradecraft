"""The 8-page backpack deck behind the Commercial Pack: native, editable PowerPoint in Chinese and English.

    python scripts/build-backpack-deck.py            # writes the two .pptx files
    python scripts/build-backpack-deck.py --render   # also PDF and slide pictures (Windows with PowerPoint)

Pictures in content/backpack-deck/ are painted (Codex) around one sample bag; cutout.webp comes from the TradeRadar photo.
Terms and specifications repeat public/commercial-pack/pack-data.js. Needs python-pptx and Pillow.
"""
import sys,io,json,subprocess,tempfile
from pathlib import Path
from PIL import Image
from pptx import Presentation
from pptx.util import Inches as I, Pt
from pptx.dml.color import RGBColor as C
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.oxml.ns import qn
from lxml import etree
ROOT=Path(__file__).resolve().parent.parent; IMG=ROOT/'content'/'backpack-deck'; BAG=IMG/'cutout.webp'; OUT=ROOT/'public'/'commercial-pack'/'backpack'
PAPER,INK,MUTED,GOLD,GOLDINK,LINE,NAVY,LIGHT,LSOFT=[C.from_string(x) for x in ('F5F1E8','171C1A','4E5C57','C9A255','80601F','DDD4C2','0B1220','F6F1E7','C9CDD3')]
T={
'zh':dict(name='商務訂製筆電背包',foot='示範提案，規格為示範設定',brand='示範品牌 · Atelier Meridian',
 s1='一只背包，\n陪客人走完一整天', s2='客人會先伸手，\n才會看規格。', s2b='所以這份提案，先讓你看包，再談條件。',
 s3='東西都放在順手的地方', c=[('品牌標','可換成你的織標或壓印'),('左側袋','放得下保溫瓶'),('布面','防潑水 900D 耐磨織布'),('右側袋','放得下折傘')],
 s4='筆電懸空放，\n不碰到包底', s4b='懸浮防震夾層，\n放得下 16 吋筆電',
 s5='到了機場，\n直接套上行李箱', s5b='背面有拉桿帶，\n不必再背著走',
 s6='標，換成你的', p=[('原款皮標','目前的示範款'),('織標','低調，適合細線條圖案'),('壓印','只留凹痕，最安靜')], s6b='圖案僅為示意',
 s7='100 件起，21 天出廠', d=[('第 0 天','色樣確認、定金到位'),('第 21 天','出廠')], k=[('起訂量','100 件，現成版型'),('貿易條件','EXW 或 FOB 深圳')], s7b='參考條件，正式報價另行確認',
 s8='報價前，還有 3 項要確認', r=[('測試報告','REACH 材質報告與 10 公斤背帶負重測試，由供應商提供'),('報價與付款','先談目標數量與交付條件，再報單價和付款起算日'),('誰來決定','由誰核准新供應商，下一季什麼時候選品')],
 q='先問一題', s8b='你們現在賣得最好的背包，是什麼顏色和尺寸？'),
'en':dict(name='Structured Corporate Laptop Backpack',foot='Sample proposal, demo specifications',brand='Sample Brand · Atelier Meridian',
 s1='One bag for the\nwhole working day', s2='Hands first.\nSpecifications second.', s2b='So this proposal shows you the bag before the terms.',
 s3='Everything sits within reach', c=[('Brand patch','Yours, woven or debossed'),('Left pocket','Holds a flask'),('Fabric','Water-repellent, 900D'),('Right pocket','Holds a folding umbrella')],
 s4='The laptop hangs\nclear of the floor', s4b='Suspended padded sleeve,\nfits a 16-inch laptop',
 s5='At the airport,\nit rides on your case', s5b='A luggage strap on the back,\nso nobody has to carry it',
 s6='Put your mark on it', p=[('Leather patch','The sample shown here'),('Woven label','Quiet, good for fine lines'),('Debossed','Pressed in, no colour')], s6b='Designs shown are examples',
 s7='From 100 units, 21 days ex-factory', d=[('Day 0','Swatch approved, deposit in'),('Day 21','Ex-factory')], k=[('Minimum order','100 units, existing pattern'),('Trade terms','EXW or FOB Shenzhen')], s7b='Indicative terms. A firm quote follows separately.',
 s8='3 items to confirm before a quote', r=[('Test reports','REACH material report and 10 kg strap-load test, from the supplier'),('Quote and payment','Agree target volume and delivery terms before price and payment dates'),('Who decides','Who approves new suppliers, and when the next range is chosen')],
 q='One question first', s8b='Which backpack colour and size sells best for you today?')}
NOTES={'en':['Open on the picture. Say the product name once, then move on.','One line. Pause. Then go to the bag itself.','Point at the parts in this order: patch, left pocket, fabric, right pocket.','The sleeve is stitched above the floor of the bag. Show it on the real sample.','Only for buyers whose customers travel. Skip it otherwise.','Ask what their logo looks like. Fine lines suit a woven label; a simple shape suits debossing.','These are indicative demo terms. Day 0 starts when the swatch is approved and the deposit arrives.','Do not quote until the three items are settled. End on the question and wait for the answer.'],
'zh':['先讓畫面說話，品名講一次就往下。','只念這一句，停一下，再翻到背包本身。','照這個順序指：品牌標、左側袋、布面、右側袋。','夾層車縫的位置高於包底，用實際樣品指給對方看。','客人常出差才講這頁，不然跳過。','問對方的標長什麼樣子：細線條適合織標，簡單圖形適合壓印。','這些是示範條件。色樣確認、定金到位那天，才算第 0 天。','三項沒談清楚之前不報價。停在最後那個問題，等對方回答。']}
def scene(name,shade=.86,ground=(9,14,26),to=.62):
    """3:2 picture at full height on the right; the left strip continues its edge and darkens so the headline is calm."""
    W,Hh=1920,1080; im=Image.open(IMG/name).convert('RGB'); w=round(Hh*im.width/im.height); im=im.resize((w,Hh),Image.LANCZOS)
    c=Image.new('RGB',(W,Hh)); edge=im.crop((0,0,W-w,Hh)).transpose(Image.FLIP_LEFT_RIGHT); c.paste(edge,(0,0)); c.paste(im,(W-w,0))
    m=Image.new('L',(W,1)); m.putdata([int(255*shade*max(0,1-(x/(W*to))**2.2)) for x in range(W)]); c=Image.composite(Image.new('RGB',(W,Hh),ground),c,m.resize((W,Hh)))
    b=io.BytesIO(); c.save(b,'JPEG',quality=90,optimize=True); b.seek(0); return b
def wide(name,top,shade=.55,to=.5,ground=(9,14,26)):
    """A straight 16:9 crop, for a picture that has its own room for the headline."""
    im=Image.open(IMG/name).convert('RGB'); h=round(im.width*9/16); im=im.crop((0,top,im.width,top+h)).resize((1920,1080),Image.LANCZOS)
    m=Image.new('L',(1920,1)); m.putdata([int(255*shade*max(0,1-(x/(1920*to))**2)) for x in range(1920)]); im=Image.composite(Image.new('RGB',im.size,ground),im,m.resize(im.size))
    b=io.BytesIO(); im.save(b,'JPEG',quality=90,optimize=True); b.seek(0); return b
def build(lang):
    t=T[lang]; zh=lang=='zh'; P=Presentation(); P.slide_width,P.slide_height=I(13.333),I(7.5); P.core_properties.title=t['name']; P.core_properties.author="Paul's Tradecraft"
    n=[0]
    def slide(bg):
        s=P.slides.add_slide(P.slide_layouts[6]); s.background.fill.solid(); s.background.fill.fore_color.rgb=bg; s.notes_slide.notes_text_frame.text=NOTES[lang][n[0]]; n[0]+=1; return s
    def text(s,x,y,w,h,body,size,color,serif=False,bold=False,align=None,sp=1.25,anchor=None,lining=False):
        b=s.shapes.add_textbox(I(x),I(y),I(w),I(h)); f=b.text_frame; f.word_wrap=True; f.margin_left=f.margin_right=f.margin_top=f.margin_bottom=0
        if anchor: f.vertical_anchor=anchor
        for i,l in enumerate(body.split('\n')):
            p=f.paragraphs[0] if i==0 else f.add_paragraph(); p.line_spacing=sp
            if align: p.alignment=align
            r=p.add_run(); r.text=l; r.font.size=Pt(size); r.font.bold=bold; r.font.color.rgb=color; r.font.name=('Noto Serif TC' if zh or lining else 'Georgia') if serif else 'Segoe UI'
            pr=r._r.get_or_add_rPr(); pr.set('lang','zh-TW' if zh else 'en-US'); ea=etree.SubElement(pr,qn('a:ea')); ea.set('typeface','Noto Serif TC' if serif else 'Microsoft JhengHei')
        return b
    def rule(s,x1,y1,x2,y2,color,pt=.75):
        l=s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT,I(x1),I(y1),I(x2),I(y2)); l.line.color.rgb=color; l.line.width=Pt(pt); l.shadow.inherit=False; return l
    def dot(s,x,y,d=.16,fill=GOLD,ring=PAPER):
        o=s.shapes.add_shape(MSO_SHAPE.OVAL,I(x-d/2),I(y-d/2),I(d),I(d)); o.fill.solid(); o.fill.fore_color.rgb=fill; o.line.color.rgb=ring; o.line.width=Pt(1.5); o.shadow.inherit=False; return o
    def pic(s,src,x,y,w=None,h=None,alt=''):
        p=s.shapes.add_picture(src if not isinstance(src,Path) else str(src),I(x),I(y),I(w) if w else None,I(h) if h else None); p._element.nvPicPr.cNvPr.set('descr',alt); return p
    def foot(s,dark):
        col=LSOFT if dark else MUTED; text(s,.75,6.92,9,.3,f"{n[0]} / 8    {t['foot']}",12,col)
    big=48 if zh else 44
    s=slide(NAVY); pic(s,wide('cover.webp',85),0,0,13.333,7.5,'Orange business backpack on a walnut bench at dawn'); text(s,.75,2.15,7,2.4,t['s1'],54 if zh else 44,LIGHT,True,True,sp=1.2); text(s,.75,4.75,6.2,.5,t['name'],22,LIGHT); text(s,.75,5.3,6.2,.4,t['brand'],16,GOLD); foot(s,True)
    s=slide(PAPER); text(s,1.5,2.05,10.6,2.6,t['s2'],64 if zh else 58,INK,True,True,sp=1.25); rule(s,1.5,5.0,2.5,5.0,GOLD,2.25); text(s,1.5,5.25,10,.6,t['s2b'],24,MUTED); foot(s,False)
    s=slide(PAPER); text(s,.75,.5,11.8,.8,t['s3'],36,INK,True,True); B=5.75; bx,by=(13.333-B)/2,1.22; k=B/1200
    sh=s.shapes.add_shape(MSO_SHAPE.OVAL,I(bx+.75),I(by+B*.925),I(4.15),I(.2)); sh.fill.solid(); sh.fill.fore_color.rgb=C.from_string('E3DACA'); sh.line.fill.background(); sh.shadow.inherit=False
    b=io.BytesIO(); Image.open(BAG).save(b,'PNG',optimize=True); b.seek(0); pic(s,b,bx,by,B,B,'Backpack with a flask in the left pocket and an umbrella in the right')
    for (px,py,side),(lab,sub) in zip(((388,372,'l'),(150,850,'l'),(690,860,'r'),(905,760,'r')),(t['c'][0],t['c'][1],t['c'][2],t['c'][3])):
        x,y=bx+px*k,by+py*k
        if lab==t['c'][2][0]: x,y=bx+600*k,by+600*k-.35
        end=3.75 if side=='l' else 9.6; rule(s,x,y,end,y,INK,1); dot(s,x,y)
        text(s,.75 if side=='l' else 9.75,y-.2,2.85,.4,lab,20,INK,bold=True); text(s,.75 if side=='l' else 9.75,y+.2,2.9,.8,sub,17,MUTED)
    foot(s,False)
    for key,im,alt in (('s4','inside.webp','Open backpack with a laptop in a sleeve that hangs above the floor of the bag'),('s5','travel.webp','Backpack held on a suitcase handle by a strap across its back')):
        s=slide(NAVY); pic(s,scene(im,.9,(20,12,8) if key=='s4' else (9,14,26),.60),0,0,13.333,7.5,alt); text(s,.75,2.2,7,2.2,t[key],big if zh else 40,LIGHT,True,True,sp=1.22); rule(s,.75,4.72,1.6,4.72,GOLD,2.25); text(s,.75,4.95,5.4,1.2,t[key+'b'],22,LIGHT,sp=1.4); foot(s,True)
    s=slide(PAPER); im=Image.open(IMG/'patches.webp').convert('RGB').crop((0,215,1536,753)); b=io.BytesIO(); im.save(b,'JPEG',quality=92); b.seek(0); hh=13.333*538/1536; pic(s,b,0,0,13.333,hh,'Three patches on orange canvas: leather, woven, debossed')
    for x,(lab,sub) in zip((2.47,6.71,10.9),t['p']): text(s,x-1.95,hh+.28,3.9,.45,lab,22,INK,bold=True,align=PP_ALIGN.CENTER); text(s,x-1.95,hh+.72,3.9,.4,sub,17,MUTED,align=PP_ALIGN.CENTER)
    text(s,.75,hh+1.3,9,.8,t['s6'],34,INK,True,True); text(s,8.58,hh+1.55,4,.4,t['s6b'],14,MUTED,align=PP_ALIGN.RIGHT); foot(s,False)
    s=slide(PAPER); text(s,.75,.6,9.6,1,t['s7'],46 if zh else 40,INK,True,True,lining=True); x0,x1,y=.95,12.35,3.95
    sw=Image.open(IMG/'patches.webp').convert('RGB').crop((500,20,800,320)); b=io.BytesIO(); sw.save(b,'JPEG',quality=92); b.seek(0); pic(s,b,.75,2.3,1.3,1.3,'Orange canvas swatch')
    b=io.BytesIO(); Image.open(BAG).crop((100,40,1065,1140)).resize((772,880),Image.LANCZOS).save(b,'PNG',optimize=True); b.seek(0); pic(s,b,10.5,1.28,2.11,2.4,'The finished backpack')
    rule(s,x0,y,x1,y,GOLD,5); dot(s,x0,y,.34); dot(s,x1,y,.34)
    text(s,.75,y+.32,5,.5,t['d'][0][0],26,INK,bold=True); text(s,.75,y+.85,5,.4,t['d'][0][1],19,MUTED); text(s,7.58,y+.32,5,.5,t['d'][1][0],26,INK,bold=True,align=PP_ALIGN.RIGHT); text(s,7.58,y+.85,5,.4,t['d'][1][1],19,MUTED,align=PP_ALIGN.RIGHT)
    for x,(a,bb) in zip((.75,6.9),t['k']): rule(s,x,5.68,x+5.68,5.68,LINE); text(s,x,5.83,1.95,.4,a,17,MUTED); text(s,x+1.95,5.81,3.8,.4,bb,19,INK,bold=True)
    text(s,.75,6.4,9,.4,t['s7b'],15,MUTED); foot(s,False)
    s=slide(PAPER); text(s,.75,.6,11.8,.9,t['s8'],42 if zh else 38,INK,True,True,lining=True); rule(s,.75,1.72,12.58,1.72,GOLD,2.25)
    tb=s.shapes.add_table(3,2,I(.75),I(1.76),I(11.83),I(2.55)); tbl=tb.table; pr=tbl._tbl.tblPr
    for a in ('firstRow','bandRow'): pr.set(a,'0')
    pr.find(qn('a:tableStyleId')).text='{2D5ABB26-0587-4C30-8999-92F81FD0307C}'
    tbl.columns[0].width=I(3.0); tbl.columns[1].width=I(8.83)
    for i,row in enumerate(t['r']):
        tbl.rows[i].height=I(.85)
        for j,v in enumerate(row):
            c=tbl.cell(i,j); c.margin_left=c.margin_right=0; c.vertical_anchor=MSO_ANCHOR.MIDDLE; p=c.text_frame.paragraphs[0]; r=p.add_run(); r.text=v; r.font.size=Pt(20 if j==0 else 18); r.font.bold=j==0; r.font.color.rgb=INK if j==0 else MUTED; r.font.name='Segoe UI'
            rp=r._r.get_or_add_rPr(); ea=etree.SubElement(rp,qn('a:ea')); ea.set('typeface','Microsoft JhengHei')
            tc=c._tc.get_or_add_tcPr(); ln=etree.SubElement(tc,qn('a:lnB'),w='9525'); sf=etree.SubElement(ln,qn('a:solidFill')); etree.SubElement(sf,qn('a:srgbClr'),val='DDD4C2')
    text(s,.75,4.95,6,.4,t['q'],18,GOLDINK,bold=True); text(s,.75,5.4,11.8,1,t['s8b'],30 if zh else 28,INK,True,True); foot(s,False)
    OUT.mkdir(parents=True,exist_ok=True); f=OUT/f'commercial-pack-backpack-{lang}.pptx'; P.save(f); print(f.name,round(f.stat().st_size/1e6,1),'MB'); return f
def render(f,lang):
    """PowerPoint itself exports the PDF and the pictures, so both match the file people download."""
    with tempfile.TemporaryDirectory() as d:
        ps=f"$a=New-Object -ComObject PowerPoint.Application; $had=$a.Presentations.Count; $p=$a.Presentations.Open('{f}',-1,0,0); try {{ $p.SaveAs('{f.with_suffix('.pdf')}',32); for($i=1;$i -le $p.Slides.Count;$i++){{ $p.Slides.Item($i).Export((Join-Path '{d}' \"$i.png\"),'PNG',1920,1080) }} }} finally {{ $p.Close(); if($had -eq 0){{ $a.Quit() }} }}"
        subprocess.run(['powershell','-NoProfile','-Command',ps],check=True)
        for i in range(1,9):
            im=Image.open(Path(d)/f'{i}.png').convert('RGB')
            for w in (1600,800): im.resize((w,w*9//16),Image.LANCZOS).save(OUT/f'{lang}-{i:02d}-{w}.webp',quality=86,method=6)
for l in ('zh','en'):
    f=build(l)
    if '--render' in sys.argv: render(f,l)
