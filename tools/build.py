"""產生 docs/ 裡的三個頁面：python3 tools/build.py（內容都在這個檔案裡改）"""
import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','docs')
BASE='https://dreamflightrun.com/'   # 換網域時改這裡
PREVIEW=True   # 內容定案、正式上線時改成 False：拿掉預覽提示並允許 Google 收錄
T='<span class="tbd">待確認</span>'
M='<span class="tbd mock">示範內容・待補真實素材</span>'   # 標記：這段是示範文字，等主辦方補真實內容
NAME='讓愛無限・讓夢飛行 6K 公益路跑'
IG='https://www.instagram.com/magician8_in/'
i=lambda n:f'<svg class="i" aria-hidden="true"><use href="assets/icons.svg#{n}"/></svg>'

def page(fn,title,desc,body,dock=False):
    robots='<meta name="robots" content="noindex">' if PREVIEW else ''
    notice='<p class="notice">網站預覽版，標示「待確認」的內容尚未定案，目前還沒有開放報名。</p>' if PREVIEW else ''
    canon=BASE+('' if fn=='index.html' else fn)
    html=f'''<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<script>document.documentElement.className='js'</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{robots}
<link rel="canonical" href="{canon}">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{BASE}assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#B5368F">
<link rel="icon" href="assets/icon.png">
<link rel="apple-touch-icon" href="assets/icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,500;0,600;0,700;1,800&family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@700;900&display=swap">
<link rel="stylesheet" href="style.css">
</head>
<body{' class="has-dock"' if dock else ''}>
<a class="skip" href="#main">跳到主要內容</a>
{notice}
<header class="top"><div class="wrap">
{'<a class="home" href="index.html">'+i('arrow-left')+'<span>回主頁</span></a>' if fn!='index.html' else ''}
<a class="brand" href="index.html"><img src="assets/logo.webp" width="480" height="326" alt=""><span>Magic 9 Infinity Run</span></a>
<nav aria-label="主選單"><a href="index.html#guide">活動簡章</a><a href="index.html#contact">聯絡我們</a><a href="lookup.html">報名查詢</a></nav>
</div></header>
{body}
<footer><div class="wrap"><p>{NAME}<br>主辦單位：魔法師9公益路跑籌備團隊<br>公益夥伴：社團法人中華信願榮景協會－夢飛行計畫</p><p><a href="register.html#privacy">個人資料使用說明</a></p></div></footer>
{'<div class="dock"><a class="btn" href="register.html" data-register><b>我要報名</b></a></div>' if dock else ''}
<div class="fabs">{'<a class="fab home-fab" href="index.html" aria-label="回主頁">'+i('arrow-left')+'</a>' if fn!='index.html' else ''}<a class="fab ig" href="{IG}" target="_blank" rel="noopener noreferrer" aria-label="追蹤我們的 Instagram">{i('instagram-logo')}</a><button class="fab top" type="button" data-top aria-label="回到最上面">{i('arrow-left')}</button></div>
<script src="config.js"></script>
<script src="app.js"></script>
<script src="anim.js" defer></script>
</body>
</html>
'''
    open(os.path.join(OUT,fn),'w').write(html)

KICK={'pack':'About the run','why':'Our why','about':'Dream flight','guide':'Guide','flow':'Schedule','gift':'Goodies','route':'Route','rules':'Rules','contact':'Contact'}
def sec(id,h,body,cls=''):
    k=KICK.get(id,'')
    kick=f'<span class="kick">{k}</span>' if k else ''
    return f'<section id="{id}"{f" class={cls}" if cls else ""}><div class="wrap sec"><div class="head reveal">{kick}<h2>{h}</h2></div><div class="reveal">{body}</div></div></section>\n'
def acc(items): return ''.join(f'<details><summary>{a}</summary><div>{b}</div></details>' for a,b in items)
def ul(*x): return '<ul>'+''.join(f'<li>{a}</li>' for a in x)+'</ul>'

TABS=[('pack','活動懶人包'),('why','公益初衷'),('about','關於夢飛行'),('guide','活動簡章'),('flow','當日流程'),('gift','紀念品'),('route','活動路線'),('rules','活動規範'),('contact','聯絡我們')]
spec=[('活動名稱','69∞ 讓愛無限・讓夢飛行 6K 公益路跑'),('活動日期','2027/2/20（星期六）'),
 ('活動地點','臺北市大佳河濱公園'),('參加對象','親子家庭、一般民眾、企業團隊'),
 ('活動形式','單一 6K 折返，非競速、陪伴式完賽，可跑可走'),
 ('起跑時間','08:00 分批起跑'),('限制時間','10:30 前完賽'),
 ('開放名額','額滿為止'),('報名費用','每人新臺幣 1,200 元'),
 ('主辦單位','魔法師9公益路跑籌備團隊'),
 ('公益夥伴','社團法人中華信願榮景協會－夢飛行計畫'),
 ('報名資格',f'未滿 18 歲需監護人同意並有人陪同。12 歲以下免費報名，如需要跑衣及完賽禮，請依表單填寫需求。{T}'),
 ('報名開始','2027/1/1 起'),('報名截止','額滿為止'),
 ('參加禮',f'號碼布、紀念 T 恤{T}'),('完賽禮',f'完賽證明{T}')]
gifts=[('t-shirt','紀念 T 恤','--sky'),('identification-badge','號碼布','--violet'),('seal-check','完賽證明','--orange'),('drop','補給品','--pink')]
flow=[('06:00','報到、物資領取、公益展示'),('07:00','開幕、公益理念介紹、暖身、安全宣導'),('08:00','6K 折返路跑、沿線補給與引導'),('09:30','完賽分享、夢想留言牆'),('10:30','公益倡議、感謝夥伴、閉幕')]
feat=[('夢想留言牆','寫下你的夢想，或留給孩子一句祝福。','--pink'),('親子同行','家長和孩子一起完成，依體力調整步行速度。','--violet'),('公益交流區','認識合作單位的服務，以及支持的方式。','--orange')]

index=f'''<main id="main">
<div class="hero" data-hero>
<div class="slides">
<div class="slide" data-active><picture><source media="(max-width:820px)" srcset="assets/hero-mobile.webp" width="1086" height="1448"><img src="assets/hero.webp" width="1672" height="941" fetchpriority="high" alt="6K 公益路跑主視覺：媽媽牽著孩子一起向前跑，活動時間 2 月 20 日"></picture></div>
<div class="slide"><img src="assets/dreamflight-poster.webp" width="1280" height="720" loading="lazy" alt="夢飛行帶著孩子與家庭一起走向世界"></div>
</div>
<div class="dots" role="tablist" aria-label="封面切換"></div>
</div>
<div class="wrap intro">
<div>
<h1><span>讓愛無限・</span><span>讓夢飛行</span><br><span>6K 公益路跑</span></h1>
<ul class="facts">
<li>{i('calendar-blank')}<span>2027-02-20（星期六）</span></li>
<li>{i('flag')}<span>6K</span></li>
<li>{i('map-pin')}<span>臺北市大佳河濱公園</span></li>
</ul>
<button class="share" type="button" data-share>{i('share-network')}<span>分享活動</span></button>
<div class="quota" data-quota hidden>
<p><span>已報名 <b data-count></b> 人<span class="tbd" data-demo-only hidden>示範數字</span></span><span data-left></span></p>
</div>
</div>
<aside>
<div class="count" data-countdown><h2>活動倒數</h2><ol><li><b>0</b>天</li><li><b>0</b>時</li><li><b>0</b>分</li><li><b>0</b>秒</li></ol></div>
<a class="btn" href="register.html" data-register><b>我要報名</b><small>Register Now</small></a>
<a class="btn second" href="lookup.html"><b>報名查詢</b><small>Registration Inquiry</small></a>
</aside>
</div>
<nav class="tabs" aria-label="活動資訊"><div class="wrap">{''.join(f'<a href="#{a}">{b}</a>' for a,b in TABS)}</div></nav>
'''
index+=sec('pack','活動懶人包','<table class="spec"><caption><i>6K</i>公益路跑</caption><tbody>'+''.join(f'<tr><th scope="row">{a}</th><td>{b}</td></tr>' for a,b in spec)+'</tbody></table>')
index+=sec('why','公益初衷',f'''<p class="lead">我們不只是為孩子的夢想而跑，更是陪伴孩子一起創造夢想。邀請家庭、社區與企業一起參加，把運動變成支持孩子探索夢想的行動。</p>
<ul class="pillars stagger">
<li style="--c:var(--pink)"><h3>支持夢飛行</h3><p>陪伴身心障礙與中低收入家庭的孩子，讓他們勇敢追尋夢想。</p></li>
<li style="--c:var(--violet)"><h3>健康路跑</h3><p>親子與一般民眾一起運動，重視安全與參與，不比速度。</p></li>
<li style="--c:var(--orange)"><h3>愛心共好</h3><p>志工、企業與社區一起出力，讓公益延續下去。</p></li>
</ul>
<details class="fund"><summary>活動收支及結餘捐贈說明</summary><div>
<p>本次活動透過民眾報名參與及企業資源支持，共同推動運動、團隊交流與社會關懷。活動經費來源包含活動報名費及企業合作贊助，其中企業將透過跑衣認購及相關資源支持，協助活動執行與經費籌措。</p>
<p>活動相關收入將優先支應場地、設備、服裝、保險、物資及必要執行成本。活動結束並完成實際財務結算後，扣除必要活動支出之結餘款項，將全數捐贈予「社團法人中華信願榮景協會」，支持夢飛行計畫。</p>
<p>活動後將彙整收支及捐贈紀錄，讓每一份參與及企業支持都能轉化為具體行動。</p>
</div></details>''','sky')
story=f'''<div class="stage first reveal" style="--c:var(--pink)"><span class="step">01</span><div><h3>認識 · 理念與信念</h3><p>知道夢飛行為什麼存在</p></div></div>
<div class="reveal">
<p>夢飛行由<b>社團法人中華信願榮景協會</b>與台北 IN 義工團共同推動，陪伴身心障礙與中低收入家庭的孩子和家長，跨出生活中不曾想像的一步。他們相信一件事：</p>
<blockquote class="say">我們的工作不是「圓夢」，<br>而是讓孩子「敢夢」。<cite>— 夢飛行計畫</cite></blockquote>
<div class="film"><video controls preload="none" playsinline poster="assets/dreamflight-poster.webp"><source src="assets/dreamflight.mp4" type="video/mp4">你的瀏覽器不支援影片播放。</video></div>
<ul class="pillars stagger">
<li style="--c:var(--pink)"><h3>我們相信什麼</h3><p>每個孩子都值得擁有作夢的權利。不論出身、不論身體的限制，夢想都不該是奢侈品。</p></li>
<li style="--c:var(--orange)"><h3>我們為何堅持</h3><p>因為我們看見，一次被好好對待的經驗，真的能改變孩子看待自己的方式，也改變一個家庭的氣氛。</p></li>
<li style="--c:var(--sky)"><h3>和別人不一樣</h3><p>我們不只給資源，更長期「陪伴」。從家訪、旅程到回家之後，我們和家庭一起走，而不是只出現一天。</p></li>
</ul>
</div>

<div class="stage reveal" style="--c:var(--violet)"><span class="step">02</span><div><h3>理解 · 生命價值</h3><p>理解夢飛行正在創造什麼</p></div></div>
<div class="reveal">
<p>夢飛行創造的，從來不只是一趟旅程，而是在孩子與家庭的生命裡，長出帶得走的力量。</p>
<ul class="pillars four stagger">
<li style="--c:var(--violet)"><h3>我們在創造什麼</h3><p>我們創造的不只是一趟旅程，而是一次「原來我也可以」的體驗。孩子帶回來的，是一輩子的自信與勇氣。</p></li>
<li style="--c:var(--pink)"><h3>愛</h3><p>讓愛被看見，讓夢想被支持。用關懷、陪伴與行動，讓每個生命感受到被理解與尊重。</p></li>
<li style="--c:var(--orange)"><h3>力量</h3><p>匯聚彼此的力量，把心中的愛化為行動，從一個人到一群人，共同創造改變。</p></li>
<li style="--c:var(--sky)"><h3>勇敢</h3><p>跨越生命的限制，陪孩子與家庭勇敢追夢，也讓每位參與者重新連結自己的夢想。</p></li>
</ul>
</div>

<div class="stage reveal" style="--c:var(--orange)"><span class="step">03</span><div><h3>信任 · 公益行動紀錄</h3><p>看見夢飛行真實的投入與成果</p></div></div>
<div class="reveal">
<h3 class="sub">我們怎麼陪伴一個孩子飛行</h3>
<ol class="time stagger">
<li><time>活動前</time><span>出發前數個月，志工一次次到家裡拜訪，認識每個孩子與家庭真正的需要與擔心。</span></li>
<li><time>活動中</time><span>全程陪伴，讓孩子在安全、被支持的環境裡，安心探索世界。</span></li>
<li><time>活動後</time><span>持續關心，把旅程裡長出的勇氣，一點一點帶回每天的生活。</span></li>
</ol>
<h3 class="sub">夢飛行的足跡</h3>
<p>夢飛行源於香港，台灣自 2018 年開始舉辦，帶著一屆屆孩子與家庭，走向更遠的世界。</p>
<ul class="pillars stagger">
<li style="--c:var(--violet)"><h3>尼泊爾</h3><p>到偏鄉與孩子「牽小手、一起走」，把物資與陪伴帶到更遠的地方。</p></li>
<li style="--c:var(--orange)"><h3>日本・大阪</h3><p>2026 年，台灣夢飛行第一次飛向日本大阪，四天三夜，帶孩子走進從沒想像過的風景。</p><div class="slot mini">{i('map-pin')}<p>大阪活動照片／影片（待補）</p></div></li>
<li style="--c:var(--pink)"><h3>香港</h3><p>2025 年包機赴港，約 50 組家庭、近 190 人，一起走進海洋公園與迪士尼，經歷被世界擁抱的時刻。</p><div class="slot mini">{i('map-pin')}<p>香港活動照片／影片（待補）</p></div></li>
</ul>
<p class="cap">出發前，送機團在機場夾道祝福，為孩子拉開旅程的序幕。</p>
<ul class="gallery stagger">
<li><img src="assets/df/df-sendoff.webp" width="960" height="641" loading="lazy" alt="出發當天，送機團在機場夾道為孩子與家庭揮手祝福"></li>
<li><img src="assets/df/df-joy.webp" width="960" height="720" loading="lazy" alt="夢飛行旅程中，孩子露出開心的笑容，和夥伴一起比出手勢"></li>
</ul>
<p class="cap">尼泊爾現場：牽小手，一起走。</p>
<ul class="gallery stagger">
<li><img src="assets/gallery/g1.webp" width="1100" height="813" loading="lazy" alt="夢飛行團隊在機場合影，手持「牽小手一起走」布條"></li>
<li><img src="assets/gallery/g2.webp" width="1100" height="819" loading="lazy" alt="志工把物資遞給尼泊爾孩子"></li>
<li><img src="assets/gallery/g3.webp" width="1100" height="804" loading="lazy" alt="志工和孩子們在教室裡開心互動"></li>
<li><img src="assets/gallery/g4.webp" width="1100" height="619" loading="lazy" alt="女孩收到一盒畫具，身旁孩子一起看"></li>
<li><img src="assets/gallery/g5.webp" width="1100" height="619" loading="lazy" alt="一群尼泊爾女學生開心比出勝利手勢"></li>
<li><img src="assets/gallery/g6.webp" width="1100" height="619" loading="lazy" alt="志工與孩子相擁道別"></li>
</ul>
</div>

<div class="stage reveal" style="--c:var(--magenta)"><span class="step">04</span><div><h3>共鳴 · 家庭故事</h3><p>感受夢飛行對一個家庭的意義</p></div></div>
<div class="reveal">
<blockquote class="say">對有些孩子來說，搭飛機是再平常不過的事；<br>但對有些家庭，這是一個從來不敢想像的夢想。<br>夢飛行想做的，不只是帶孩子飛向世界，<br>而是讓他們相信：自己的夢想，值得被實現。</blockquote>
<p>以下用 2026 年大阪旅程中、一個家庭的真實故事，讓你看見夢飛行帶來的改變。</p>
<ul class="pillars four stagger">
<li style="--c:var(--pink)"><h3>一個勇敢的孩子</h3><p>一位七歲的罕病孩子，和媽媽一起踏上人生第一次的大阪之旅。</p></li>
<li style="--c:var(--violet)"><h3>旅程中</h3><p>在大阪的動物園餵小鹿、逛遊樂園，旅途中剛好過了一個特別的生日。</p></li>
<li style="--c:var(--orange)"><h3>媽媽的收穫</h3><p>媽媽說，出發前從沒想過，會認識「一群令人如此不捨的朋友」。</p></li>
<li style="--c:var(--sky)"><h3>最珍貴的回憶</h3><p>從陌生到一起聊天、玩耍、分享歡笑，這份情誼成了旅程裡最珍貴的收穫。</p></li>
</ul>
<ul class="gallery stagger">
<li><img src="assets/df/df-family.webp" width="960" height="720" loading="lazy" alt="一家人在城堡前合影，一起看見更大的世界"></li>
</ul>
</div>

<div class="stage reveal" style="--c:var(--purple)"><span class="step">05</span><div><h3>引發 · 義工故事</h3><p>看見自己也能成為一份力量</p></div></div>
<div class="reveal">
<p>而陪在孩子身邊的義工，自己也在這段路上，被悄悄改變了。夢飛行的背後，是一群願意把時間、熱情與力量投入其中的人。</p>
<p>在夢飛行，陪伴不是只在旅程中——義工在出發前數個月，就開始一次次走進孩子的家。</p>
<ul class="pillars stagger">
<li style="--c:var(--violet)"><h3>出發前的陪伴</h3><p>志工在出發前數個月，就一次次到孩子家中拜訪，慢慢和孩子、家庭建立信任。</p></li>
<li style="--c:var(--orange)"><h3>旅程中的守護</h3><p>旅程中有醫療團隊與專屬志工全程陪伴，連需要特別照顧的孩子也能安心出遊。</p></li>
<li style="--c:var(--pink)"><h3>一份長出來的信任</h3><p>孩子願意讓義工抱起、牽著一起走——那份熟悉，來自旅程之前就開始的陪伴。</p></li>
</ul>
<ul class="gallery stagger">
<li><img src="assets/df/df-craft.webp" width="960" height="719" loading="lazy" alt="志工陪著孩子，一起完成桌上的小任務"></li>
<li><img src="assets/df/df-hands.webp" width="960" height="639" loading="lazy" alt="大家手牽手圍成一圈，彼此打氣"></li>
<li><img src="assets/df/df-hug.webp" width="960" height="640" loading="lazy" alt="旅程的最後，志工與孩子緊緊相擁"></li>
</ul>
<p class="note">這些故事之後會做成短影音、人物專訪或文字故事，讓你看見一群真實的人，為什麼願意為孩子付出自己的時間與熱情。</p>
</div>

<div class="stage reveal" style="--c:var(--sky)"><span class="step">06</span><div><h3>行動 · 路跑與公益連結</h3><p>為什麼我們用一場路跑，傳達夢飛行</p></div></div>
<div class="reveal">
<p class="lead">路跑，讓更多人用自己的雙腳參與公益。每一步都是支持，也讓孩子知道：有一群陌生人，願意為他們而跑。這就是我們選擇用一場 6K，把夢飛行帶到更多人面前的原因。</p>
<h3 class="sub">69∞ 的意思</h3>
<ul class="meaning stagger">
<li><b>6</b><span><b>勇敢出發</b>：六公里，象徵每個人勇敢出發的起點。</span></li>
<li><b>9</b><span><b>共同創造</b>：魔法師 9，象徵一群人一起創造可能。</span></li>
<li><b>∞</b><span><b>無限延續</b>：愛與夢想，不因活動結束而停止。</span></li>
</ul>
<h3 class="sub">你可以怎麼支持</h3>
<p>捐款不是參加的必要條件。你可以用自己的方式，讓愛繼續飛行：</p>
<ul class="pillars four stagger">
<li style="--c:var(--pink)"><h3>金錢</h3><p>透過正式管道提供公益捐款。</p></li>
<li style="--c:var(--violet)"><h3>時間</h3><p>了解並參與志工服務。</p></li>
<li style="--c:var(--orange)"><h3>能力與資源</h3><p>提供專業、企業資源與合作機會。</p></li>
<li style="--c:var(--sky)"><h3>影響力</h3><p>分享理念，讓更多人認識夢飛行。</p></li>
</ul>
</div>
<p class="src">文字資料來源：經濟日報（2026/10/22）、工商時報（2025/08/12）、香港文匯報（2026/11/16）、信願榮景協會官網，內容為新聞報導改寫。活動照片由社團法人中華信願榮景協會提供並授權使用；個別當事人的具名將於取得同意後補上，部分人數為各報約略值，正式數字以主辦單位公布為準。</p>'''

index+=sec('about','關於夢飛行',f'''<p class="lead">這場 6K 公益路跑，我們一起支持的是「夢飛行」——由社團法人中華信願榮景協會與台北 IN 義工團，長期陪伴身心障礙與中低收入家庭的孩子和家長，跨出生活中不曾想像的一步。</p>
<blockquote class="say">我們的工作不是「圓夢」，<br>而是讓孩子「敢夢」。<cite>— 夢飛行計畫</cite></blockquote>
<p>我們用六個段落，帶你一步步走近夢飛行：</p>
<ul class="journey">
<li><span style="--c:var(--pink)">01</span>認識 · 理念與信念</li>
<li><span style="--c:var(--violet)">02</span>理解 · 生命價值</li>
<li><span style="--c:var(--orange)">03</span>信任 · 公益行動紀錄</li>
<li><span style="--c:var(--magenta)">04</span>共鳴 · 家庭故事</li>
<li><span style="--c:var(--purple)">05</span>引發 · 義工故事</li>
<li><span style="--c:var(--sky)">06</span>行動 · 路跑與公益連結</li>
</ul>
<a class="btn about-cta" href="about.html">看夢飛行完整的故事 {i('arrow-right')}</a>''','sky')
index+=sec('guide','活動簡章',acc([
 ('報名方式',ul('線上填寫報名表，一人填一份。','送出後會取得報名編號，並收到通知信。','主辦單位確認後，報名狀態會改為「已確認」。','額滿為止，額滿後系統會自動停止報名。')),
 ('報名須知與退費',ul('請審慎填寫報名資料；凡完成報名手續，恕不接受更改跑衣尺寸，亦不接受退費。','報名手續不全或報名費繳交不足，均以「未完成報名手續」處理。','若因天災、傳染病疫情等不可抗力因素導致賽事取消，主辦單位將退回 50% 報名費用，並寄出部分報名禮與完賽禮。',f'名額轉讓規則待公布。{T}')),
 ('報名費用與繳費',f'<p>報名費每人新臺幣 1,200 元。繳費方式與期限待公布。{T}</p>'),
 ('報到方式',f'<p>活動地點：臺北市大佳河濱公園，06:00 開始報到。詳細報到位置與應備證件待公布。{T}</p>'),
 ('天候與延期',f'<p>遇颱風、豪雨等狀況的停辦或延期方式待公布。{T}</p>')]))
index+=sec('flow','當日流程','<ol class="time stagger">'+''.join(f'<li><time>{a}</time><span>{b}</span></li>' for a,b in flow)+f'</ol><h3 class="sub">特色活動{T}</h3><ul class="pillars stagger">'+''.join(f'<li style="--c:var({c})"><h3>{a}</h3><p>{b}</p></li>' for a,b,c in feat)+'</ul>')
index+=sec('gift','紀念品',f'<p class="lead">品項與樣式以主辦單位最後公布為準。{T}</p><ul class="gifts stagger">'+''.join(f'<li style="--c:var({c})"><div>{i(n)}</div>{t}</li>' for n,t,c in gifts)+'</ul>')
index+=sec('route','活動路線',f'''<img class="routemap" src="assets/route.webp" width="1500" height="1000" loading="lazy" alt="6K 活動路線圖：臺北市大佳河濱公園基9號（大佳）疏散門為集合與起終點，沿基隆河原路線折返跑，全長 6 公里">
<ul class="way"><li>{i('train-simple')}<span>大眾運輸：待公布{T}</span></li><li>{i('car')}<span>自行開車與停車資訊如下。</span></li></ul>
<h3 class="sub">自行開車</h3>
<ul>
<li>建國北路往北至濱江街方向 → 進入九號水門、大佳國小即可到達。</li>
<li>國道一號下濱江交流道出口右轉 → 沿大佳河濱公園指標進入九號水門即可到達。</li>
</ul>
<h3 class="sub">停車資訊</h3>
<ul>
<li><b>河濱堤內停車場</b>：基隆河大佳段河濱公園停車場（自基隆河 10 號水門至大直橋）。汽車 281 格、機車 58 格。</li>
<li><b>河濱堤外停車場</b>：大型車 31 格；小型車 284 格（含身心障礙車位 6 格）；機車 91 格（含身心障礙車位 2 格）。</li>
<li><b>費率</b>：小型車 30 元／次、大型車 100 元／次，機車免費。</li>
</ul>
<p class="note">以上停車資訊僅供參考，實際車位與費率請以各停車場現場公告為準。</p>''')
index+=sec('rules',f'活動規範<br><span class="tbd" style="margin:0">草稿待確認</span>',acc([
 ('健康與安全',ul('請先評估自己的身體狀況，有心血管疾病、氣喘等病史者，請先詢問醫師。','活動前充足睡眠、吃早餐並補充水分。','途中感到不適請立刻停下，切勿勉強，向最近的工作人員求助。')),
 ('賽道與交通管制',ul('賽道位於河濱自行車道，將依現場流量狀況機動實施交通管制。','請在指定安全區間內行進，並遵從交管人員指揮，隨時注意自身安全。','沿途若身體不適，請切勿勉強，就近向大會工作人員請求協助支援。')),
 ('兒童參加',ul('未成年人需監護人同意，並有適當陪同。','報名時請填寫法定代理人姓名。','途中可以用走的，依孩子的體力調整速度。')),
 ('號碼布',ul('號碼布請別在胸前，不要遮住號碼。','號碼布背面請填寫緊急聯絡人。')),
 ('活動保險','<p>保險內容、保額與理賠範圍待公布。</p>'),
 ('攝影與肖像','<p>活動現場將進行錄影與拍照。報名成功即表示同意大會將本路跑之錄影、相片及成績，於各地播放、展出或登載於大會活動網站及刊物上，並同意大會使用肖像及公布姓名，用於相關宣傳活動。</p>')]))
index+=sec('contact','聯絡我們',f'''<ul class="facts" style="margin:0">
<li>{i('users-three')}<span>主辦單位：魔法師9公益路跑籌備團隊</span></li>
<li>{i('hand-heart')}<span>公益夥伴：社團法人中華信願榮景協會－夢飛行計畫</span></li>
<li>{i('phone')}<span>聯絡電話：待公布{T}</span></li>
<li>{i('envelope-simple')}<span>Email：待公布{T}</span></li></ul>''')+'</main>'
page('index.html',f'{NAME}｜2027/2/20','2027 年 2 月 20 日 6K 公益路跑，額滿為止。查看活動簡章、路線、紀念品與線上報名。',index,True)
about_body=f'''<main id="main"><section id="about"><div class="wrap sec">
<div class="head reveal"><span class="kick">Dream flight</span><h1>關於夢飛行</h1></div>
<div class="reveal">{story}</div>
<p class="back-home"><a class="btn second" href="index.html#guide">看活動簡章與報名</a></p>
</div></section></main>'''
page('about.html',f'關於夢飛行｜{NAME}','深入認識夢飛行：理念與信念、生命價值、公益行動紀錄，以及家庭與義工的真實故事，還有為什麼用一場 6K 路跑一起支持。',about_body,True)

DEMO='<p class="warn" data-demo-only hidden>示範模式：可以試填，但資料不會送出，也不會儲存。</p>'
reg=f'''<main id="main" class="page">
<h1>線上報名</h1><p>2027 年 2 月 20 日 6K 公益路跑，一人填一份。</p>{DEMO}
<div id="register-blocked" class="result" hidden><h2>報名已額滿</h2><p style="margin-top:8px">目前無法送出新的報名。已經報名的跑者可以查詢報名狀態。</p><a class="btn" href="lookup.html">報名查詢</a><a class="btn second" href="index.html">回活動首頁</a></div>
<div id="register-done" class="result" hidden><h2 tabindex="-1">已收到報名</h2>
<dl><dt>報名編號</dt><dd data-result-id></dd><dt>姓名</dt><dd data-result-name></dd><dt>狀態</dt><dd>待確認</dd></dl>
<p>請記下報名編號，查詢時會用到。主辦單位確認後會再通知你。</p>
<button class="btn" type="button" id="register-again">幫下一位家人或朋友報名</button><a class="btn second" href="index.html">回活動首頁</a></div>
<form id="register-form">
<fieldset><legend>參加者</legend>
<div class="two"><div class="f"><label for="name">姓名</label><input id="name" name="name" required maxlength="40" autocomplete="name"></div>
<div class="f" role="radiogroup" aria-labelledby="gl"><span id="gl">性別</span><div class="radios"><label><input type="radio" name="gender" value="男" required>男</label><label><input type="radio" name="gender" value="女">女</label><label><input type="radio" name="gender" value="其他">其他</label></div></div></div>
<div class="two"><div class="f"><label for="birthday">出生日期</label><input id="birthday" name="birthday" type="date" min="1920-01-01" required autocomplete="bday"></div>
<div class="f"><label for="size">T 恤尺寸</label><select id="size" name="size" required><option value="">請選擇</option>{''.join(f'<option>{s}</option>' for s in ['兒童 120','兒童 140','XS','S','M','L','XL','2XL','3XL'])}</select><small>尺寸表待公布</small></div></div>
<div class="f" id="guardian-field" hidden><label for="guardian">法定代理人姓名</label><input id="guardian" name="guardian" maxlength="40"><small>參加者活動當天未滿 18 歲，需由法定代理人同意報名。</small></div>
</fieldset>
<fieldset><legend>聯絡方式</legend>
<div class="two"><div class="f"><label for="phone">手機</label><input id="phone" name="phone" type="tel" inputmode="numeric" pattern="09[0-9]{{8}}" title="請輸入 09 開頭的 10 位數字" placeholder="0912345678" required autocomplete="tel-national"></div>
<div class="f"><label for="email">Email</label><input id="email" name="email" type="email" maxlength="120" required autocomplete="email"></div></div>
<div class="two"><div class="f"><label for="ename">緊急聯絡人</label><input id="ename" name="emergencyName" maxlength="40" required></div>
<div class="f"><label for="ephone">緊急聯絡人電話</label><input id="ephone" name="emergencyPhone" type="tel" pattern="0[0-9\\-]{{8,12}}" title="請輸入 0 開頭的電話號碼" required></div></div>
</fieldset>
<div class="privacy" id="privacy"><h3>個人資料使用說明</h3>
<p>主辦單位蒐集你在報名表填寫的姓名、性別、出生日期、聯絡方式與緊急聯絡人，用於報名確認、活動通知、保險與現場緊急聯絡，在臺灣境內使用，保存至活動結束後（期限待公布）。你可以向主辦單位要求查詢、更正、停止使用或刪除；不提供必填資料，將無法完成報名。</p>
<p>為落實個人資料保護，謹依個人資料保護法（下稱個資法）第 8 條告知下列事項：依個資法等相關法令規定，在主管機關核准之特定目的範圍內，蒐集您與他人的姓名、身分證字號、生日、住址、性別、國籍、電話、電子郵件、緊急聯絡人及其地址、電話等。前述個人資料僅於主辦單位與承辦單位擔任主辦／協辦／承辦本活動的範圍及期間內處理或利用，原則上僅以電子檔或紙本形式，供主辦單位、委外廠商，或與主辦單位具合作、委任等關係之第三人處理及利用。</p>
<p>依個資法第 3 條規定，您就本人的個人資料可行使下列權利：</p>
<ol class="rights"><li>查詢或請求閱覽您的個人資料。</li><li>請求製作給您的個人資料複製本。</li><li>請求補充或更正您的個人資料。</li><li>請求停止蒐集、處理或利用您的個人資料。</li></ol></div>
<label class="agree"><input type="checkbox" name="consent" required><span>我已閱讀個人資料使用說明與活動規範，並同意報名。替未成年人報名時，我是其法定代理人或已取得其同意。</span></label>
<div class="hp" aria-hidden="true"><label>請留空<input name="website" tabindex="-1" autocomplete="off"></label></div>
<p class="err" role="alert" data-error hidden></p>
<p class="note">報名資料送出並完成報名後，恕不接受退費。</p>
<button class="btn" type="submit">送出報名</button>
</form></main>'''
page('register.html',f'線上報名｜{NAME}','6K 公益路跑線上報名，額滿為止。',reg)

look=f'''<main id="main" class="page"><h1>報名查詢</h1><p>輸入報名編號與報名時填的手機。</p>{DEMO}
<form id="lookup-form"><div class="two"><div class="f"><label for="id">報名編號</label><input id="id" name="id" required maxlength="20" autocomplete="off" placeholder="M9-0001-ABCD"></div>
<div class="f"><label for="phone">手機</label><input id="phone" name="phone" type="tel" inputmode="numeric" pattern="09[0-9]{{8}}" title="請輸入 09 開頭的 10 位數字" required autocomplete="tel-national"></div></div>
<p class="err" role="alert" data-error hidden></p><button class="btn" type="submit">查詢</button></form>
<div class="result" id="lookup-result" role="status" hidden><h2>查詢結果</h2><dl style="margin-bottom:0"><dt>報名編號</dt><dd data-l-id></dd><dt>姓名</dt><dd data-l-name></dd><dt>狀態</dt><dd data-l-status></dd></dl></div></main>'''
page('lookup.html',f'報名查詢｜{NAME}','查詢 6K 公益路跑的報名狀態。',look)
