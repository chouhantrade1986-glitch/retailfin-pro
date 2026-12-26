# नया AI शुरू करने का तैयार संदेश (Copy-Paste Prompt)

नया AI शुरू करने से पहले पक्का करें कि पुराने AI की सत्र बंद है (एक समय पर सिर्फ एक AI काम करे)।

फिर नए AI को यह पूरा संदेश कॉपी करके भेज दें:

---

इस प्रोजेक्ट पर काम करने के लिए सबसे पहले ये कड़े नियम मानो (इनके कुछ हिस्से Git hooks से जबरदस्ती लागू हैं — तोड़ने पर कमिट/पुश अपने-आप रुक जाएगा):

1. तुम्हारा एकमात्र मास्टर फ़ोल्डर है: `C:\Users\Lenovo E530\Documents\fintech-website` — सिर्फ इसी फ़ोल्डर में काम करो। Electro Mart / Electronic-Store या किसी भी अन्य फ़ोल्डर को कभी नहीं छूना है।
2. पहले इन कमांडों को चलाओ:
   - `cd /d "C:\Users\Lenovo E530\Documents\fintech-website"`
   - `git config core.hooksPath .githooks`
   - `git pull --ff-only origin main`
3. अब इसी फ़ोल्डर की `AGENTS.md` और `PROJECT-STATUS.md` पूरी ध्यान से पढ़ो, और `git log --oneline -5` देखो।
4. **कोई अलग फ़ोल्डर, रिपोर्ट फ़ाइल, नोट्स/सारांश `.md` फ़ाइल या बैकअप कॉपी नहीं बनानी है।** सारी प्रगति और टिप्पणियाँ सिर्फ `PROJECT-STATUS.md` में ही लिखनी हैं। जो बात मैंने माँगी ही नहीं है, वह बिना मेरी मंज़ूरी के नहीं बनानी है — सुझाव हो तो `PROJECT-STATUS.md` की "Owner Ideas (Not Approved Yet)" सूची में लिखो।
5. काम केवल RetailFin Pro के लक्ष्य और `PROJECT-STATUS.md` के Approved Roadmap के अनुसार आगे बढ़ेगा। अपडेट सिर्फ मेरे कंप्यूटर के उसी मास्टर फ़ोल्डर और GitHub `retailfin-pro` (`main`) पर होगा — YouTube, सोशल मीडिया या किसी बाहरी होस्टिंग पर कुछ नहीं अपलोड करना है।
6. हर छोटे पूरा होने वाले कदम पर `PROJECT-STATUS.md` अपडेट करके कमिट करो। `src/` में बदलाव करने पर `PROJECT-STATUS.md` को साथ स्टेज करना अनिवार्य है, और `git push` से पहले `npm run build` अपने-आप पास होना चाहिए।
7. रिपॉज़िटरी Public है — कोड या किसी फ़ाइल में कभी पासवर्ड, टोकन या API कुंजी नहीं लिखनी है।
8. जब तुम्हारी लिमिट खत्म होने के करीब पहुँचे या मैं कहूँ "स्विच कर रहे हैं", तो नया काम शुरू न करके बचा काम `npm run build` पास करवाकर `PROJECT-STATUS.md` में सटीक बाकी काम लिखकर `[WIP]` कमिट में push कर दो।

मेरा पहला काम यह है: [यहाँ अपना नया काम लिखें या लिखें "PROJECT-STATUS.md के अनुसार अगला काम शुरू करो"]

---

### संक्षिप्त रूप (सिर्फ 2 लाइन)

> `C:\Users\Lenovo E530\Documents\fintech-website` में जाकर `git config core.hooksPath .githooks` और `git pull --ff-only origin main` चलाओ। फिर `AGENTS.md` और `PROJECT-STATUS.md` पढ़कर सब नियम मानो — Electro Mart मत छूना, कोई अलग फ़ोल्डर या रिपोर्ट फ़ाइल मत बनाना, केवल GitHub और कंप्यूटर पर ही अपडेट करना।
