export const LANGS = {
    en: { name: "English", locale: "en-IN" },
    hi: { name: "हिन्दी", locale: "hi-IN" },
    te: { name: "తెలుగు", locale: "te-IN" }
};
const ORDER = ["en", "hi", "te"];

const S = {
    "doc.title": ["Mining Smart Monitor", "माइनिंग स्मार्ट मॉनिटर", "మైనింగ్ స్మార్ట్ మానిటర్"],
    "doc.search.title": ["Mine Search — Mining Smart Monitor", "खदान खोज — माइनिंग स्मार्ट मॉनिटर", "గని శోధన — మైనింగ్ స్మార్ట్ మానిటర్"],
    "brand.name": ["Mining Smart Monitor", "माइनिंग स्मार्ट मॉनिटर", "మైనింగ్ స్మార్ట్ మానిటర్"],
    "brand.sub": ["AI-Powered Real-Time Mine Safety", "एआई-संचालित रियल-टाइम खदान सुरक्षा", "AI ఆధారిత రియల్-టైమ్ గని భద్రత"],
    "brand.sub.search": ["Mine Search", "खदान खोज", "గని శోధన"],
    "footer": ["Mining Smart Monitor powered by TEAM LEADER", "माइनिंग स्मार्ट मॉनिटर — TEAM LEADER द्वारा संचालित", "మైనింగ్ స్మార్ట్ మానిటర్ — TEAM LEADER ద్వారా"],
    "lang.label": ["Language", "भाषा", "భాష"],
    "back.title": ["Open mine search", "खदान खोज खोलें", "గని శోధనను తెరవండి"],
    "sound.on": ["Alarm sound is on — click to mute", "अलार्म की आवाज़ चालू है — बंद करने के लिए दबाएँ", "అలారం శబ్దం ఆన్‌లో ఉంది — మ్యూట్ చేయడానికి నొక్కండి"],
    "sound.off": ["Alarm sound is muted — click to turn on", "अलार्म की आवाज़ बंद है — चालू करने के लिए दबाएँ", "అలారం శబ్దం మ్యూట్‌లో ఉంది — ఆన్ చేయడానికి నొక్కండి"],
    "theme.title": ["Toggle theme", "थीम बदलें", "థీమ్ మార్చండి"],

    "status.connecting": ["CONNECTING", "कनेक्ट हो रहा है", "కనెక్ట్ అవుతోంది"],
    "status.online": ["SYSTEM ONLINE", "सिस्टम ऑनलाइन", "సిస్టమ్ ఆన్‌లైన్"],
    "status.offline": ["SYSTEM OFFLINE", "सिस्टम ऑफ़लाइन", "సిస్టమ్ ఆఫ్‌లైన్"],
    "status.dberror": ["DATABASE ERROR", "डेटाबेस त्रुटि", "డేటాబేస్ లోపం"],

    "loc.title": ["Open location in Google Maps", "लोकेशन Google Maps में खोलें", "లొకేషన్‌ను Google Maps లో తెరవండి"],
    "loc.small": ["Mine Location", "खदान का स्थान", "గని ఉన్న స్థలం"],
    "loc.place": ["Aditya University, Surampalem, Kakinada, AP", "आदित्य विश्वविद्यालय, सुरमपालेम, काकीनाडा, आंध्र प्रदेश", "ఆదిత్య విశ్వవిద్యాలయం, సూరంపాలెం, కాకినాడ, ఆంధ్రప్రదేశ్"],
    "loc.go": ["View on Map ↗", "मैप पर देखें ↗", "మ్యాప్‌లో చూడండి ↗"],

    "hero.eyebrow": ["Overall Mine Status", "खदान की कुल स्थिति", "గని మొత్తం స్థితి"],
    "ai.badge": ["🤖 AI Assistant", "🤖 एआई सहायक", "🤖 AI సహాయకుడు"],
    "hero.msg.init": ["Today status is normal, best for Mining.", "आज की स्थिति सामान्य है, खनन के लिए बिल्कुल ठीक।", "ఈ రోజు పరిస్థితి సాధారణంగా ఉంది, తవ్వకానికి అనుకూలం."],
    "chip.gas.safe": ["🟢 GAS SAFE", "🟢 गैस सुरक्षित", "🟢 వాయువు సురక్షితం"],
    "chip.gas.warn": ["🚨 GAS WARNING", "🚨 गैस चेतावनी", "🚨 వాయువు హెచ్చరిక"],
    "chip.slide.safe": ["🟢 LANDSLIDE SAFE", "🟢 भूस्खलन का खतरा नहीं", "🟢 కొండచరియల ప్రమాదం లేదు"],
    "chip.slide.warn": ["🚨 LANDSLIDE WARNING", "🚨 भूस्खलन चेतावनी", "🚨 కొండచరియల హెచ్చరిక"],

    "temp.title": ["🌡️ Temperature", "🌡️ तापमान", "🌡️ ఉష్ణోగ్రత"],
    "hum.title": ["💧 Humidity", "💧 नमी", "💧 తేమ"],
    "gas.title": ["☣️ Toxic Gas", "☣️ ज़हरीली गैस", "☣️ విషపూరిత వాయువు"],
    "tag.waiting": ["WAITING", "प्रतीक्षा", "వేచి ఉంది"],
    "tag.normal": ["NORMAL", "सामान्य", "సాధారణం"],
    "tag.high": ["HIGH", "ज़्यादा", "ఎక్కువ"],
    "tag.critical": ["CRITICAL", "गंभीर", "తీవ్రం"],
    "tag.outofrange": ["OUT OF RANGE", "सीमा से बाहर", "పరిమితి దాటింది"],
    "tag.harmfulgas": ["⚠ HARMFUL GAS", "⚠ हानिकारक गैस", "⚠ హానికర వాయువు"],
    "tag.live": ["LIVE", "लाइव", "లైవ్"],
    "stat.min": ["MIN", "न्यूनतम", "కనిష్ఠ"],
    "stat.avg": ["AVG", "औसत", "సగటు"],
    "stat.max": ["MAX", "अधिकतम", "గరిష్ఠ"],
    "gas.unit": ["ppm / raw", "ppm / रॉ", "ppm / రా"],
    "thermo.cold": ["COLD", "ठंडा", "చల్లగా"],
    "thermo.cool": ["COOL", "सुहावना", "చల్లదనం"],
    "thermo.warm": ["WARM", "गुनगुना", "వెచ్చగా"],
    "thermo.hot": ["HOT", "गर्म", "వేడిగా"],
    "thermo.extreme": ["EXTREME", "अत्यधिक", "అతి తీవ్రం"],
    "tap.hint": ["🤖 Tap for AI advice ›", "🤖 एआई सलाह के लिए दबाएँ ›", "🤖 AI సలహా కోసం నొక్కండి ›"],
    "tap.aria": ["Open AI advice", "एआई सलाह खोलें", "AI సలహా తెరవండి"],

    "chart.env": ["📈 Temperature & Humidity", "📈 तापमान और नमी", "📈 ఉష్ణోగ్రత & తేమ"],
    "chart.gas": ["📊 Toxic Gas Trend", "📊 ज़हरीली गैस का रुझान", "📊 విషపూరిత వాయువు ధోరణి"],
    "chart.ground": ["📐 Ground Movement (ADXL345)", "📐 ज़मीन की हलचल (ADXL345)", "📐 భూమి కదలిక (ADXL345)"],
    "legend.temp": ["Temperature °C", "तापमान °C", "ఉష్ణోగ్రత °C"],
    "legend.hum": ["Humidity %", "नमी %", "తేమ %"],
    "legend.gas": ["Gas level", "गैस स्तर", "వాయువు స్థాయి"],
    "tilt.title": ["🎯 Tilt Indicator", "🎯 झुकाव संकेतक", "🎯 వంపు సూచిక"],
    "ground.safe": ["🟢 GROUND STABLE", "🟢 ज़मीन स्थिर", "🟢 భూమి స్థిరంగా ఉంది"],
    "ground.warn": ["🚨 LANDSLIDE DETECTED", "🚨 भूस्खलन का पता चला", "🚨 కొండచరియలు విరిగిపడుతున్నాయి"],

    "log.title": ["🧾 Event Log", "🧾 घटना लॉग", "🧾 ఈవెంట్ లాగ్"],
    "log.clear": ["Clear", "साफ़ करें", "తొలగించు"],
    "log.none": ["No events yet.", "अभी कोई घटना नहीं।", "ఇంకా ఏ సంఘటనలూ లేవు."],
    "last.label": ["Last Update:", "आखिरी अपडेट:", "చివరి అప్‌డేట్:"],
    "last.waiting": ["Waiting...", "प्रतीक्षा...", "వేచి ఉంది..."],
    "log.gasOn": ["🚨 Harmful gas detected", "🚨 हानिकारक गैस मिली", "🚨 హానికర వాయువు గుర్తించబడింది"],
    "log.gasOff": ["✅ Gas level back to normal", "✅ गैस का स्तर सामान्य हुआ", "✅ వాయువు స్థాయి మళ్లీ సాధారణమైంది"],
    "log.slideOn": ["🚨 Landslide / ground movement detected", "🚨 भूस्खलन / ज़मीन की हलचल का पता चला", "🚨 కొండచరియలు / భూమి కదలిక గుర్తించబడింది"],
    "log.slideOff": ["✅ Ground stable again", "✅ ज़मीन फिर स्थिर हुई", "✅ భూమి మళ్లీ స్థిరమైంది"],
    "log.earlier": ["(earlier)", "(पहले)", "(ఇంతకు ముందు)"],
    "log.online": ["✅ System back online", "✅ सिस्टम फिर ऑनलाइन हुआ", "✅ సిస్టమ్ మళ్లీ ఆన్‌లైన్ అయింది"],
    "log.offline": ["⚠️ System went offline", "⚠️ सिस्टम ऑफ़लाइन हो गया", "⚠️ సిస్టమ్ ఆఫ్‌లైన్ అయింది"],
    "log.dberror": ["Database error — check connection", "डेटाबेस त्रुटि — कनेक्शन जाँचें", "డేటాబేస్ లోపం — కనెక్షన్ తనిఖీ చేయండి"],
    "log.started": ["Dashboard started", "डैशबोर्ड शुरू हुआ", "డ్యాష్‌బోర్డ్ ప్రారంభమైంది"],
    "log.nohist": ["No stored history yet — charts will fill up live", "अभी कोई सहेजा इतिहास नहीं — चार्ट लाइव डेटा से भरेंगे", "ఇంకా నిల్వ చరిత్ర లేదు — చార్టులు లైవ్‌గా నిండుతాయి"],
    "log.histbad": ["History has no readable records (needs a timestamp on each one)", "इतिहास में पढ़ने लायक रिकॉर्ड नहीं हैं (हर रिकॉर्ड पर समय चाहिए)", "చరిత్రలో చదవగల రికార్డులు లేవు (ప్రతి రికార్డుకు సమయం కావాలి)"],
    "log.histfail": ["Couldn't load stored history — check database rules", "सहेजा इतिहास लोड नहीं हो सका — डेटाबेस नियम जाँचें", "నిల్వ చరిత్రను లోడ్ చేయలేకపోయాం — డేటాబేస్ నియమాలు తనిఖీ చేయండి"],
    "log.histloaded": ["📊 Loaded {n} earlier readings ({mins} min){old}", "📊 {n} पिछली रीडिंग लोड हुईं ({mins} मिनट){old}", "📊 {n} ముందటి రీడింగ్‌లు లోడ్ అయ్యాయి ({mins} నిమి){old}"],
    "log.histold": [" — newest is {ago} old", " — सबसे नई रीडिंग {ago} पुरानी है", " — కొత్తది {ago} క్రితంది"],

    "ago.less": ["less than a minute", "एक मिनट से कम", "ఒక నిమిషం కంటే తక్కువ"],
    "ago.min": ["{m} min", "{m} मिनट", "{m} నిమి"],
    "ago.hmin": ["{h} h {m} min", "{h} घंटे {m} मिनट", "{h} గం {m} నిమి"],
    "ago.ago": ["{x} ago", "{x} पहले", "{x} క్రితం"],

    "adv.badge": ["🤖 AI Advisor", "🤖 एआई सलाहकार", "🤖 AI సలహాదారు"],
    "adv.close": ["Close", "बंद करें", "మూసివేయండి"],
    "adv.todo": ["What I'd do", "मैं क्या करूँगा", "నేనైతే ఏం చేస్తాను"],
    "adv.foot": ["Updates live as readings change. This is general guidance — your site safety rules always come first.", "रीडिंग बदलने पर यह लाइव अपडेट होता है। यह सामान्य सलाह है — आपकी साइट के सुरक्षा नियम हमेशा पहले आते हैं।", "రీడింగ్‌లు మారినప్పుడు ఇది లైవ్‌గా అప్‌డేట్ అవుతుంది. ఇది సాధారణ మార్గదర్శకం — మీ సైట్ భద్రతా నియమాలే ముందు."],
    "adv.wait": ["Waiting for the first sensor reading…", "पहली सेंसर रीडिंग की प्रतीक्षा है…", "మొదటి సెన్సార్ రీడింగ్ కోసం వేచి ఉన్నాం…"],

    "f.now": ["Right now", "अभी", "ఇప్పుడు"],
    "f.highlow": ["High or low?", "ज़्यादा या कम?", "ఎక్కువా తక్కువా?"],
    "f.heatlimit": ["Heat-stress limit", "गर्मी की सीमा", "వేడి ఒత్తిడి పరిమితి"],
    "f.trend": ["Trend", "रुझान", "ధోరణి"],
    "f.range": ["Range seen today", "आज की सीमा", "ఈ రోజు కనిపించిన పరిధి"],
    "f.feels": ["Ground feels", "ज़मीन कैसी है", "నేల ఎలా ఉంది"],
    "f.limit": ["Limit", "सीमा", "పరిమితి"],
    "f.reading": ["Reading", "रीडिंग", "రీడింగ్"],
    "f.harmful": ["Harmful level", "हानिकारक स्तर", "హానికర స్థాయి"],
    "f.lastgas": ["Last gas alert", "आखिरी गैस अलर्ट", "చివరి వాయువు హెచ్చరిక"],
    "f.tiltnow": ["Tilt now", "अभी का झुकाव", "ఇప్పటి వంపు"],
    "f.leaning": ["Bubble leaning", "बबल का झुकाव", "బుడగ వాలు"],
    "f.ground": ["Ground", "ज़मीन", "భూమి"],
    "f.tilttrend": ["Tilt trend", "झुकाव का रुझान", "వంపు ధోరణి"],
    "f.vibration": ["Vibration", "कंपन", "కంపనం"],
    "f.axes": ["Axes (g)", "अक्ष (g)", "అక్షాలు (g)"],
    "f.lastslide": ["Last landslide alert", "आखिरी भूस्खलन अलर्ट", "చివరి కొండచరియల హెచ్చరిక"],
    "f.limitgap.high": ["{d}% above the {lim}% upper limit", "{lim}% की ऊपरी सीमा से {d}% ज़्यादा", "{lim}% గరిష్ఠ పరిమితి కంటే {d}% ఎక్కువ"],
    "f.limitgap.low": ["{d}% below the {lim}% lower limit", "{lim}% की निचली सीमा से {d}% कम", "{lim}% కనిష్ఠ పరిమితి కంటే {d}% తక్కువ"],
    "f.limitgap.range": ["Safe range is {lo}–{hi}%", "सुरक्षित सीमा {lo}–{hi}% है", "సురక్షిత పరిధి {lo}–{hi}%"],
    "f.heatgap.below": ["{d}°C below the {lim}°C heat-stress limit", "{lim}°C की गर्मी-सीमा से {d}°C कम", "{lim}°C వేడి పరిమితి కంటే {d}°C తక్కువ"],
    "f.heatgap.above": ["{d}°C above the {lim}°C heat-stress limit", "{lim}°C की गर्मी-सीमा से {d}°C ज़्यादा", "{lim}°C వేడి పరిమితి కంటే {d}°C ఎక్కువ"],
    "f.gaslimit": ["{lim} (you're at {pct}%)", "{lim} (आप {pct}% पर हैं)", "{lim} (మీరు {pct}% వద్ద ఉన్నారు)"],
    "f.none10": ["None in the last 10 min", "पिछले 10 मिनट में कोई नहीं", "గత 10 నిమిషాల్లో ఏదీ లేదు"],
    "f.noneslide": ["None seen on this device", "इस डिवाइस पर कोई नहीं दिखा", "ఈ పరికరంలో ఏదీ కనిపించలేదు"],
    "f.vib.yes": ["Noticeable", "महसूस होता है", "గమనించదగినది"],
    "f.vib.no": ["Calm", "शांत", "ప్రశాంతం"],

    "trend.learning": ["still learning…", "अभी सीख रहा है…", "ఇంకా నేర్చుకుంటోంది…"],
    "trend.steady": ["steady", "स्थिर", "స్థిరంగా"],
    "trend.rising": ["rising ~{v}{u} per min", "हर मिनट ~{v}{u} बढ़ रहा है", "నిమిషానికి ~{v}{u} పెరుగుతోంది"],
    "trend.falling": ["falling ~{v}{u} per min", "हर मिनट ~{v}{u} घट रहा है", "నిమిషానికి ~{v}{u} తగ్గుతోంది"],

    "title.safe": ["ALL SYSTEMS SAFE", "सभी सिस्टम सुरक्षित", "అన్ని వ్యవస్థలు సురక్షితం"],
    "title.slide": ["DANGER — LANDSLIDE", "खतरा — भूस्खलन", "ప్రమాదం — కొండచరియలు"],
    "title.gas": ["DANGER — TOXIC GAS", "खतरा — ज़हरीली गैस", "ప్రమాదం — విషపూరిత వాయువు"],
    "title.tempcrit": ["DANGER — EXTREME HEAT", "खतरा — भीषण गर्मी", "ప్రమాదం — అతి తీవ్రమైన వేడి"],
    "title.gasrecent": ["CAUTION — RECENT GAS LEAK", "सावधान — हाल ही में गैस रिसाव", "జాగ్రత్త — ఇటీవల వాయువు లీక్"],
    "title.sliderecent": ["CAUTION — RECENT LANDSLIDE", "सावधान — हाल ही में भूस्खलन", "జాగ్రత్త — ఇటీవల కొండచరియలు"],
    "title.check": ["CAUTION — CHECK CONDITIONS", "सावधान — हालात जाँचें", "జాగ్రత్త — పరిస్థితులను తనిఖీ చేయండి"],
    "title.near": ["CAUTION — NEARING LIMITS", "सावधान — सीमा के करीब", "జాగ్రత్త — పరిమితికి దగ్గరగా"],

    "a.gasrecent": [
        ["A gas alert cleared {m} ago. Readings look normal now, but gas can linger in pockets — keep the fans running and re-enter carefully.", "Gas was flagged {m} ago and has settled. Give it a little longer and check ventilation before sending a full crew back."],
        ["गैस का अलर्ट {m} पहले खत्म हुआ। रीडिंग अब सामान्य दिख रही है, लेकिन गैस कोनों में रुकी रह सकती है — पंखे चलते रखें और सावधानी से वापस जाएँ।", "{m} पहले गैस का अलर्ट आया था और अब शांत है। थोड़ा और रुकें और पूरी टीम को भेजने से पहले वेंटिलेशन जाँच लें।"],
        ["వాయువు హెచ్చరిక {m} క్రితం ముగిసింది. రీడింగ్‌లు ఇప్పుడు సాధారణంగా ఉన్నాయి, కానీ వాయువు మూలల్లో ఉండిపోవచ్చు — ఫ్యాన్లు నడుస్తూ ఉంచి జాగ్రత్తగా లోపలికి వెళ్లండి.", "{m} క్రితం వాయువు హెచ్చరిక వచ్చి ఇప్పుడు తగ్గింది. కొంచెం ఆగి, మొత్తం బృందాన్ని పంపే ముందు వెంటిలేషన్ తనిఖీ చేయండి."]
    ],
    "a.sliderecent": [
        ["A landslide alert was raised {m} ago and has cleared. The slope can still be loose — have it inspected before crews go back.", "Ground movement was detected {m} ago. It's quiet now, but stay away from loose walls until someone has checked the area."],
        ["{m} पहले भूस्खलन का अलर्ट आया था और अब खत्म हो गया है। ढलान अभी भी ढीली हो सकती है — टीम के लौटने से पहले उसकी जाँच करवाएँ।", "{m} पहले ज़मीन की हलचल पकड़ी गई थी। अभी शांत है, लेकिन जब तक कोई जगह की जाँच न कर ले, ढीली दीवारों से दूर रहें।"],
        ["{m} క్రితం కొండచరియల హెచ్చరిక వచ్చి ఇప్పుడు ముగిసింది. వాలు ఇంకా వదులుగా ఉండవచ్చు — సిబ్బంది తిరిగి వెళ్లే ముందు తనిఖీ చేయించండి.", "{m} క్రితం భూమి కదలిక గుర్తించబడింది. ఇప్పుడు ప్రశాంతంగా ఉంది, కానీ ఎవరైనా ఆ ప్రాంతాన్ని తనిఖీ చేసే వరకు వదులైన గోడలకు దూరంగా ఉండండి."]
    ],
    "a.slide": [
        ["The ground is moving — please evacuate the area now and stop all mining work.", "Ground movement detected. Get everyone out of the danger zone right away and don't go back until it's inspected."],
        ["ज़मीन खिसक रही है — कृपया अभी इलाका खाली करें और सारा खनन काम रोक दें।", "ज़मीन की हलचल पकड़ी गई है। सबको तुरंत खतरे वाले क्षेत्र से बाहर निकालें और जाँच होने तक वापस न जाएँ।"],
        ["నేల కదులుతోంది — దయచేసి వెంటనే ఆ ప్రాంతాన్ని ఖాళీ చేసి తవ్వకం పనులన్నీ ఆపండి.", "భూమి కదలిక గుర్తించబడింది. అందరినీ వెంటనే ప్రమాద ప్రాంతం నుండి బయటకు తీసుకురండి, తనిఖీ అయ్యే వరకు తిరిగి వెళ్లకండి."]
    ],
    "a.gas": [
        ["Toxic gas has crossed the safe limit (reading {g}). Don't go in — ventilate the area and move people out.", "Harmful gas detected at {g}. It's not safe to work here — evacuate and get fresh air flowing before anyone returns."],
        ["ज़हरीली गैस सुरक्षित सीमा पार कर चुकी है (रीडिंग {g})। अंदर न जाएँ — जगह में हवा चलाएँ और लोगों को बाहर निकालें।", "{g} पर हानिकारक गैस मिली है। यहाँ काम करना सुरक्षित नहीं है — बाहर निकलें और किसी के लौटने से पहले ताज़ी हवा चलाएँ।"],
        ["విషపూరిత వాయువు సురక్షిత పరిమితిని దాటింది (రీడింగ్ {g}). లోపలికి వెళ్లకండి — ప్రాంతానికి గాలి అందించి ప్రజలను బయటకు తీసుకురండి.", "{g} వద్ద హానికర వాయువు గుర్తించబడింది. ఇక్కడ పని చేయడం సురక్షితం కాదు — బయటకు రండి, ఎవరైనా తిరిగి వెళ్లే ముందు స్వచ్ఛమైన గాలి వచ్చేలా చూడండి."]
    ],
    "a.tempcrit": [
        ["It's {t}°C down there — dangerously hot. Heat stroke is a real risk, so pull workers out and cool the area.", "{t}°C is far above the safe limit. Stop work, get people to cool air and water immediately."],
        ["वहाँ {t}°C है — खतरनाक रूप से गर्म। लू लगने का असली खतरा है, इसलिए मज़दूरों को बाहर निकालें और जगह को ठंडा करें।", "{t}°C सुरक्षित सीमा से बहुत ऊपर है। काम रोकें, लोगों को तुरंत ठंडी हवा और पानी तक पहुँचाएँ।"],
        ["అక్కడ {t}°C ఉంది — ప్రమాదకరమైన వేడి. వడదెబ్బ తగిలే నిజమైన ప్రమాదం ఉంది, కార్మికులను బయటకు తీసుకువచ్చి ప్రాంతాన్ని చల్లబరచండి.", "{t}°C సురక్షిత పరిమితి కంటే చాలా ఎక్కువ. పని ఆపి, ప్రజలను వెంటనే చల్లని గాలి, నీటి దగ్గరకు తీసుకెళ్లండి."]
    ],
    "a.temphigh": [
        ["Temperature is {t}°C, above the {lim}°C safe limit. Heat exhaustion is possible — take rest breaks and drink water.", "It's getting too hot ({t}°C). Please slow down, hydrate, and improve ventilation."],
        ["तापमान {t}°C है, जो {lim}°C की सुरक्षित सीमा से ऊपर है। गर्मी से थकावट हो सकती है — आराम करें और पानी पिएँ।", "बहुत गर्मी हो रही है ({t}°C)। कृपया धीरे काम करें, पानी पिएँ और वेंटिलेशन बेहतर करें।"],
        ["ఉష్ణోగ్రత {t}°C, {lim}°C సురక్షిత పరిమితి కంటే ఎక్కువ. వేడి అలసట రావచ్చు — విశ్రాంతి తీసుకుని నీళ్లు తాగండి.", "చాలా వేడిగా ఉంది ({t}°C). దయచేసి నెమ్మదిగా పని చేయండి, నీళ్లు తాగండి, వెంటిలేషన్ మెరుగుపరచండి."]
    ],
    "a.tempnear": [
        ["Temperature is {t}°C — close to the {lim}°C heat-stress limit. Keep drinking water and watch for dizziness or tiredness.", "It's warming up ({t}°C), only {gap}°C below the heat-stress limit. Good time to check airflow."],
        ["तापमान {t}°C है — {lim}°C की गर्मी-सीमा के करीब। पानी पीते रहें और चक्कर या थकान पर नज़र रखें।", "गर्मी बढ़ रही है ({t}°C), गर्मी-सीमा से सिर्फ़ {gap}°C कम। हवा के बहाव की जाँच का अच्छा समय है।"],
        ["ఉష్ణోగ్రత {t}°C — {lim}°C వేడి పరిమితికి దగ్గరగా ఉంది. నీళ్లు తాగుతూ ఉండండి, తల తిరగడం లేదా అలసట ఉందేమో గమనించండి.", "వేడి పెరుగుతోంది ({t}°C), వేడి పరిమితి కంటే కేవలం {gap}°C తక్కువ. గాలి ప్రసరణ తనిఖీ చేయడానికి మంచి సమయం."]
    ],
    "a.humhigh": [
        ["Humidity is {h}% — too damp. Slippery surfaces, mould and breathing discomfort are likely, so improve ventilation.", "The air is very humid ({h}%). It can make heat feel worse and floors slippery — please be careful."],
        ["नमी {h}% है — बहुत ज़्यादा। फिसलन, फफूंद और साँस में परेशानी हो सकती है, इसलिए वेंटिलेशन बेहतर करें।", "हवा बहुत नम है ({h}%)। इससे गर्मी ज़्यादा लगती है और फ़र्श फिसलन भरे हो जाते हैं — कृपया सावधान रहें।"],
        ["తేమ {h}% — చాలా ఎక్కువ. జారే నేల, బూజు, శ్వాస ఇబ్బంది రావచ్చు, కాబట్టి వెంటిలేషన్ మెరుగుపరచండి.", "గాలి చాలా తేమగా ఉంది ({h}%). దీనివల్ల వేడి ఎక్కువగా అనిపిస్తుంది, నేల జారుతుంది — దయచేసి జాగ్రత్త."]
    ],
    "a.humnearhigh": [
        ["Humidity is {h}%, getting close to the {lim}% harmful level. The air will feel heavy — check that ventilation is working.", "It's getting damp ({h}%), {gap}% below the limit. Not harmful yet, but keep an eye on it."],
        ["नमी {h}% है, {lim}% के हानिकारक स्तर के करीब पहुँच रही है। हवा भारी लगेगी — देखें कि वेंटिलेशन चल रहा है।", "नमी बढ़ रही है ({h}%), सीमा से {gap}% कम। अभी हानिकारक नहीं है, पर नज़र रखें।"],
        ["తేమ {h}%, {lim}% హానికర స్థాయికి దగ్గరవుతోంది. గాలి బరువుగా అనిపిస్తుంది — వెంటిలేషన్ పనిచేస్తోందో చూడండి.", "తేమ పెరుగుతోంది ({h}%), పరిమితి కంటే {gap}% తక్కువ. ఇంకా హానికరం కాదు, కానీ గమనిస్తూ ఉండండి."]
    ],
    "a.humlow": [
        ["Humidity is only {h}% — the air is very dry. Dust, dry throat and eye irritation are likely; wear a mask and drink water.", "Very dry air ({h}%). Dust will hang around longer, so use dust protection."],
        ["नमी सिर्फ़ {h}% है — हवा बहुत सूखी है। धूल, गला सूखना और आँखों में जलन हो सकती है; मास्क पहनें और पानी पिएँ।", "हवा बहुत सूखी है ({h}%)। धूल देर तक हवा में रहेगी, इसलिए धूल से बचाव का इस्तेमाल करें।"],
        ["తేమ కేవలం {h}% — గాలి చాలా పొడిగా ఉంది. దుమ్ము, గొంతు పొడిబారడం, కళ్లలో మంట రావచ్చు; మాస్క్ ధరించి నీళ్లు తాగండి.", "గాలి చాలా పొడిగా ఉంది ({h}%). దుమ్ము ఎక్కువసేపు గాలిలో ఉంటుంది, కాబట్టి దుమ్ము రక్షణ వాడండి."]
    ],
    "a.humnearlow": [
        ["Humidity is {h}% and dropping towards the harmful dry level ({lim}%). Keep water handy and watch the dust.", "The air is getting dry ({h}%). Nothing harmful yet, but dust and throat irritation may start soon."],
        ["नमी {h}% है और हानिकारक सूखे स्तर ({lim}%) की ओर घट रही है। पानी पास रखें और धूल पर नज़र रखें।", "हवा सूख रही है ({h}%)। अभी कुछ हानिकारक नहीं, पर जल्द ही धूल और गले में जलन शुरू हो सकती है।"],
        ["తేమ {h}% ఉండి హానికరమైన పొడి స్థాయి ({lim}%) వైపు తగ్గుతోంది. నీళ్లు దగ్గర ఉంచుకోండి, దుమ్మును గమనించండి.", "గాలి పొడిబారుతోంది ({h}%). ఇంకా హానికరం కాదు, కానీ త్వరలో దుమ్ము, గొంతు చికాకు మొదలవ్వచ్చు."]
    ],
    "a.gasnear": [
        ["Gas reading is {g}, about {pct}% of the harmful level. Not dangerous yet, but please check ventilation now.", "Gas is creeping up ({g}). It's still under the limit, but I'd get the fans checked before it climbs further."],
        ["गैस रीडिंग {g} है, हानिकारक स्तर का लगभग {pct}%। अभी खतरनाक नहीं, पर कृपया अभी वेंटिलेशन जाँचें।", "गैस धीरे-धीरे बढ़ रही है ({g})। अभी सीमा से नीचे है, पर और बढ़ने से पहले मैं पंखे जँचवा लूँगा।"],
        ["వాయువు రీడింగ్ {g}, హానికర స్థాయిలో సుమారు {pct}%. ఇంకా ప్రమాదకరం కాదు, కానీ దయచేసి ఇప్పుడే వెంటిలేషన్ తనిఖీ చేయండి.", "వాయువు నెమ్మదిగా పెరుగుతోంది ({g}). ఇంకా పరిమితి కింద ఉంది, కానీ ఇంకా పెరగక ముందే ఫ్యాన్లు తనిఖీ చేయిస్తాను."]
    ],
    "a.ground": [
        ["I'm picking up small vibrations in the ground. No landslide yet, but keep an eye on the slope.", "The ground is a little restless right now. Stay alert and avoid standing near loose walls."],
        ["मुझे ज़मीन में हल्का कंपन महसूस हो रहा है। अभी भूस्खलन नहीं है, पर ढलान पर नज़र रखें।", "ज़मीन अभी थोड़ी बेचैन है। सतर्क रहें और ढीली दीवारों के पास खड़े न हों।"],
        ["నేలలో చిన్న కంపనాలను గమనిస్తున్నాను. ఇంకా కొండచరియలు లేవు, కానీ వాలును గమనిస్తూ ఉండండి.", "నేల ఇప్పుడు కొంచెం అస్థిరంగా ఉంది. అప్రమత్తంగా ఉండండి, వదులైన గోడల దగ్గర నిలబడకండి."]
    ],
    "a.trend.temp": ["Temperature is rising about {rate}°C per minute — at this rate it reaches the {lim}°C limit in around {m} min.", "तापमान हर मिनट लगभग {rate}°C बढ़ रहा है — इसी रफ़्तार से यह लगभग {m} मिनट में {lim}°C की सीमा तक पहुँच जाएगा।", "ఉష్ణోగ్రత నిమిషానికి సుమారు {rate}°C పెరుగుతోంది — ఈ వేగంతో సుమారు {m} నిమిషాల్లో {lim}°C పరిమితికి చేరుతుంది."],
    "a.trend.hum": ["Humidity is climbing about {rate}% per minute and could hit the {lim}% limit in around {m} min.", "नमी हर मिनट लगभग {rate}% बढ़ रही है और लगभग {m} मिनट में {lim}% की सीमा छू सकती है।", "తేమ నిమిషానికి సుమారు {rate}% పెరుగుతోంది, సుమారు {m} నిమిషాల్లో {lim}% పరిమితిని తాకవచ్చు."],
    "a.trend.gas": ["Gas is rising steadily and could reach the harmful level in about {m} min if nothing changes. Please ventilate.", "गैस लगातार बढ़ रही है और कुछ न बदला तो लगभग {m} मिनट में हानिकारक स्तर तक पहुँच सकती है। कृपया वेंटिलेशन करें।", "వాయువు స్థిరంగా పెరుగుతోంది, ఏమీ మారకపోతే సుమారు {m} నిమిషాల్లో హానికర స్థాయికి చేరవచ్చు. దయచేసి గాలి ప్రసరణ చేయండి."],
    "a.ok": [
        ["All clear — {t}°C, {h}% humidity, clean air and steady ground. Good conditions for mining today.", "Everything looks calm: {t}°C with {h}% humidity and no gas or ground movement. You're good to work.", "Conditions are comfortable right now ({t}°C, {h}% humidity). I'll let you know if anything starts drifting."],
        ["सब ठीक है — {t}°C, {h}% नमी, साफ़ हवा और स्थिर ज़मीन। आज खनन के लिए अच्छे हालात हैं।", "सब कुछ शांत है: {t}°C, {h}% नमी, न गैस न ज़मीन की हलचल। आप काम कर सकते हैं।", "अभी हालात आरामदायक हैं ({t}°C, {h}% नमी)। कुछ भी बिगड़ने लगे तो मैं बता दूँगा।"],
        ["అంతా సవ్యంగా ఉంది — {t}°C, {h}% తేమ, స్వచ్ఛమైన గాలి, స్థిరమైన నేల. ఈ రోజు తవ్వకానికి మంచి పరిస్థితులు.", "అంతా ప్రశాంతంగా ఉంది: {t}°C, {h}% తేమ, వాయువు లేదా నేల కదలిక లేదు. మీరు పని చేయవచ్చు.", "ప్రస్తుతం పరిస్థితులు సౌకర్యంగా ఉన్నాయి ({t}°C, {h}% తేమ). ఏదైనా మారడం మొదలైతే చెబుతాను."]
    ],
    "fine.temp": ["{t}°C — comfortable", "{t}°C — आरामदायक", "{t}°C — సౌకర్యంగా"],
    "fine.hum": ["{h}% humidity — comfortable", "{h}% नमी — आरामदायक", "{h}% తేమ — సౌకర్యంగా"],
    "fine.air": ["Air quality — clean", "हवा की गुणवत्ता — साफ़", "గాలి నాణ్యత — స్వచ్ఛం"],
    "fine.ground": ["Ground — stable", "ज़मीन — स्थिर", "భూమి — స్థిరం"],

    "n.gas": ["toxic gas", "ज़हरीली गैस", "విషపూరిత వాయువు"],
    "n.slide": ["landslide", "भूस्खलन", "కొండచరియలు"],
    "n.heatx": ["extreme heat", "भीषण गर्मी", "అతి తీవ్రమైన వేడి"],
    "n.heat": ["high temperature", "ज़्यादा तापमान", "అధిక ఉష్ణోగ్రత"],
    "n.and": [" and ", " और ", " మరియు "],
    "tamper.title.one": ["READING IS BEING SPOOFED — {what} WARNING", "रीडिंग से छेड़छाड़ हो रही है — {what} चेतावनी", "రీడింగ్‌ను నకిలీ చేస్తున్నారు — {what} హెచ్చరిక"],
    "tamper.title.many": ["READINGS ARE BEING SPOOFED — {what} WARNINGS", "रीडिंग से छेड़छाड़ हो रही है — {what} चेतावनियाँ", "రీడింగ్‌లను నకిలీ చేస్తున్నారు — {what} హెచ్చరికలు"],
    "tamper.head.one": ["Someone is trying to manipulate the readings, so the {what} warning may be false. Please verify once. ", "कोई रीडिंग से छेड़छाड़ करने की कोशिश कर रहा है, इसलिए {what} की चेतावनी झूठी हो सकती है। कृपया एक बार जाँच लें। ", "ఎవరో రీడింగ్‌లను మార్చడానికి ప్రయత్నిస్తున్నారు, కాబట్టి {what} హెచ్చరిక తప్పు కావచ్చు. దయచేసి ఒకసారి నిర్ధారించుకోండి. "],
    "tamper.head.many": ["Someone is trying to manipulate the readings, so the {what} warnings may be false. Please verify once. ", "कोई रीडिंग से छेड़छाड़ करने की कोशिश कर रहा है, इसलिए {what} की चेतावनियाँ झूठी हो सकती हैं। कृपया एक बार जाँच लें। ", "ఎవరో రీడింగ్‌లను మార్చడానికి ప్రయత్నిస్తున్నారు, కాబట్టి {what} హెచ్చరికలు తప్పు కావచ్చు. దయచేసి ఒకసారి నిర్ధారించుకోండి. "],
    "tamper.safe": ["All the other readings are safe.", "बाकी सभी रीडिंग सुरक्षित हैं।", "మిగతా రీడింగ్‌లన్నీ సురక్షితంగా ఉన్నాయి."],
    "tamper.other": ["Other readings also need attention, so please check those as well.", "दूसरी रीडिंग पर भी ध्यान देने की ज़रूरत है, इसलिए उन्हें भी जाँचें।", "మిగతా రీడింగ్‌లపై కూడా శ్రద్ధ అవసరం, దయచేసి వాటినీ తనిఖీ చేయండి."],
    "tamper.chip.one": ["Command {code} received — the {what} reading may be spoofed", "कमांड {code} मिला — {what} की रीडिंग नकली हो सकती है", "కమాండ్ {code} వచ్చింది — {what} రీడింగ్ నకిలీ కావచ్చు"],
    "tamper.chip.many": ["Command {code} received — the {what} readings may be spoofed", "कमांड {code} मिला — {what} की रीडिंग नकली हो सकती हैं", "కమాండ్ {code} వచ్చింది — {what} రీడింగ్‌లు నకిలీ కావచ్చు"],
    "tamper.log": ["🕵️ Spoofed reading suspected (command {code}) — someone may be manipulating the readings. Please verify once.", "🕵️ रीडिंग नकली होने का शक (कमांड {code}) — कोई रीडिंग से छेड़छाड़ कर सकता है। कृपया एक बार जाँच लें।", "🕵️ రీడింగ్ నకిలీ అయి ఉండవచ్చు (కమాండ్ {code}) — ఎవరో రీడింగ్‌లను మార్చుతుండవచ్చు. దయచేసి ఒకసారి నిర్ధారించుకోండి."],

    "off.title": ["SYSTEM OFFLINE — LAST KNOWN STATUS", "सिस्टम ऑफ़लाइन — आखिरी ज्ञात स्थिति", "సిస్టమ్ ఆఫ్‌లైన్ — చివరిగా తెలిసిన స్థితి"],
    "off.head": ["No new data for {ago} — the device may be off or out of range. Last known: {last}", "{ago} से कोई नया डेटा नहीं — डिवाइस बंद या रेंज से बाहर हो सकता है। आखिरी स्थिति: {last}", "{ago} నుండి కొత్త డేటా లేదు — పరికరం ఆఫ్‌లో ఉండవచ్చు లేదా పరిధి దాటి ఉండవచ్చు. చివరి స్థితి: {last}"],
    "off.chip": ["Trends and predictions use the {n} stored readings up to {time}", "रुझान और अनुमान {time} तक की {n} सहेजी रीडिंग पर आधारित हैं", "ధోరణులు, అంచనాలు {time} వరకు నిల్వ ఉన్న {n} రీడింగ్‌లపై ఆధారపడ్డాయి"],
    "log.ai": ["🤖 {text}", "🤖 {text}", "🤖 {text}"],

    "adv.temp.title": ["Temperature", "तापमान", "ఉష్ణోగ్రత"],
    "t.crit.word": ["TOO HOT", "बहुत गर्म", "చాలా వేడి"],
    "t.crit.hl": ["High — dangerous", "ज़्यादा — खतरनाक", "ఎక్కువ — ప్రమాదకరం"],
    "t.crit.head": ["{t}°C is dangerously hot. Heat stroke becomes a real risk at this level.", "{t}°C खतरनाक रूप से गर्म है। इस स्तर पर लू लगने का असली खतरा होता है।", "{t}°C ప్రమాదకరమైన వేడి. ఈ స్థాయిలో వడదెబ్బ తగిలే నిజమైన ప్రమాదం ఉంది."],
    "t.crit.1": ["Stop work and move everyone into cooler, ventilated air.", "काम रोकें और सबको ठंडी, हवादार जगह पर ले जाएँ।", "పని ఆపి అందరినీ చల్లని, గాలి వచ్చే చోటికి తీసుకెళ్లండి."],
    "t.crit.2": ["Give water (and ORS / electrolytes if you have them) — small sips, often.", "पानी दें (और हो तो ORS / इलेक्ट्रोलाइट) — थोड़ा-थोड़ा, बार-बार।", "నీళ్లు (ఉంటే ORS / ఎలక్ట్రోలైట్లు) ఇవ్వండి — కొద్ది కొద్దిగా, తరచుగా."],
    "t.crit.3": ["Cool anyone who feels unwell with a wet cloth on the neck and wrists.", "जिसकी तबीयत ठीक न लगे उसकी गर्दन और कलाई पर गीला कपड़ा रखकर ठंडक दें।", "ఎవరికైనా అస్వస్థంగా ఉంటే మెడ, మణికట్టుపై తడి గుడ్డ వేసి చల్లబరచండి."],
    "t.crit.4": ["Confusion, fainting, or hot dry skin with no sweating = heat stroke. Call for emergency help.", "भ्रम, बेहोशी, या गर्म सूखी त्वचा और पसीना न आना = लू लगना। आपातकालीन मदद बुलाएँ।", "గందరగోళం, స్పృహ తప్పడం, లేదా చెమట లేకుండా వేడి పొడి చర్మం = వడదెబ్బ. అత్యవసర సహాయం పిలవండి."],
    "t.high.word": ["HIGH", "ज़्यादा", "ఎక్కువ"],
    "t.high.hl": ["High", "ज़्यादा", "ఎక్కువ"],
    "t.high.head": ["{t}°C is above the safe limit. Heat exhaustion is possible, so work slower and take breaks.", "{t}°C सुरक्षित सीमा से ऊपर है। गर्मी से थकावट हो सकती है, इसलिए धीरे काम करें और आराम करें।", "{t}°C సురక్షిత పరిమితి కంటే ఎక్కువ. వేడి అలసట రావచ్చు, కాబట్టి నెమ్మదిగా పని చేసి విరామాలు తీసుకోండి."],
    "t.high.1": ["Be hydrated: a cup of water every 15 minutes, even if you don't feel thirsty.", "पानी पीते रहें: प्यास न लगे तब भी हर 15 मिनट में एक कप पानी।", "నీళ్లు తాగుతూ ఉండండి: దాహం వేయకపోయినా ప్రతి 15 నిమిషాలకు ఒక కప్పు నీళ్లు."],
    "t.high.2": ["Rest in cooler air for 10 minutes every half hour.", "हर आधे घंटे में 10 मिनट ठंडी हवा में आराम करें।", "ప్రతి అరగంటకు 10 నిమిషాలు చల్లని గాలిలో విశ్రాంతి తీసుకోండి."],
    "t.high.3": ["Work in pairs and watch each other for dizziness, cramps or confusion.", "जोड़ी में काम करें और एक-दूसरे में चक्कर, ऐंठन या भ्रम पर नज़र रखें।", "జంటగా పని చేయండి, ఒకరినొకరు గమనించండి — తల తిరగడం, తిమ్మిరి, గందరగోళం ఉందేమో."],
    "t.high.4": ["No jacket — wear light, breathable clothing and loosen anything tight.", "जैकेट नहीं — हल्के, हवादार कपड़े पहनें और कसे कपड़े ढीले करें।", "జాకెట్ వద్దు — తేలికైన, గాలి ఆడే బట్టలు వేసుకోండి, బిగుతుగా ఉన్నవి వదులు చేయండి."],
    "t.near.word": ["GETTING HOT", "गर्मी बढ़ रही है", "వేడెక్కుతోంది"],
    "t.near.hl": ["High side", "ज़्यादा की ओर", "ఎక్కువ వైపు"],
    "t.near.head": ["{t}°C — it's getting hot, only {gap}°C away from the heat-stress limit.", "{t}°C — गर्मी बढ़ रही है, गर्मी-सीमा से सिर्फ़ {gap}°C दूर।", "{t}°C — వేడెక్కుతోంది, వేడి పరిమితికి కేవలం {gap}°C దూరం."],
    "t.near.1": ["Be hydrated: sip water every 20 minutes.", "पानी पीते रहें: हर 20 मिनट में कुछ घूँट।", "నీళ్లు తాగుతూ ఉండండి: ప్రతి 20 నిమిషాలకు కొన్ని గుక్కలు."],
    "t.near.2": ["No jacket needed — light clothes are better.", "जैकेट की ज़रूरत नहीं — हल्के कपड़े बेहतर हैं।", "జాకెట్ అవసరం లేదు — తేలికైన బట్టలు మంచివి."],
    "t.near.3": ["Check that fans and airflow are working.", "देखें कि पंखे और हवा का बहाव ठीक चल रहे हैं।", "ఫ్యాన్లు, గాలి ప్రసరణ పనిచేస్తున్నాయో చూడండి."],
    "t.near.4": ["Headache, heavy sweating or tiredness? Take a break in cooler air.", "सिरदर्द, बहुत पसीना या थकान? ठंडी हवा में थोड़ा आराम करें।", "తలనొప్పి, ఎక్కువ చెమట లేదా అలసటగా ఉందా? చల్లని గాలిలో విరామం తీసుకోండి."],
    "t.warm.word": ["WARM", "गुनगुना", "వెచ్చగా"],
    "t.warm.hl": ["Slightly warm", "थोड़ा गर्म", "కొద్దిగా వెచ్చగా"],
    "t.warm.head": ["{t}°C is warm but fine for mining.", "{t}°C गर्म है पर खनन के लिए ठीक है।", "{t}°C వెచ్చగా ఉంది కానీ తవ్వకానికి పర్వాలేదు."],
    "t.warm.1": ["Drink water regularly so you don't dry out.", "नियमित पानी पिएँ ताकि शरीर में पानी की कमी न हो।", "శరీరం పొడిబారకుండా క్రమం తప్పకుండా నీళ్లు తాగండి."],
    "t.warm.2": ["Light clothing is enough — no jacket needed.", "हल्के कपड़े काफ़ी हैं — जैकेट की ज़रूरत नहीं।", "తేలికైన బట్టలు చాలు — జాకెట్ అవసరం లేదు."],
    "t.ok.word": ["COMFORTABLE", "आरामदायक", "సౌకర్యంగా"],
    "t.ok.hl": ["Just right", "बिल्कुल ठीक", "సరిగ్గా ఉంది"],
    "t.ok.head": ["{t}°C is comfortable — neither too hot nor too cold.", "{t}°C आरामदायक है — न ज़्यादा गर्म, न ज़्यादा ठंडा।", "{t}°C సౌకర్యంగా ఉంది — మరీ వేడి కాదు, మరీ చల్లన కాదు."],
    "t.ok.1": ["No special gear needed for temperature.", "तापमान के लिए किसी खास सामान की ज़रूरत नहीं।", "ఉష్ణోగ్రత కోసం ప్రత్యేక సామాగ్రి అవసరం లేదు."],
    "t.ok.2": ["Normal water breaks are enough.", "सामान्य अंतराल पर पानी पीना काफ़ी है।", "మామూలుగా నీళ్లు తాగే విరామాలు చాలు."],
    "t.cool.word": ["COOL", "सुहावना", "చల్లదనం"],
    "t.cool.hl": ["Low — a bit cool", "कम — थोड़ा ठंडा", "తక్కువ — కొద్దిగా చల్లగా"],
    "t.cool.head": ["{t}°C is on the cool side.", "{t}°C थोड़ा ठंडा है।", "{t}°C కొంచెం చల్లగా ఉంది."],
    "t.cool.1": ["Carry a light jacket — it will feel chilly when you stop moving.", "हल्का जैकेट साथ रखें — रुकने पर ठंड लगेगी।", "తేలికైన జాకెట్ తీసుకెళ్లండి — కదలిక ఆపినప్పుడు చలిగా అనిపిస్తుంది."],
    "t.cool.2": ["Warm up your muscles before heavy lifting.", "भारी सामान उठाने से पहले मांसपेशियों को गरम कर लें।", "బరువు ఎత్తే ముందు కండరాలను వేడెక్కించండి."],
    "t.cold.word": ["COLD", "ठंडा", "చల్లగా"],
    "t.cold.hl": ["Low — cold", "कम — ठंडा", "తక్కువ — చలిగా"],
    "t.cold.head": ["{t}°C is properly cold down there.", "{t}°C वहाँ सचमुच ठंड है।", "{t}°C అక్కడ నిజంగా చలిగా ఉంది."],
    "t.cold.1": ["Wear a warm jacket and carry gloves.", "गर्म जैकेट पहनें और दस्ताने साथ रखें।", "వెచ్చని జాకెట్ వేసుకొని చేతి తొడుగులు తీసుకెళ్లండి."],
    "t.cold.2": ["Keep hands covered — numb fingers make tools slip.", "हाथ ढककर रखें — सुन्न उँगलियों से औज़ार फिसल जाते हैं।", "చేతులు కప్పి ఉంచండి — మొద్దుబారిన వేళ్లతో పనిముట్లు జారతాయి."],
    "t.cold.3": ["Warm drinks help; don't sit still for long periods.", "गर्म पेय मदद करते हैं; लंबे समय तक एक जगह स्थिर न बैठें।", "వేడి పానీయాలు సహాయపడతాయి; ఎక్కువసేపు కదలకుండా కూర్చోకండి."],
    "t.humid.extra": ["The air is also humid, so sweat won't dry easily — it will feel hotter than the number says. Drink a little extra.", "हवा में नमी भी है, इसलिए पसीना आसानी से नहीं सूखेगा — गर्मी आँकड़े से ज़्यादा लगेगी। थोड़ा ज़्यादा पानी पिएँ।", "గాలి తేమగా కూడా ఉంది, కాబట్టి చెమట తేలిగ్గా ఆరదు — సంఖ్య కంటే వేడిగా అనిపిస్తుంది. కొంచెం ఎక్కువ నీళ్లు తాగండి."],

    "adv.hum.title": ["Humidity", "नमी", "తేమ"],
    "h.vhigh.word": ["TOO HUMID", "बहुत नम", "చాలా తేమ"],
    "h.vhigh.hl": ["High", "ज़्यादा", "ఎక్కువ"],
    "h.vhigh.surf": ["Wet — slippery", "गीली — फिसलन", "తడి — జారుడు"],
    "h.vhigh.head": ["{h}% humidity is very high. Rock and floors can get slick and condensation builds up.", "{h}% नमी बहुत ज़्यादा है। चट्टान और फ़र्श चिकने हो सकते हैं और भाप की बूँदें जमती हैं।", "{h}% తేమ చాలా ఎక్కువ. రాళ్లు, నేల జారుడుగా మారతాయి, నీటి బిందువులు పేరుకుంటాయి."],
    "h.vhigh.1": ["Wear boots with good grip and walk, don't rush — surfaces will be slippery.", "अच्छी पकड़ वाले जूते पहनें और दौड़ें नहीं, चलें — सतह फिसलन भरी होगी।", "మంచి పట్టు ఉన్న బూట్లు వేసుకోండి, పరిగెత్తకుండా నడవండి — నేల జారుడుగా ఉంటుంది."],
    "h.vhigh.2": ["Use handrails and avoid steep wet ramps or ladders.", "हैंडरेल पकड़ें और गीली खड़ी ढलानों या सीढ़ियों से बचें।", "చేతి పట్టీలు వాడండి, తడిగా ఉన్న నిటారు ర్యాంపులు, నిచ్చెనలు మానండి."],
    "h.vhigh.3": ["Check the fans and ventilation — damp air needs moving out.", "पंखे और वेंटिलेशन जाँचें — नम हवा को बाहर निकालना ज़रूरी है।", "ఫ్యాన్లు, వెంటిలేషన్ తనిఖీ చేయండి — తేమ గాలిని బయటకు పంపాలి."],
    "h.vhigh.4": ["Keep electrical equipment covered and dry.", "बिजली के उपकरण ढककर और सूखे रखें।", "విద్యుత్ పరికరాలను కప్పి, పొడిగా ఉంచండి."],
    "h.high.word": ["HUMID", "नम", "తేమగా"],
    "h.high.hl": ["High side", "ज़्यादा की ओर", "ఎక్కువ వైపు"],
    "h.high.surf": ["Damp — can be slippery", "नम — फिसलन हो सकती है", "తడిగా — జారవచ్చు"],
    "h.high.head": ["{h}% humidity — damp air, {gap}% below the harmful level.", "{h}% नमी — नम हवा, हानिकारक स्तर से {gap}% कम।", "{h}% తేమ — తేమ గాలి, హానికర స్థాయి కంటే {gap}% తక్కువ."],
    "h.high.1": ["Watch your footing — wet patches can be slippery.", "पैर संभालकर रखें — गीली जगहें फिसलन भरी हो सकती हैं।", "అడుగులు జాగ్రత్తగా వేయండి — తడి చోట్లు జారవచ్చు."],
    "h.high.2": ["Drink a bit more water; sweat doesn't dry easily in humid air.", "थोड़ा ज़्यादा पानी पिएँ; नम हवा में पसीना आसानी से नहीं सूखता।", "కొంచెం ఎక్కువ నీళ్లు తాగండి; తేమ గాలిలో చెమట తేలిగ్గా ఆరదు."],
    "h.high.3": ["Make sure ventilation is running.", "सुनिश्चित करें कि वेंटिलेशन चल रहा है।", "వెంటిలేషన్ నడుస్తోందని నిర్ధారించుకోండి."],
    "h.ok.word": ["COMFORTABLE", "आरामदायक", "సౌకర్యంగా"],
    "h.ok.hl": ["Just right", "बिल्कुल ठीक", "సరిగ్గా ఉంది"],
    "h.ok.surf": ["Normal", "सामान्य", "సాధారణం"],
    "h.ok.head": ["{h}% humidity is comfortable — not too dry, not too damp.", "{h}% नमी आरामदायक है — न बहुत सूखी, न बहुत नम।", "{h}% తేమ సౌకర్యంగా ఉంది — మరీ పొడి కాదు, మరీ తడి కాదు."],
    "h.ok.1": ["Nothing special needed. Surfaces should be normal underfoot.", "कुछ खास करने की ज़रूरत नहीं। सतह पैरों के नीचे सामान्य होनी चाहिए।", "ప్రత్యేకంగా ఏమీ అవసరం లేదు. నేల మామూలుగా ఉండాలి."],
    "h.dry.word": ["GETTING DRY", "सूख रही है", "పొడిబారుతోంది"],
    "h.dry.hl": ["Low side", "कम की ओर", "తక్కువ వైపు"],
    "h.dry.surf": ["Dry — dusty", "सूखी — धूल भरी", "పొడి — దుమ్ముగా"],
    "h.dry.head": ["{h}% humidity — the air is getting dry, close to the {lim}% harmful level.", "{h}% नमी — हवा सूख रही है, {lim}% के हानिकारक स्तर के करीब।", "{h}% తేమ — గాలి పొడిబారుతోంది, {lim}% హానికర స్థాయికి దగ్గరగా."],
    "h.dry.1": ["Wear a dust mask — dry air keeps dust floating longer.", "डस्ट मास्क पहनें — सूखी हवा में धूल देर तक तैरती है।", "దుమ్ము మాస్క్ ధరించండి — పొడి గాలిలో దుమ్ము ఎక్కువసేపు తేలుతుంది."],
    "h.dry.2": ["Drink water to keep your throat and nose from drying out.", "गला और नाक सूखने से बचाने के लिए पानी पिएँ।", "గొంతు, ముక్కు పొడిబారకుండా నీళ్లు తాగండి."],
    "h.dry.3": ["Wet down dusty areas where it is safe to do so.", "जहाँ सुरक्षित हो, धूल वाली जगहों पर पानी छिड़कें।", "సురక్షితమైన చోట దుమ్ము ఉన్న ప్రాంతాలపై నీళ్లు చల్లండి."],
    "h.vdry.word": ["TOO DRY", "बहुत सूखी", "చాలా పొడి"],
    "h.vdry.hl": ["Low", "कम", "తక్కువ"],
    "h.vdry.surf": ["Very dry — dusty", "बहुत सूखी — धूल भरी", "చాలా పొడి — దుమ్ముగా"],
    "h.vdry.head": ["{h}% humidity is very low. Expect lots of dust, a dry throat and irritated eyes.", "{h}% नमी बहुत कम है। खूब धूल, सूखा गला और आँखों में जलन की उम्मीद रखें।", "{h}% తేమ చాలా తక్కువ. ఎక్కువ దుమ్ము, పొడి గొంతు, కళ్ల చికాకు ఉంటాయి."],
    "h.vdry.1": ["Wear a dust mask or respirator, and use eye protection.", "डस्ट मास्क या रेस्पिरेटर पहनें और आँखों की सुरक्षा का इस्तेमाल करें।", "దుమ్ము మాస్క్ లేదా రెస్పిరేటర్ ధరించండి, కళ్లకు రక్షణ వాడండి."],
    "h.vdry.2": ["Drink water often and take breaks away from the dustiest areas.", "बार-बार पानी पिएँ और सबसे धूल भरी जगहों से दूर आराम करें।", "తరచుగా నీళ్లు తాగండి, ఎక్కువ దుమ్ము ఉన్న చోట్ల నుండి దూరంగా విరామం తీసుకోండి."],
    "h.vdry.3": ["Spray water on dusty surfaces to keep dust down.", "धूल दबाने के लिए धूल भरी सतहों पर पानी छिड़कें।", "దుమ్ము అణచడానికి దుమ్ము ఉన్న ఉపరితలాలపై నీళ్లు చల్లండి."],
    "h.vdry.4": ["Eyes burning or coughing? Step out for fresh air.", "आँखों में जलन या खाँसी? बाहर ताज़ी हवा में जाएँ।", "కళ్లు మండుతున్నాయా లేదా దగ్గు వస్తోందా? స్వచ్ఛమైన గాలి కోసం బయటకు వెళ్లండి."],

    "adv.gas.title": ["Toxic Gas", "ज़हरीली गैस", "విషపూరిత వాయువు"],
    "g.leak.word": ["GAS LEAK", "गैस रिसाव", "వాయువు లీక్"],
    "g.leak.hl": ["Too high — harmful", "बहुत ज़्यादा — हानिकारक", "చాలా ఎక్కువ — హానికరం"],
    "g.leak.head": ["Gas reading {g} is over the harmful level{on}. Treat it as a gas leak.", "गैस रीडिंग {g} हानिकारक स्तर से ऊपर है{on}। इसे गैस रिसाव मानें।", "వాయువు రీడింగ్ {g} హానికర స్థాయి కంటే ఎక్కువ{on}. దీన్ని వాయువు లీక్‌గా భావించండి."],
    "g.leak.on": [", flagged for {ago} now", " — अब {ago} से चेतावनी चालू है", ", ఇప్పుడు {ago} నుండి హెచ్చరిక ఉంది"],
    "g.leak.1": ["Leave the area and go to fresh air — move away from the source.", "इलाका छोड़ें और ताज़ी हवा में जाएँ — स्रोत से दूर हटें।", "ఆ ప్రాంతం వదిలి స్వచ్ఛమైన గాలిలోకి వెళ్లండి — మూలానికి దూరంగా వెళ్లండి."],
    "g.leak.2": ["No flames, no sparks: switch off non-essential equipment only if it is safe to reach.", "कोई लौ या चिंगारी नहीं: गैर-ज़रूरी उपकरण तभी बंद करें जब वहाँ पहुँचना सुरक्षित हो।", "మంటలు, నిప్పురవ్వలు వద్దు: చేరుకోవడం సురక్షితమైతేనే అనవసరమైన పరికరాలను ఆపండి."],
    "g.leak.3": ["Start ventilation and keep the escape route clear.", "वेंटिलेशन चालू करें और बाहर निकलने का रास्ता खाली रखें।", "వెంటిలేషన్ ప్రారంభించి, తప్పించుకునే మార్గాన్ని ఖాళీగా ఉంచండి."],
    "g.leak.4": ["Don't go back in without gas clearance or breathing apparatus.", "गैस क्लीयरेंस या साँस लेने के उपकरण के बिना वापस अंदर न जाएँ।", "వాయువు అనుమతి లేదా శ్వాస పరికరం లేకుండా తిరిగి లోపలికి వెళ్లకండి."],
    "g.leak.5": ["Tell your supervisor and count everyone out.", "अपने सुपरवाइज़र को बताएँ और गिनकर देखें कि सब बाहर हैं।", "మీ సూపర్‌వైజర్‌కు చెప్పి, అందరూ బయటకు వచ్చారో లెక్కించండి."],
    "g.rec.word": ["RECENT LEAK", "हाल का रिसाव", "ఇటీవలి లీక్"],
    "g.rec.hl": ["Back to normal — for now", "सामान्य — फ़िलहाल", "సాధారణం — ప్రస్తుతానికి"],
    "g.rec.head": ["The gas alarm cleared {ago} ago. The reading is {g} now, but gas can linger in corners and low spots.", "गैस अलार्म {ago} पहले बंद हुआ। रीडिंग अब {g} है, पर गैस कोनों और निचली जगहों में रुकी रह सकती है।", "వాయువు అలారం {ago} క్రితం ఆగింది. రీడింగ్ ఇప్పుడు {g}, కానీ వాయువు మూలల్లో, లోతైన చోట్ల ఉండిపోవచ్చు."],
    "g.rec.1": ["Keep the fans running before and after people go back.", "लोगों के लौटने से पहले और बाद में पंखे चलते रखें।", "ప్రజలు తిరిగి వెళ్లే ముందు, తర్వాత కూడా ఫ్యాన్లు నడుస్తూ ఉంచండి."],
    "g.rec.2": ["Re-check the reading near where the leak was before a full crew re-enters.", "पूरी टीम के दोबारा जाने से पहले रिसाव वाली जगह के पास रीडिंग फिर जाँचें।", "మొత్తం బృందం లోపలికి వెళ్లే ముందు లీక్ అయిన చోట రీడింగ్‌ను మళ్లీ తనిఖీ చేయండి."],
    "g.rec.3": ["Headache, dizziness, nausea or a strange smell? Get out and report it.", "सिरदर्द, चक्कर, मतली या अजीब गंध? बाहर निकलें और बताएँ।", "తలనొప్పి, తల తిరగడం, వికారం లేదా వింత వాసన? బయటకు వచ్చి తెలియజేయండి."],
    "g.rec.4": ["Find out where the gas came from so it doesn't happen again.", "पता करें कि गैस कहाँ से आई ताकि दोबारा न हो।", "మళ్లీ జరగకుండా వాయువు ఎక్కడి నుండి వచ్చిందో కనుక్కోండి."],
    "g.near.word": ["GETTING HIGH", "बढ़ रही है", "పెరుగుతోంది"],
    "g.near.hl": ["High side", "ज़्यादा की ओर", "ఎక్కువ వైపు"],
    "g.near.head": ["Gas is at {g} — about {pct}% of the harmful level, {left} points to go.", "गैस {g} पर है — हानिकारक स्तर का लगभग {pct}%, सीमा तक {left} अंक बाकी।", "వాయువు {g} వద్ద ఉంది — హానికర స్థాయిలో సుమారు {pct}%, పరిమితికి ఇంకా {left} పాయింట్లు."],
    "g.near.1": ["Check that ventilation fans are on and the airflow is clear.", "देखें कि वेंटिलेशन पंखे चालू हैं और हवा का रास्ता साफ़ है।", "వెంటిలేషన్ ఫ్యాన్లు ఆన్‌లో ఉన్నాయో, గాలి మార్గం ఖాళీగా ఉందో చూడండి."],
    "g.near.2": ["Know your nearest exit and keep the path free.", "अपना सबसे नज़दीकी निकास जानें और रास्ता खाली रखें।", "మీకు దగ్గరి నిష్క్రమణ మార్గం తెలుసుకుని, దారిని ఖాళీగా ఉంచండి."],
    "g.near.3": ["Headache, dizziness or burning eyes/throat? Move to fresh air.", "सिरदर्द, चक्कर या आँखों/गले में जलन? ताज़ी हवा में जाएँ।", "తలనొప్పి, తల తిరగడం లేదా కళ్లు/గొంతులో మంట? స్వచ్ఛమైన గాలిలోకి వెళ్లండి."],
    "g.near.4": ["Keep an eye on this reading — it is heading towards the limit.", "इस रीडिंग पर नज़र रखें — यह सीमा की ओर बढ़ रही है।", "ఈ రీడింగ్‌ను గమనిస్తూ ఉండండి — ఇది పరిమితి వైపు వెళ్తోంది."],
    "g.ok.word": ["CLEAN", "साफ़", "స్వచ్ఛం"],
    "g.ok.hl": ["Low — good", "कम — अच्छा", "తక్కువ — మంచిది"],
    "g.ok.head": ["Gas reading {g} is well under the harmful level (about {pct}%). The air is clean.", "गैस रीडिंग {g} हानिकारक स्तर से काफ़ी नीचे है (लगभग {pct}%)। हवा साफ़ है।", "వాయువు రీడింగ్ {g} హానికర స్థాయి కంటే చాలా తక్కువ (సుమారు {pct}%). గాలి స్వచ్ఛంగా ఉంది."],
    "g.ok.1": ["No action needed — safe to work.", "कुछ करने की ज़रूरत नहीं — काम करना सुरक्षित है।", "ఏ చర్యా అవసరం లేదు — పని చేయడం సురక్షితం."],
    "g.ok.2": ["Routine: keep ventilation running as normal.", "रोज़ की तरह वेंटिलेशन चालू रखें।", "మామూలుగా వెంటిలేషన్ నడుస్తూ ఉంచండి."],

    "adv.ground.title": ["Tilt Indicator", "झुकाव संकेतक", "వంపు సూచిక"],
    "dir.centre": ["Centred (level)", "बीच में (समतल)", "మధ్యలో (సమతలం)"],
    "dir.0": ["right", "दाएँ", "కుడి"],
    "dir.1": ["upper-right", "ऊपर-दाएँ", "పై-కుడి"],
    "dir.2": ["up", "ऊपर", "పైకి"],
    "dir.3": ["upper-left", "ऊपर-बाएँ", "పై-ఎడమ"],
    "dir.4": ["left", "बाएँ", "ఎడమ"],
    "dir.5": ["lower-left", "नीचे-बाएँ", "కింది-ఎడమ"],
    "dir.6": ["down", "नीचे", "కిందికి"],
    "dir.7": ["lower-right", "नीचे-दाएँ", "కింది-కుడి"],
    "s.slide.word": ["LANDSLIDE", "भूस्खलन", "కొండచరియలు"],
    "s.slide.hl": ["Moving — dangerous", "हिल रही है — खतरनाक", "కదులుతోంది — ప్రమాదకరం"],
    "s.slide.head": ["The ground is moving{on}. The sensor reads a {ts}° tilt and is flagging a landslide.", "ज़मीन खिसक रही है{on}। सेंसर {ts}° का झुकाव दिखा रहा है और भूस्खलन का संकेत दे रहा है।", "నేల కదులుతోంది{on}. సెన్సార్ {ts}° వంపును చూపిస్తూ కొండచరియలను సూచిస్తోంది."],
    "s.slide.on": [" — the landslide alert has been on for {ago}", " — भूस्खलन का अलर्ट {ago} से चालू है", " — కొండచరియల హెచ్చరిక {ago} నుండి ఉంది"],
    "s.slide.1": ["Move away from the slope and from loose walls right now — go to open, flat ground.", "अभी ढलान और ढीली दीवारों से दूर हटें — खुली, समतल ज़मीन पर जाएँ।", "ఇప్పుడే వాలు, వదులైన గోడల నుండి దూరంగా వెళ్లండి — ఖాళీగా ఉన్న సమతల నేలకు వెళ్లండి."],
    "s.slide.2": ["Stop all mining work and switch off machinery in the area if it is safe to do so.", "सारा खनन काम रोकें और सुरक्षित हो तो उस जगह की मशीनें बंद करें।", "తవ్వకం పనులన్నీ ఆపి, సురక్షితమైతే ఆ ప్రాంతంలోని యంత్రాలను ఆపండి."],
    "s.slide.3": ["Warn everyone nearby and count heads at the assembly point.", "आसपास सबको चेताएँ और जमा होने की जगह पर गिनती करें।", "చుట్టుపక్కల అందరినీ హెచ్చరించి, సమావేశ స్థలంలో లెక్క చూడండి."],
    "s.slide.4": ["Nobody goes back in until the slope has been inspected and cleared.", "जब तक ढलान की जाँच और मंज़ूरी न हो जाए, कोई वापस अंदर नहीं जाएगा।", "వాలును తనిఖీ చేసి అనుమతించే వరకు ఎవరూ తిరిగి లోపలికి వెళ్లకూడదు."],
    "s.rec.word": ["RECENT LANDSLIDE", "हाल का भूस्खलन", "ఇటీవలి కొండచరియలు"],
    "s.rec.hl": ["Calm now — but recent movement", "अभी शांत — पर हाल में हलचल हुई", "ఇప్పుడు ప్రశాంతం — కానీ ఇటీవల కదలిక జరిగింది"],
    "s.rec.head": ["A landslide alert cleared {ago} ago. The ground looks steady now ({ts}° tilt), but slopes can keep shifting after a slide.", "भूस्खलन का अलर्ट {ago} पहले खत्म हुआ। ज़मीन अब स्थिर दिख रही है ({ts}° झुकाव), पर भूस्खलन के बाद ढलानें खिसकती रह सकती हैं।", "కొండచరియల హెచ్చరిక {ago} క్రితం ముగిసింది. నేల ఇప్పుడు స్థిరంగా ఉంది ({ts}° వంపు), కానీ జారిన తర్వాత వాలులు కదులుతూనే ఉండవచ్చు."],
    "s.rec.1": ["Have the slope inspected for fresh cracks or loose rock before a full crew goes back.", "पूरी टीम के लौटने से पहले ढलान में नई दरारें या ढीली चट्टानें देखने के लिए जाँच करवाएँ।", "మొత్తం బృందం తిరిగి వెళ్లే ముందు వాలులో కొత్త పగుళ్లు, వదులైన రాళ్లు ఉన్నాయేమో తనిఖీ చేయించండి."],
    "s.rec.2": ["Stay away from the base of walls and overhangs until it has been checked.", "जाँच होने तक दीवारों के आधार और बाहर निकले हिस्सों से दूर रहें।", "తనిఖీ అయ్యే వరకు గోడల అడుగు భాగం, వేలాడే రాళ్ల దగ్గరకు వెళ్లకండి."],
    "s.rec.3": ["Keep watching this tilt reading — if it starts changing again, leave the area.", "इस झुकाव रीडिंग पर नज़र रखें — दोबारा बदलने लगे तो जगह छोड़ दें।", "ఈ వంపు రీడింగ్‌ను గమనిస్తూ ఉండండి — మళ్లీ మారడం మొదలైతే ఆ ప్రాంతం వదలండి."],
    "s.rec.4": ["Report what you see to your supervisor.", "जो दिखे उसकी जानकारी अपने सुपरवाइज़र को दें।", "మీరు చూసినదాన్ని మీ సూపర్‌వైజర్‌కు తెలియజేయండి."],
    "s.vib.word": ["VIBRATING", "कंपन हो रहा है", "కంపిస్తోంది"],
    "s.vib.hl": ["Restless ground", "बेचैन ज़मीन", "అస్థిరమైన నేల"],
    "s.vib.head": ["The ground is vibrating more than normal ({j} g between readings). There is no landslide alert yet, so keep a close eye on it.", "ज़मीन सामान्य से ज़्यादा काँप रही है (रीडिंग के बीच {j} g)। अभी भूस्खलन का अलर्ट नहीं है, फिर भी करीब से नज़र रखें।", "నేల మామూలు కంటే ఎక్కువగా కంపిస్తోంది (రీడింగ్‌ల మధ్య {j} g). ఇంకా కొండచరియల హెచ్చరిక లేదు, అయినా దగ్గరగా గమనించండి."],
    "s.vib.1": ["Check whether blasting or heavy machinery nearby is causing it — that would explain the shaking.", "देखें कि पास में ब्लास्टिंग या भारी मशीनें इसकी वजह तो नहीं — तब कंपन समझ आएगा।", "దగ్గరలో బ్లాస్టింగ్ లేదా భారీ యంత్రాలు కారణమా చూడండి — అప్పుడు కంపనం అర్థమవుతుంది."],
    "s.vib.2": ["If nothing explains it, treat it as ground movement and keep away from loose walls.", "अगर कोई वजह न मिले तो इसे ज़मीन की हलचल मानें और ढीली दीवारों से दूर रहें।", "ఏ కారణమూ లేకపోతే దీన్ని భూమి కదలికగా భావించి వదులైన గోడలకు దూరంగా ఉండండి."],
    "s.vib.3": ["Know your exit route and keep it clear.", "बाहर निकलने का रास्ता जानें और उसे खाली रखें।", "మీ నిష్క్రమణ మార్గం తెలుసుకుని ఖాళీగా ఉంచండి."],
    "s.vib.4": ["Watch this reading — a steady rise in tilt together with vibration is a warning sign.", "इस रीडिंग पर नज़र रखें — कंपन के साथ झुकाव का लगातार बढ़ना चेतावनी का संकेत है।", "ఈ రీడింగ్‌ను గమనించండి — కంపనంతో పాటు వంపు స్థిరంగా పెరగడం హెచ్చరిక సంకేతం."],
    "s.shift.word": ["SHIFTING", "खिसक रही है", "కదులుతోంది"],
    "s.shift.hl": ["Tilt is changing", "झुकाव बदल रहा है", "వంపు మారుతోంది"],
    "s.shift.head": ["The tilt is changing by about {r}° per minute (now {ts}°). The slope may be creeping even though no alarm has been raised.", "झुकाव हर मिनट लगभग {r}° बदल रहा है (अभी {ts}°)। कोई अलार्म न बजा हो, फिर भी ढलान धीरे-धीरे खिसक रही हो सकती है।", "వంపు నిమిషానికి సుమారు {r}° మారుతోంది (ఇప్పుడు {ts}°). అలారం మోగకపోయినా వాలు నెమ్మదిగా జారుతూ ఉండవచ్చు."],
    "s.shift.1": ["Stay away from the slope until someone has had a look at it.", "जब तक कोई ढलान को देख न ले, उससे दूर रहें।", "ఎవరైనా వాలును పరిశీలించే వరకు దాని నుండి దూరంగా ఉండండి."],
    "s.shift.2": ["Look for new cracks, loose stones or small rock falls near the sensor.", "सेंसर के पास नई दरारें, ढीले पत्थर या छोटे पत्थर गिरने के निशान देखें।", "సెన్సార్ దగ్గర కొత్త పగుళ్లు, వదులైన రాళ్లు, చిన్న రాళ్లు పడటం ఉందేమో చూడండి."],
    "s.shift.3": ["Tell your supervisor — slow ground movement is easy to miss.", "अपने सुपरवाइज़र को बताएँ — धीमी ज़मीनी हलचल आसानी से छूट जाती है।", "మీ సూపర్‌వైజర్‌కు చెప్పండి — నెమ్మదిగా జరిగే నేల కదలికను పట్టుకోవడం కష్టం."],
    "s.steep.word": ["STEEP TILT", "ज़्यादा झुकाव", "ఎక్కువ వంపు"],
    "s.steep.hl": ["Leaning a lot", "काफ़ी झुका हुआ", "చాలా వాలి ఉంది"],
    "s.steep.head": ["The sensor is leaning {ts}° from upright. It isn't changing, so this may just be how it was mounted — but it's worth a check.", "सेंसर सीधी स्थिति से {ts}° झुका है। यह बदल नहीं रहा, इसलिए हो सकता है कि इसे ऐसे ही लगाया गया हो — फिर भी जाँचना अच्छा रहेगा।", "సెన్సార్ నిలువు స్థితి నుండి {ts}° వాలి ఉంది. ఇది మారడం లేదు, కాబట్టి అమర్చినప్పటి నుండే అలా ఉండవచ్చు — అయినా ఒకసారి చూడటం మంచిది."],
    "s.steep.1": ["Check that the sensor is firmly fixed and hasn't slipped or been knocked.", "देखें कि सेंसर मज़बूती से लगा है और खिसका या टकराया नहीं है।", "సెన్సార్ గట్టిగా బిగించి ఉందా, జారలేదా లేదా తగలలేదా చూడండి."],
    "s.steep.2": ["Look at the ground around it for cracks or settling.", "इसके आसपास की ज़मीन में दरारें या धँसाव देखें।", "దాని చుట్టూ ఉన్న నేలలో పగుళ్లు లేదా కుంగడం ఉందేమో చూడండి."],
    "s.steep.3": ["If it was moved, note the new position so the readings stay meaningful.", "अगर इसे हिलाया गया हो तो नई जगह नोट करें ताकि रीडिंग का मतलब बना रहे।", "దాన్ని కదిలించి ఉంటే కొత్త స్థానాన్ని నమోదు చేయండి, అప్పుడు రీడింగ్‌లకు అర్థం ఉంటుంది."],
    "s.ok.word": ["STABLE", "स्थिर", "స్థిరం"],
    "s.ok.hl": ["Steady", "स्थिर", "స్థిరంగా"],
    "s.ok.head.flat": ["The ground is steady and the sensor is sitting level ({ts}° tilt).", "ज़मीन स्थिर है और सेंसर समतल बैठा है ({ts}° झुकाव)।", "నేల స్థిరంగా ఉంది, సెన్సార్ సమతలంగా ఉంది ({ts}° వంపు)."],
    "s.ok.head.lean": ["The sensor leans {ts}° towards the {dir} but isn't changing noticeably, so the ground is steady. If it wasn't mounted perfectly flat, this is normal.", "सेंसर {dir} की ओर {ts}° झुका है पर साफ़ तौर पर बदल नहीं रहा, इसलिए ज़मीन स्थिर है। अगर इसे पूरी तरह समतल नहीं लगाया गया था तो यह सामान्य है।", "సెన్సార్ {dir} వైపు {ts}° వాలి ఉంది కానీ గమనించదగినంతగా మారడం లేదు, కాబట్టి నేల స్థిరంగా ఉంది. పూర్తిగా సమతలంగా అమర్చకపోతే ఇది సాధారణమే."],
    "s.ok.1": ["No sign of ground movement — safe to work.", "ज़मीन की हलचल का कोई संकेत नहीं — काम करना सुरक्षित है।", "భూమి కదలిక సంకేతాలు లేవు — పని చేయడం సురక్షితం."],
    "s.ok.2": ["During your rounds, keep an eye out for new cracks or loose rock.", "अपने चक्कर के दौरान नई दरारों या ढीली चट्टानों पर नज़र रखें।", "మీ తనిఖీల సమయంలో కొత్త పగుళ్లు, వదులైన రాళ్లపై కన్నేసి ఉంచండి."],

    "s.eyebrow": ["Find a mine", "खदान खोजें", "గనిని కనుగొనండి"],
    "s.h": ["Search your mine", "अपनी खदान खोजें", "మీ గనిని వెతకండి"],
    "s.sub": ["Start typing the mine ID or name — registered mines show up instantly.", "खदान की ID या नाम लिखना शुरू करें — पंजीकृत खदानें तुरंत दिखती हैं।", "గని ID లేదా పేరు టైప్ చేయడం మొదలుపెట్టండి — నమోదైన గనులు వెంటనే కనిపిస్తాయి."],
    "s.placeholder": ["Start typing mine ID or name…", "खदान की ID या नाम लिखें…", "గని ID లేదా పేరు టైప్ చేయండి…"],
    "s.aria": ["Mine ID or name", "खदान की ID या नाम", "గని ID లేదా పేరు"],
    "s.button": ["Search", "खोजें", "వెతుకు"],
    "s.notreg": ["Not registered in the Mining server", "माइनिंग सर्वर में पंजीकृत नहीं है", "మైనింగ్ సర్వర్‌లో నమోదు కాలేదు"],
    "s.notfound": ["“{q}” was not found.", "“{q}” नहीं मिला।", "“{q}” కనుగొనబడలేదు."]
};

export function getLang() {
    try {
        const saved = localStorage.getItem("msm_lang");
        if (saved && LANGS[saved]) return saved;
    } catch { /* storage blocked */ }
    const guess = (navigator.language || "en").slice(0, 2).toLowerCase();
    return LANGS[guess] ? guess : "en";
}

export const lang = getLang();
export const locale = LANGS[lang].locale;
const idx = ORDER.indexOf(lang);

const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] !== undefined ? vars[k] : m));

export function t(key, vars) {
    const e = S[key];
    if (!e) return key;
    const v = e[idx] ?? e[0];
    return fill(Array.isArray(v) ? v[0] : v, vars);
}
export function tv(key, vars) {
    const e = S[key];
    if (!e) return [key];
    const v = e[idx] ?? e[0];
    return (Array.isArray(v) ? v : [v]).map((s) => fill(s, vars));
}

export function applyStatic(root = document) {
    document.documentElement.lang = lang;
    root.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = t(el.dataset.i18nTitle); });
    root.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    root.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
}

export function initLangSelect() {
    const sel = document.getElementById("langSelect");
    if (!sel) return;
    sel.innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("");
    sel.value = lang;
    sel.addEventListener("change", () => {
        try { localStorage.setItem("msm_lang", sel.value); } catch { /* ignore */ }
        location.reload();      // everything (texts, log, charts) is rebuilt in the new language
    });
}
