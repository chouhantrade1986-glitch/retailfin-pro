# नया AI शुरू करने का तैयार संदेश (Copy-Paste Prompt)

जब किसी पुराने AI की लिमिट खत्म हो या आप किसी नए AI से काम करवाना चाहें, तो सबसे पहले यह तय करें कि पुराने AI की सत्र बंद कर दी है (एक समय पर सिर्फ एक AI काम करे)।

फिर उस नए AI को यह पूरा संदेश कॉपी करके भेज दें:

---

इस प्रोजेक्ट पर काम करने के लिए सबसे पहले ये कड़े कदम मानो:

1. तुम्हारा एकमात्र प्रोजेक्ट फ़ोल्डर है: `C:\Users\Lenovo E530\Documents\fintech-website` (Windows पर `C:\Users\Lenovo E530\Documents\fintech-website` में `cd` करो)। इस फ़ोल्डर के बाहर किसी भी फ़ाइल को नहीं छूना है — खास तौर पर Electro Mart / Electronic-Store से जुड़ी किसी भी चीज़ को कभी नहीं छूना है।
2. पहले `git status` और `git pull --ff-only origin main` चलाओ ताकि तुम्हारे पास GitHub का सबसे नया कोड हो।
3. अब इसी फ़ोल्डर की `AGENTS.md` (सभी कड़े नियम) और `PROJECT-STATUS.md` (अभी तक का काम और अगला कदम) पूरी तरह पढ़ो, साथ ही `git log --oneline -5` देखो।
4. `PROJECT-STATUS.md` में लिखे गए "Next Action" या मेरे नए निर्देश से ही काम जारी रखो।
5. हर छोटे पूरा होने वाले कदम पर: पहले `npm run build` चलाकर देखो कि 0 एरर है → फिर `PROJECT-STATUS.md` अपडेट करो → फिर `git add -A`, `git commit` और `git push origin main` करो। बिना build पास किए कभी push मत करो।
6. रिपॉज़िटरी Public है — कोड या किसी फ़ाइल में कभी पासवर्ड, टोकन या API कुंजी नहीं लिखनी है।
7. जब तुम्हारी लिमिट खत्म होने के करीब पहुँचे या मैं कहूँ "स्विच कर रहे हैं", तो नई फीचर शुरू न करके बचा हुआ काम सेव करके `PROJECT-STATUS.md` में सटीक बाकी काम लिखकर `[WIP]` कमिट में push कर दो।

मेरा पहला काम यह है: [यहाँ अपना नया काम या "PROJECT-STATUS.md का अगला कदम जारी रखो" लिखें]

---

### संक्षिप्त रूप (जब सिर्फ 2 लाइन भेजनी हों)

> `C:\Users\Lenovo E530\Documents\fintech-website` में जाकर पहले `git pull --ff-only origin main` करो, फिर `AGENTS.md` और `PROJECT-STATUS.md` पढ़कर उनके सारे नियम मानो। Electro Mart को कभी मत छूना। `PROJECT-STATUS.md` के Next Action से काम शुरू करो और हर पूरा कदम build पास करके commit+push करो।
