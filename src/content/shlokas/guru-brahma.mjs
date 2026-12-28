import { beat } from '../voice.mjs';

// The best-known verse of the Guru Stotram, from the Guru Gita.
// `tolerate` lists slips Sarvam reports even for a perfect chant of that word.
const units = [
  { id: 'gururbrahma', sa: 'गुरुर्ब्रह्मा', tolerate: ['long'], kn: 'ಗುರುರ್ಬ್ರಹ್ಮಾ', roman: 'gurur brahmā', en: 'The teacher is Brahma, who creates.', hi: 'गुरु ब्रह्मा हैं, जो रचना करते हैं।' },
  { id: 'gururvishnuh', sa: 'गुरुर्विष्णुः', kn: 'ಗುರುರ್ವಿಷ್ಣುಃ', roman: 'gurur viṣṇuḥ', en: 'The teacher is Vishnu, who protects.', hi: 'गुरु विष्णु हैं, जो रक्षा करते हैं।' },
  { id: 'gururdevo', sa: 'गुरुर्देवो', kn: 'ಗುರುರ್ದೇವೋ', roman: 'gurur devo', en: 'The teacher is the god,', hi: 'गुरु ही वह देव हैं,' },
  { id: 'maheshvarah', sa: 'महेश्वरः', kn: 'ಮಹೇಶ್ವರಃ', roman: 'maheśvaraḥ', en: 'Shiva, who takes the darkness away.', hi: 'महेश्वर, यानी शिव, जो अँधेरा मिटाते हैं।' },
  { id: 'guruhsakshat', sa: 'गुरुः साक्षात्', kn: 'ಗುರುಃ ಸಾಕ್ಷಾತ್', roman: 'guruḥ sākṣāt', en: 'The teacher, right here before our eyes.', hi: 'गुरु, ठीक हमारी आँखों के सामने।' },
  { id: 'parabrahma', sa: 'परब्रह्म', kn: 'ಪರಬ್ರಹ್ಮ', roman: 'parabrahma', en: 'The highest truth, that is in everything.', hi: 'सबसे ऊँचा सत्य, जो सब में बसा है।' },
  { id: 'tasmaishrigurave', sa: 'तस्मै श्रीगुरवे', kn: 'ತಸ್ಮೈ ಶ್ರೀಗುರವೇ', roman: 'tasmai śrīgurave', en: 'To that dear and respected teacher,', hi: 'उन आदरणीय गुरु को,' },
  { id: 'namah', sa: 'नमः', kn: 'ನಮಃ', roman: 'namaḥ', en: 'I bow.', hi: 'मेरा प्रणाम।' },
];
const lines = [[0, 1], [2, 3], [4, 5], [6, 7]];
// Aruni's story is told in the Mahabharata, Adi Parva. This is one short telling for children; docs/SOURCES.md says what we added.
const story = {
  story1: [
    beat('soft', 'Come close. This story begins in a forest.', 'पास आओ। यह कहानी एक जंगल से शुरू होती है।', 0.6, { do: 'lean', show: 'moon' }),
    beat('warm', 'There lived a teacher, Guru Dhaumya. And children came to live and learn with him.', 'वहाँ एक गुरु रहते थे, गुरु धौम्य। और बच्चे उनके साथ रहकर पढ़ते थे।', 0.6, { show: 'ashram' }),
    beat('wonder', 'One of them was a boy called Aruni.', 'उनमें से एक लड़का था, आरुणि।', 0.8, { do: 'nod', show: 'boy' }),
  ],
  story2: [
    beat('grand', 'One day, there was trouble in the field!', 'एक दिन, खेत में मुसीबत आ गई!', 0.4, { do: 'trumpet', show: 'field' }),
    beat('excited', 'The mud wall of the field broke, and all the water rushed out!', 'खेत की मेड़ टूट गई, और सारा पानी बहने लगा!', 0.7, { show: 'broken' }),
    beat('warm', 'Aruni, said the teacher, please go and stop the water.', 'गुरु बोले, आरुणि, जाओ, पानी को रोको।', 0.8, { show: 'send' }),
  ],
  story3: [
    beat('excited', 'Aruni ran! He piled up mud. Whoosh! It washed away.', 'आरुणि दौड़ा! उसने मिट्टी डाली। छपाक! मिट्टी बह गई।', 0.6, { do: 'hop', show: 'mud' }),
    beat('excited', 'He tried again, and again. But the water was too strong!', 'उसने फिर कोशिश की, और फिर से। लेकिन पानी बहुत तेज़ था!', 0.7, { show: 'again' }),
    beat('wonder', 'Now what could he do?', 'अब वह क्या करे?', 1.1, { do: 'tilt', show: 'broken' }),
  ],
  story4: [
    beat('soft', 'Aruni lay down in the gap himself.', 'आरुणि खुद ही उस टूटी जगह पर लेट गया।', 0.9, { show: 'lie' }),
    beat('wonder', 'And the water, stopped.', 'और पानी, रुक गया।', 0.8, { show: 'lie' }),
    beat('soft', 'He lay there, very still. He did not get up.', 'वह चुपचाप लेटा रहा। वह उठा नहीं।', 1.1, { do: 'nod', show: 'lie' }),
  ],
  story5: [
    beat('warm', 'Back home, the teacher asked, where is my Aruni?', 'उधर गुरु ने पूछा, मेरा आरुणि कहाँ है?', 0.6, { do: 'tilt', show: 'missing' }),
    beat('grand', 'Aruni of Panchala! Where are you, my child?', 'पांचाल के आरुणि! कहाँ हो, बेटा?', 0.9, { do: 'trumpet', show: 'search' }),
    beat('soft', 'I am here, Guruji.', 'मैं यहाँ हूँ, गुरुजी।', 1, { do: 'lean', show: 'found' }),
  ],
  story6: [
    beat('soft', 'Aruni stood up, and bowed. The teacher blessed him, and gave him a new name, Uddalaka.', 'आरुणि उठा, और प्रणाम किया। गुरु ने उसे आशीर्वाद दिया, और एक नया नाम भी, उद्दालक।', 0.8, { show: 'bless' }),
    beat('grand', 'And one day, that little boy became a great teacher too!', 'और एक दिन, वही छोटा लड़का खुद एक महान गुरु बना!', 0.8, { do: 'trumpet', show: 'teacher' }),
    beat('warm', 'That was a story from long ago. You must always stay away from deep water.', 'यह बहुत पुरानी कहानी है। तुम गहरे पानी से हमेशा दूर रहना।', 0.6, { do: 'tilt', show: 'teacher' }),
    beat('soft', 'To thank our teachers, we have this shloka.', 'अपने गुरु को धन्यवाद कहने के लिए, हमारे पास है यह श्लोक।', 0.9, { do: 'nod', show: 'teacher' }),
  ],
  bridge: [
    beat('soft', 'Now, look at my forest. Rain, and dark, and this empty ground.', 'अब, मेरा जंगल देखो। बारिश, अँधेरा, और यह खाली ज़मीन।', 0.6, { do: 'tilt', show: 'close' }),
    beat('warm', 'Every word you chant will grow something here.', 'तुम्हारा हर शब्द यहाँ कुछ उगाएगा।', 0.5, { do: 'nod' }),
    beat('excited', 'Shall we begin?', 'तो, शुरू करें?', 0.3, { do: 'hop' }),
  ],
  end: [
    beat('wonder', 'Oh, look! One tiny seed became this great big tree.', 'अरे, देखो! एक छोटा सा बीज, इतना बड़ा पेड़ बन गया।', 0.8, { do: 'trumpet' }),
    beat('warm', 'That is what a good teacher does.', 'अच्छे गुरु यही करते हैं।', 0.6, { do: 'nod' }),
    beat('soft', 'Chant this for someone who taught you something.', 'जिसने तुम्हें कुछ सिखाया हो, उसके लिए यह श्लोक बोलना।', 0.4),
  ],
};
const about = {
  when: { en: 'Before you study, and on Guru Purnima', hi: 'पढ़ाई से पहले, और गुरु पूर्णिमा पर' },
  why: { en: 'To thank the people who teach you', hi: 'सिखाने वालों को धन्यवाद कहने के लिए' },
  how: { en: 'Join your hands, and bow your head at the end', hi: 'हाथ जोड़ो, और अंत में सिर झुकाओ' },
};
const facts = [
  'This shloka thanks our teachers. A guru is a teacher.',
  'It is part of the Guru Stotram, and is found in the Guru Gita.',
  'People often say it before studying, and on Guru Purnima, a day for thanking teachers.',
  'It compares the teacher to three gods. Brahma creates, Vishnu protects, and Maheshvara is Shiva.',
  'Like Brahma, a teacher helps new ideas grow. Like Vishnu, a teacher looks after them. Like Shiva, a teacher takes away the darkness of not knowing.',
  'Guruh sakshat parabrahma means the teacher is the highest truth, right before our eyes.',
  'Tasmai shri gurave namah means I bow to that respected teacher.',
  'In the old story, Aruni was a student of the teacher Dhaumya.',
  'In the story, a mud wall in the field broke. Aruni could not stop the water any other way, so he lay down in the gap himself.',
  'When his teacher called, Aruni got up, and the water flowed out again. So his teacher blessed him and named him Uddalaka. He grew up to be a famous teacher.',
  'An old text explains the word guru like this: gu means darkness, and ru means the one who takes it away.',
  'The story is from long ago. Children should never go near deep or fast water.',
  'Parents, grandparents and friends can be teachers too.',
];
const opening = ['story1', 'story2', 'story3', 'story4', 'story5', 'story6', 'bridge'];
export default { id: 'guru-brahma', title: { en: 'Guru Brahma', hi: 'गुरुर्ब्रह्मा' }, about, units, lines, opening, story, facts };
