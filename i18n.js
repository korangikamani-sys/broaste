/* Broasté — language layer. App text is written in Roman Urdu; when English is chosen,
   every piece of app text on screen is swapped to English here. Typed data (descriptions,
   names, presets, reports) is never touched: those elements carry data-nt. */
(()=>{
let LANG='ru';try{LANG=localStorage.getItem('b6_lang')==='en'?'en':'ru'}catch(e){}
window.BR_LANG=LANG;
document.documentElement.lang=LANG==='en'?'en':'ur-Latn';
const EN={
'App hard refresh karo':'Hard refresh the app','App refresh karo':'Refresh app','App refresh ho rahi hai…':'Refreshing the app…',
'Drawer se cash nikla?':'Cash taken from drawer?','Dabao aur foran likh do':'Tap and write it down now','Cash nikla':'Cash out','Kitne paise':'How much',
'Kis ko / kis liye (jaise Wasey dinner)':'Who / what for (e.g. Wasey dinner)','Likh do':'Save entry','Aaj drawer se nikla':'Taken from drawer today','Abhi kuch nahi likha.':'Nothing written yet.',
'Yeh sab closing ke Daily Expense mein khud aa jata hai. Raat ko dobara mat likhein.':'All of this goes into Daily Expense in the closing by itself. Do not enter it again at night.',
'Amount likhein':'Enter the amount','Kis liye? Button dabayein ya likhein':'What for? Tap a button or type it',
'Daily Closing · Staff login':'Daily Closing · Staff login','Pehli dafa · Admin account banayein':'First time · Create the admin account',
'Aap ka naam':'Your name','Password dobara':'Confirm password','Dikhao':'Show','Chupao':'Hide','Password dikhao':'Show password',
'Admin account banao':'Create admin account','Account admin banata hai. Password bhool gaye to admin se reset karwayein.':'The admin creates accounts. Forgot your password? Ask the admin to reset it.',
'Ye account admin ka hoga. Password yaad rakhein, sirf aap ko pata hoga.':'This will be the admin account. Remember the password, only you will know it.',
'Apna naam likhein':'Enter your name','Dono password match nahi karte':'Passwords do not match','Username 3+ huroof: a-z, 0-9, . _ -':'Username: 3+ characters, a-z 0-9 . _ -',
'Username: 3+ huroof a-z 0-9 . _ -':'Username: 3+ characters, a-z 0-9 . _ -',
'Purana phone data Admin → Data se upload karein':'Upload old phone data from Admin → Data',
'Synced':'Synced','Sync…':'Syncing…','Sync error':'Sync error','Offline':'Offline',
'AAJ KI CLOSING':"TODAY'S CLOSING",'Locked':'Locked','Jaari hai':'In progress','Shuru nahi hui':'Not started',
'Closing jaari rakho →':'Continue closing →','Aaj ki closing shuru karo →':"Start today's closing →",
'Kal':'Yesterday','7 din':'7 days','Is mahine':'This month','Roz ka average':'Daily average',
'Pichle 7 din':'Last 7 days','Aakhri closings':'Recent closings','Abhi koi closing nahi.':'No closings yet.',
'Closing ki date':'Closing date','POS slip scan':'Scan POS slip','Photo lo, figures khud bharen':'Snap a photo, figures fill in',
'Payment screenshots':'Payment screenshots','Online transfers parho':'Read online transfers',
'🔒 Ye closing admin ne lock kar di hai. Sirf admin badal sakta hai.':'🔒 The admin has locked this closing. Only the admin can change it.',
'Har cheez khud save hoti hai. Internet na ho to bhi entry karein, net aate hi upload ho jayegi.':'Everything saves automatically. You can enter offline too; it uploads when the internet is back.',
'Description':'Description','Amount':'Amount','Hatao':'Remove','WhatsApp par bhejo':'Send on WhatsApp',
'Search: date ya description (jaise Bun)':'Search: date or description (e.g. Bun)','Kuch nahi mila.':'Nothing found.',
'Pichla mahina':'Previous month','Agla mahina':'Next month','Is mahine ki koi closing nahi.':'No closings this month.',
'Net cash (total)':'Net cash (total)','Roz ka average net':'Daily average net','Mahine ka hisaab':'Month total',
'Sab se bare kharche':'Biggest expenses','Is mahine ki Excel (CSV) file':"This month's Excel (CSV) file",'Baghair detail':'No detail',
'Edit karo':'Edit','Dekho':'View','🔒 Lock karo':'🔒 Lock','🔓 Unlock':'🔓 Unlock','Delete':'Delete','Done':'Done',
'Pakka delete? Dobara dabao':'Delete for sure? Tap again','Delete ho gaya':'Deleted','Lock ho gayi 🔒':'Locked 🔒','Unlock ho gayi':'Unlocked',
'+ Naya staff account':'+ New staff account','Staff sirf closing kar sakta hai. Delete, lock, settings aur staff sirf admin ke paas.':'Staff can only do closings. Delete, lock, settings and staff are admin-only.',
'kabhi login nahi':'never logged in','Load ho raha hai…':'Loading…','ADMIN':'ADMIN','BAND':'OFF',
'Report':'Report','Title':'Title','Branch / note':'Branch / note','Optional':'Optional','Report mein description':'Descriptions in report',
'Din ka hisaab':'Business day','Subah kitne baje tak pichli date':'Until what hour (morning) counts as the previous date',
'Staff ki hadd':'Staff limits','Staff kitne din purani closings dekhe (0 = sab)':'How many past days staff can see (0 = all)',
'Staff kitne din purani closing badle (0 = koi hadd nahi)':'How many past days staff can edit (0 = no limit)',
'Jaldi wale buttons (comma se alag)':'Quick buttons (comma separated)','jaise Staff, Bun':'e.g. Staff, Bun',
'Settings save karo':'Save settings','Settings har phone par lag jayengi.':'Settings apply on every phone.','Settings save ✓':'Settings saved ✓',
'Cloud mein closings':'Closings in cloud','Upload baqi':'Waiting to upload','Abhi sync karo':'Sync now',
'Backup download (JSON)':'Download backup (JSON)','Backup se restore':'Restore from backup',
'Data cloud mein mehfooz hai. Phone gum ho jaye ya app delete ho, login karte hi sab wapas aa jayega.':'Data is safe in the cloud. If the phone is lost or the app is deleted, everything comes back when you log in.',
'Din / Raat mode':'Day / Night mode','Auto':'Auto','Din':'Day','Raat':'Night','Zabaan':'Language',
'Password badlo':'Change password','Purana':'Current','Naya (6+)':'New (6+)','Logout':'Logout','Pakka logout?':'Log out for sure?',
'Password badal gaya ✓':'Password changed ✓','Naya staff':'New staff','Staff badlo':'Edit staff','Naam':'Name',
'Password (6+)':'Password (6+)','Naya password':'New password','Khaali = wahi rahe':'Empty = keep same','Role':'Role','Account chalu':'Account active',
'Save karo':'Save','Password badalne ya account band karne se wo staff har phone se logout ho jayega.':'Changing the password or turning the account off logs that staff member out of every phone.',
'Save ho gaya ✓':'Saved ✓','Copy ho gaya ✓':'Copied ✓','Copy nahi hua':'Copy failed',
'Username ya password ghalat hai':'Wrong username or password','Bohat ghalat koshishen. 10 minute baad try karein':'Too many wrong tries. Try again in 10 minutes',
'Ye account band hai. Admin se baat karein':'This account is turned off. Talk to the admin','Dobara login karein':'Please log in again',
'Sirf admin ye kar sakta hai':'Only the admin can do this','Ye closing lock hai':'This closing is locked','Itni purani closing staff nahi badal sakta':'Staff cannot edit a closing this old',
'Password kam se kam 6 huroof ka ho':'Password must be at least 6 characters','Purana password ghalat hai':'Current password is wrong',
'Admin pehle se bana hua hai':'Admin already exists','Apna admin account band nahi kar sakte':'You cannot turn off your own admin account',
'Ye username pehle se hai':'This username already exists','Internet nahi hai':'No internet','Tasveer sahi nahi':'Image not valid',
'Is din ki 30 tasveerein ho chuki hain':'This day already has 30 images','Kuch ghalat hua':'Something went wrong','Session khatam, dobara login karein':'Session ended, please log in again',
'Ye file sahi nahi':'This file is not valid','Koi line nahi chuni':'No lines selected','Pakka?':'Sure?','Hat gayi':'Removed',
'Band karo':'Close','POS slip':'POS slip','Payment screenshot':'Payment screenshot',
'Slip scan ho rahi hai':'Scanning slip','Screenshots parh raha hoon':'Reading screenshots','Tasveer tayyar ho rahi hai…':'Preparing image…',
'Pehli dafa thora waqt lagta hai (scanner download hota hai).':'The first time takes a little longer (the scanner downloads).',
'Tasveer nahi khuli':'Could not open image','Scanner ke liye internet chahiye (pehli dafa)':'The scanner needs internet (first time)','Parh nahi saka':'Could not read it',
'Slip se mila':'Found on slip','Screenshots se mila':'Found in screenshots',
'Har line check karein: amount theek karein, jagah chunein. Jo nahi chahiye use "Chhor do" rehne dein.':'Check each line: fix the amount and pick where it goes. Leave unwanted lines on "Skip".',
'— Chhor do —':'— Skip —','Kahan daalein':'Where to add','Chuni hui lines closing mein daalo':'Add selected lines to closing',
'Koi amount nahi mila. Tasveer saaf ho, slip seedhi ho, aur roshni achi ho. Figures neeche khud likh dein.':'No amounts found. Use a clear, straight photo in good light, or type the figures below.',
'Scan ghalat bhi ho sakta hai. Har amount khud check karein. Manual entry hamesha chalti hai.':'Scans can be wrong. Check every amount yourself. Manual entry always works.',
'Slip':'Slip','Payment':'Payment','Nayi closing':'New closing','Login kiya':'Logged in','Ghalat password':'Wrong password','Admin bana':'Admin created',
'Closing delete':'Closing deleted','Closing lock':'Closing locked','Closing unlock':'Closing unlocked','Settings badli':'Settings changed',
'Staff badla':'Staff edited','Password badla':'Password changed','Slip/screenshot lagaya':'Slip/screenshot added','Tasveer hatai':'Image removed',
'🖨 Print slip':'🖨 Print slip','Stock':'Stock','Inventory · khareed, istemal, wastage aur ginti':'Inventory · purchases, usage, wastage and counts','Item dhoondo (jaise Bun)':'Search item (e.g. Bun)','Aaj ki stock entries':"Today's stock entries",'Items':'Items','Kam stock':'Low stock','Aaj ki khareed':"Today's purchases",'Sab':'All','KAM':'LOW','Abhi koi stock item nahi. Neeche se item banayein ya starter list daal dein.':'No stock items yet. Create items below or add the starter list.','Abhi koi stock item nahi. Admin items banayega.':'No stock items yet. The admin will add them.','Hadd set nahi':'No limit set','+ Naya stock item':'+ New stock item','Starter list daalo (baad mein badal sakte hain)':'Add starter list (you can edit later)','Stock report (CSV)':'Stock report (CSV)','Aaj koi stock entry nahi.':'No stock entries today.','Aaya':'In','Istemal':'Used','Wastage':'Wastage','Ginti':'Count','Abhi stock':'Current stock','Kam se kam':'Minimum','Kitna':'Quantity','Gin kar kitna hai':'Counted quantity','Qeemat (Rs)':'Cost (Rs)','Note':'Note','Aaj ke Daily Expense mein bhi daalo':"Also add to today's Daily Expense",'Naya maal aaya: stock mein plus hoga.':'New stock arrived: it will be added.','Kitchen mein istemal hua: stock se minus hoga.':'Used in the kitchen: it will be subtracted.','Kharab / zaya hua: stock se minus hoga.':'Spoiled / wasted: it will be subtracted.','Asal mein kitna para hai gin kar likhein: stock isi par set ho jayega.':'Count what is actually there: stock will be set to this.','Item badlo':'Edit item','Is item ki history':'Item history','Abhi koi entry nahi.':'No entries yet.','Internet chahiye.':'Internet needed.','Naya stock item':'New stock item','Unit':'Unit','Category':'Category','Kam se kam (alert)':'Minimum (alert)','Item chalu':'Item active','jaise Bun':'e.g. Bun','jaise Bread':'e.g. Bread','Stock "Kam se kam" se neeche jaye to Home aur Stock par alert aata hai.':'When stock drops below the minimum, an alert shows on Home and Stock.','Naam likhein':'Enter a name','Item nahi mila':'Item not found','Quantity sahi likhein':'Enter a valid quantity','Stock refresh ✓':'Stock refreshed ✓','Stock aaya':'Stock in','Stock istemal':'Stock used','Stock ginti':'Stock count','Stock entry hatai':'Stock entry removed','Stock item badla':'Stock item edited','Stock system abhi ban raha hai':'Stock system is under construction','Jald live hoga. Tab tak closing pehle ki tarah karte rahein.':'It will go live soon. Keep doing closings as usual until then.','BROASTÉ · Inventory jald aa raha hai · Stock · Khareed · Istemal · Wastage · Ginti ·':'BROASTÉ · Inventory coming soon · Stock · Purchases · Usage · Wastage · Counts ·','🔒 Staff ke liye lock hai · unhein "abhi ban raha hai" dikh raha hai':'🔒 Locked for staff · they see "under construction"','Live karo':'Go live','🟢 Stock sab ke liye live hai':'🟢 Stock is live for everyone','Lock karo':'Lock','Stock lock ho gaya 🔒':'Stock locked 🔒','Stock sab ke liye live ✓':'Stock live for everyone ✓','Minus':'Minus','Plus':'Plus','Chicken pieces · kitne bache':'Chicken pieces · left','Burgers · kitne bache':'Burgers · left','Bacha hua maal':'Stock left','Kitchen se paighaam':'Messages from kitchen','Abhi koi paighaam nahi.':'No messages yet.','👨\u200d🍳 Kitchen se message bhejo':'👨\u200d🍳 Send message from kitchen','Kitchen message':'Kitchen message','Jaise: Thigh sirf 5 bachi hain, Zing X ka order abhi mat lo':'E.g. only 5 thighs left, do not take Zing X orders now','📦 Abhi ka stock daalo':'📦 Insert current stock','khatam hai, order mat lo':'finished, do not take orders','sirf thore bache hain':'only a few left','10 minute wait hai':'10 minute wait','naya maal tayyar hai':'fresh batch ready','pehle purana maal nikalo':'use older stock first','Counter ko bhejo':'Send to counter','Message sab phones par upar patti mein aayega, awaaz ke saath. Counter wale "Theek hai ✓" dabayenge to aap ko pata chal jayega kis ne dekha.':'The message shows at the top of every phone with a sound. When the counter taps "OK ✓" you will see who has read it.','Theek hai ✓':'OK ✓','Message likhein':'Write a message','Counter ko bhej diya ✓':'Sent to counter ✓','abhi':'just now','Din / Raat':'Day / Night','Naya din':'New day','Closing karne wale ka naam':'Name of person doing the closing','WhatsApp ya Copy se pehle naam zaroori hai.':'Name is required before WhatsApp or Copy.','Pehle apna naam likhein (Closed by)':'Enter your name first (Closed by)'
};
const RULES=[[/^(\d+) dafa · dabao to alag alag dekho$/,'$1 times · tap to see each'],[/^App taza hai ✓/,'App is up to date ✓'],[/^Likh diya ✓ /,'Saved ✓ '],
 [/^Offline · (\d+) baqi$/,'Offline · $1 pending'],[/^(\d+) upload baqi$/,'$1 to upload'],[/ upload baqi$/,' pending upload'],
 [/Subah bakhair/,'Good morning'],[/Assalam o Alaikum/,'Hello'],[/Shaam bakhair/,'Good evening'],
 [/Gross ([\d,.-]+) · Kharcha ([\d,.-]+) · Foodpanda ([\d,.-]+)/,'Gross $1 · Expense $2 · Foodpanda $3'],
 [/ · aakhri badlav: /,' · last edit: '],[/^Aakhri badlav: /,'Last edit: '],[/aakhri login /,'last login '],[/kabhi login nahi/,'never logged in'],[/(\d+) min pehle/,'$1 min ago'],[/(\d+) ghante pehle/,'$1 h ago'],[/(\d+) din pehle/,'$1 d ago'],[/^Kitchen · /,'Kitchen · '],[/ · abhi/,' · just now'],[/^Kam se kam ([\d.,]+) (.*)$/,'Min $1 $2'],[/^Pakka\? (\d+) items ban jayenge$/,'Sure? $1 items will be created'],[/^(\d+) items ban gaye ✓$/,'$1 items created ✓'],[/ · Stock aaya/,' · Stock in'],[/ · Stock istemal/,' · Stock used'],[/ · Wastage/,' · Wastage'],[/ · Stock ginti/,' · Stock count'],[/ · Aaya/,' · In'],[/ · Istemal/,' · Used'],[/ · Ginti/,' · Count'],
 [/^(\d+) din$/,'$1 days'],[/^Roz ka net · sab se zyada (.*)$/,'Daily net · best $1'],
 [/^Is phone ka purana data cloud mein daalo \((\d+)\)$/,"Upload this phone's old data to cloud ($1)"],
 [/^Parh raha hoon… (\d+)\/(\d+)$/,'Reading… $1/$2'],[/^✓ (\d+)\/(\d+) tasveer closing ke saath save$/,'✓ $1/$2 images saved with the closing'],
 [/^(\d+) entries add ho gayin ✓$/,'$1 entries added ✓'],[/^(\d+) closings restore ✓$/,'$1 closings restored ✓'],[/^(\d+) closings upload ✓$/,'$1 closings uploaded ✓'],
 [/^(\d+) restore ✓$/,'$1 restored ✓'],
 [/ · Login kiya/,' · Logged in'],[/ · Ghalat password/,' · Wrong password'],[/ · Nayi closing/,' · New closing'],[/ · Closing delete/,' · Closing deleted'],
 [/ · Closing lock/,' · Closing locked'],[/ · Closing unlock/,' · Closing unlocked'],[/ · Settings badli/,' · Settings changed'],[/ · Naya staff/,' · New staff'],
 [/ · Staff badla/,' · Staff edited'],[/ · Password badla/,' · Password changed'],[/ · Admin bana/,' · Admin created'],[/ · Slip\/screenshot lagaya/,' · Slip/screenshot added'],[/ · Tasveer hatai/,' · Image removed'],
 [/^(.+): (.+)$/,(m,a,b)=>EN[b]?a+': '+EN[b]:m]
];
function trText(v){
 const k=v.trim();if(!k)return v;
 if(EN[k]!==undefined)return v.replace(k,EN[k]);
 let o=v;for(const[r,x]of RULES)o=o.replace(r,x);return o;
}
const skip=n=>{const e=n.nodeType===1?n:n.parentElement;return !e||e.closest('[data-nt],script,style,pre,textarea')};
function tr(root){
 if(LANG!=='en'||!root)return;
 if(root.nodeType===3){if(!skip(root)){const t=trText(root.nodeValue);if(t!==root.nodeValue)root.nodeValue=t}return}
 if(root.nodeType!==1||skip(root))return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const list=[];while(n=w.nextNode())list.push(n);
 for(const x of list)tr(x);
 const els=root.querySelectorAll?[root,...root.querySelectorAll('[placeholder],[aria-label],option')]:[];
 for(const e of els){if(e.closest&&e.closest('[data-nt]'))continue;
  for(const a of['placeholder','aria-label']){const v=e.getAttribute&&e.getAttribute(a);if(v){const t=trText(v);if(t!==v)e.setAttribute(a,t)}}}
}
window.BR_tr=tr;
window.BR_t=s=>LANG==='en'?trText(s):s;
const mo=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')tr(m.target);else for(const x of m.addedNodes)tr(x)}});
const start=()=>{tr(document.body);mo.observe(document.body,{childList:true,subtree:true,characterData:true})};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
window.BR_setLang=l=>{try{localStorage.setItem('b6_lang',l)}catch(e){}location.reload()};
})();
