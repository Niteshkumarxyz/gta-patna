'use strict';
// ================= Boliyan: sadak, ladai, thela, auto, station, class (likha English, bola Hindi) =================
const TALK = {
  hello: [['What is the news, brother?', 'का हाल बा भैया?'], ['The road near the Junction is jammed again.', 'जंक्शन के पास फिर जाम लगा है।'], ['Who won the match yesterday?', 'कल मैच कौन जीता?'], ['The power went out again.', 'बिजली फिर चली गई।'], ['Look at the prices. Everything is so expensive now.', 'महँगाई देखो, सब कुछ महँगा हो गया।'], ['Looks like it will rain today.', 'लगता है आज बारिश होगी।'], ['Yes mother, I am almost home.', 'हाँ माँ, बस घर पहुँचने वाले हैं।'], ['The boat ride costs fifty rupees now.', 'नाव का किराया अब पचास रुपया हो गया है।']],
  crowd: [['A fight! Look, look!', 'अरे लड़ाई हो रही है! देखो देखो!'], ['Somebody separate them!', 'अरे कोई छुड़ाओ इनको!'], ['Stop it! What are you two doing?', 'अरे छोड़ो भाई! क्या कर रहे हो दोनों?'], ['Make a video, make a video!', 'वीडियो बनाओ, वीडियो बनाओ!'], ['The police are coming, run!', 'पुलिस आ रही है, भागो!'], ['These two fight every single day.', 'इन दोनों का रोज़ का यही है।']],
  fight: [['Come here! I will teach you a lesson!', 'इधर आ! आज तुझे सबक सिखाता हूँ!'], ['How dare you touch me?', 'हाथ कैसे लगाया बे?'], ['I am not letting you go today!', 'आज तुझे छोड़ूँगा नहीं!'], ['Say that again! Go on, say it!', 'फिर से बोल! बोल ज़रा!'], ['This is my area, understood?', 'ये मेरा इलाक़ा है, समझा?'], ['You hit my bike. Now pay for it!', 'मेरी बाइक ठोक दी, अब पैसा निकाल!']],
  pain: [['Ah! My hand!', 'आह! मेरा हाथ!'], ['Enough, brother, enough!', 'बस करो भाई, बस करो!'], ['Let me go! Let me go!', 'छोड़ दे! छोड़ दे मुझे!'], ['Oh mother!', 'अरे माई रे!']],
  shop: [['Fresh vegetables! Take them, take them!', 'ताज़ी सब्ज़ी! ले लो, ले लो!'], ['Hot litti, hot chokha!', 'गरम लिट्टी, गरम चोखा!'], ['Tea! Hot tea!', 'चाय! गरम चाय!'], ['Cold sattu! Beat the heat!', 'ठंडा सत्तू पियो, गर्मी भगाओ!'], ['Ten rupees! Only ten rupees!', 'दस रुपया! सिर्फ़ दस रुपया!']],
  auto: [['Gandhi Maidan! Gandhi Maidan! One seat left!', 'गांधी मैदान! गांधी मैदान! एक सवारी!'], ['Junction! Junction! Come, sit!', 'जंक्शन! जंक्शन! आ जाओ, बैठो!'], ['Danapur! Danapur! It is empty!', 'दानापुर! दानापुर! ख़ाली है!'], ['Hey, move your car! The whole road is stuck!', 'अरे गाड़ी हटाओ! पूरा रोड जाम है!']],
  dog: [['Shoo! Get away from here!', 'हट! भाग यहाँ से!'], ['Whose dog is this?', 'अरे किसका कुत्ता है ये?']],
  copfoot: [['He is on foot! Catch him!', 'पैदल भाग रहा है! पकड़ो!'], ['Cut him off at the next crossing!', 'अगले चौराहे पर घेर लो!'], ['The tyres! Shoot the tyres!', 'टायर! टायर पर मारो!'], ['You raised your hand on a policeman?', 'पुलिस वाले पर हाथ उठाया?'], ['Give up! There is no way out!', 'सरेंडर कर दो! निकलने का कोई रास्ता नहीं है!']],
};
// Khud player: jo karega us par bolega
const MYSAY = {
  win: [['Had enough?', 'और चाहिए?'], ['Stay down!', 'नीचे ही पड़ा रह!'], ['Who is next?', 'अगला कौन है?']],
  steal: [['Sorry, I need this one.', 'माफ़ करना, गाड़ी चाहिए मुझे।'], ['I will bring it back. Maybe.', 'वापस कर दूँगा। शायद।']],
  hurt: [['Ouch! That hurt!', 'उफ़! लग गई यार!'], ['I am still standing!', 'अभी भी खड़ा हूँ मैं!']],
  wanted: [['They are right behind us!', 'पीछे पड़ गए हैं!'], ['Hold on tight!', 'कस के पकड़ना!']],
  free: [['Lost them. Breathe.', 'बच गए। अब साँस ले।'], ['That was close.', 'बाल बाल बचे।']],
  move: [['Move! Move! Move!', 'हटो! हटो! हटो!'], ['Drive it or park it, brother!', 'भाई, चलाओ या साइड लगाओ!']],
  swim: [['This water is cold!', 'पानी बहुत ठंडा है!']],
  cash: [['Nice. Money in the pocket.', 'बढ़िया। पैसा जेब में।']],
};
const ANN = {
  train: [['Your attention please. A train is arriving. Please stand back from the edge.', 'यात्रीगण कृपया ध्यान दें। गाड़ी प्लेटफ़ॉर्म पर आ रही है। कृपया किनारे से दूर रहें।'], ['Please do not cross the tracks. Use the foot over bridge.', 'कृपया रेल की पटरी पार न करें। पैदल पुल का प्रयोग करें।'], ['Please look after your luggage.', 'कृपया अपने सामान का ध्यान रखें।']],
  metro: [['The metro is arriving. Please stand behind the yellow line.', 'मेट्रो आ रही है। कृपया पीली रेखा के पीछे खड़े रहें।'], ['Please let passengers get off first.', 'कृपया पहले उतरने वाले यात्रियों को रास्ता दें।']],
  zoo: [['Please do not feed the animals.', 'कृपया जानवरों को खाना न दें।'], ['The tiger enclosure is straight ahead.', 'बाघ का बाड़ा सीधे आगे है।']],
};
const LECT = [['Open page forty two. Today we study data structures.', 'पेज नंबर बयालीस खोलो। आज हम डेटा स्ट्रक्चर पढ़ेंगे।'], ['Who can tell me what a stack is? Yes, you.', 'कौन बताएगा स्टैक क्या होता है? हाँ, तुम बताओ।'], ['Assignments are due on Monday. No excuses.', 'सोमवार तक असाइनमेंट जमा करना है। कोई बहाना नहीं चलेगा।'], ['Mobile phones in your bags, please.', 'मोबाइल बैग में रखिए, प्लीज़।'], ['This question comes in every exam. Write it down.', 'ये सवाल हर परीक्षा में आता है। लिख लीजिए।'], ['When demand goes up, the price goes up. Simple.', 'माँग बढ़ेगी, तो दाम बढ़ेगा। सीधी सी बात है।'], ['Is this clear to everyone? Any doubts?', 'यहाँ तक सबको समझ आया? कोई डाउट?'], ['Last bench, what is so funny?', 'पीछे वाले बेंच पर क्या हँसी चल रही है?']];
// Kiski awaaz kis naam se bani hai
const VMAP = { goon1: ['gn1', 'gn2'], goon2: ['gn2', 'gn1'], cop: ['cop', 'cop2'], cop2: ['cpf'], ann: ['ann'] };
function voicesOf(key, f) { if (VMAP[key]) return VMAP[key]; const n = +(/\d/.exec(key) || [0])[0], s = f ? 'cf' : 'cm', o = f ? 'cm' : 'cf'; return [0, 1, 2].map(i => s + (1 + (n + i) % 3)).concat([0, 1, 2].map(i => o + (1 + (n + i) % 3))); }
