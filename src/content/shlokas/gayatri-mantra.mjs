import { beat } from '../voice.mjs';

// Rigveda 3.62.10, with the opening words that are traditionally said before it.
// `tolerate` lists slips Sarvam reports even for a perfect chant of that word.
const units = [
  { id: 'om', sa: 'ॐ', kn: 'ಓಂ', roman: 'oṁ', en: 'Om. The sound we begin with.', hi: 'ॐ। वह ध्वनि, जिससे हम शुरू करते हैं।' },
  { id: 'bhurbhuvahsvah', sa: 'भूर्भुवः स्वः', kn: 'ಭೂರ್ಭುವಃ ಸ್ವಃ', roman: 'bhūr bhuvaḥ svaḥ', en: 'The earth, the sky, and the heavens above.', hi: 'धरती, आकाश, और उससे भी ऊपर स्वर्ग।' },
  { id: 'tatsavitur', sa: 'तत्सवितुर्', tolerate: ['short'], kn: 'ತತ್ಸವಿತುರ್', roman: 'tat savitur', en: 'Of that Sun, who wakes up the world.', hi: 'उस सूर्य का, जो सारी दुनिया को जगाता है।' },
  { id: 'varenyam', sa: 'वरेण्यं', kn: 'ವರೇಣ್ಯಂ', roman: 'vareṇyaṁ', en: 'The very best. The one worth choosing.', hi: 'सबसे श्रेष्ठ। जिसे हम चुनना चाहें।' },
  { id: 'bhargodevasya', sa: 'भर्गो देवस्य', tolerate: ['short'], kn: 'ಭರ್ಗೋ ದೇವಸ್ಯ', roman: 'bhargo devasya', en: 'The bright light of the divine.', hi: 'उस देव का उजला प्रकाश।' },
  { id: 'dhimahi', sa: 'धीमहि', kn: 'ಧೀಮಹಿ', roman: 'dhīmahi', en: 'We think of it quietly, deep inside.', hi: 'हम मन में उसका ध्यान करते हैं।' },
  { id: 'dhiyoyonah', sa: 'धियो यो नः', kn: 'ಧಿಯೋ ಯೋ ನಃ', roman: 'dhiyo yo naḥ', en: 'The one who, to our minds,', hi: 'वह, जो हमारी बुद्धि को,' },
  { id: 'prachodayat', sa: 'प्रचोदयात्', kn: 'ಪ್ರಚೋದಯಾತ್', roman: 'pracodayāt', en: 'may show the good way forward.', hi: 'अच्छी राह पर आगे बढ़ाए।' },
];
const lines = [[0, 1], [2, 3], [4, 5], [6, 7]];
// The king and the cow are told in the Mahabharata and the Ramayana. This is one short telling for children; docs/SOURCES.md says what we added.
const story = {
  story1: [
    beat('soft', 'Come, sit with me. This is the story of a king.', 'आओ, मेरे पास बैठो। यह एक राजा की कहानी है।', 0.7, { do: 'lean', show: 'moon' }),
    beat('grand', 'King Kaushika! He had a huge palace, and a huge army.', 'राजा कौशिक! उनका बहुत बड़ा महल था, और बहुत बड़ी सेना।', 0.8, { do: 'trumpet', show: 'king' }),
  ],
  story2: [
    beat('warm', 'One day, tired and thirsty, they all reached a tiny hut.', 'एक दिन, थके और प्यासे, वे सब एक छोटी सी कुटिया पर पहुँचे।', 0.6, { show: 'hut' }),
    beat('soft', 'There lived a gentle sage, Vasishtha, and his cow, Nandini.', 'वहाँ रहते थे शांत ऋषि वसिष्ठ, और उनकी गाय, नंदिनी।', 0.6, { do: 'nod', show: 'cow' }),
    beat('excited', 'And Nandini made food for the whole army!', 'और नंदिनी ने पूरी सेना के लिए खाना बना दिया!', 0.9, { do: 'hop', show: 'feast' }),
  ],
  story3: [
    beat('grand', 'Give me this cow, said the king! I will give you ten thousand cows for her!', 'यह गाय मुझे दे दो, राजा ने कहा! बदले में दस हज़ार गायें ले लो!', 0.6, { show: 'demand' }),
    beat('soft', 'The sage said, no. She is not for giving away.', 'ऋषि बोले, नहीं। इसे मैं नहीं दे सकता।', 0.7, { do: 'tilt', show: 'no' }),
    beat('wonder', 'The king tried to take her by force. But his whole army lost!', 'राजा ने ज़बरदस्ती की। लेकिन उनकी पूरी सेना हार गई!', 1, { show: 'lost' }),
  ],
  story4: [
    beat('soft', 'The king grew quiet. What does this sage have, that I do not?', 'राजा चुप हो गए। इस ऋषि के पास ऐसा क्या है, जो मेरे पास नहीं?', 0.9, { do: 'tilt', show: 'wonder' }),
    beat('wonder', 'And then, he took off his crown.', 'और फिर, उन्होंने अपना मुकुट उतार दिया।', 1.1, { show: 'crown' }),
  ],
  story5: [
    beat('soft', 'He sat under a tree, and closed his eyes.', 'वे एक पेड़ के नीचे बैठे, और आँखें बंद कर लीं।', 0.7, { show: 'sit' }),
    beat('warm', 'Rain came. Summer came. Sometimes he got angry, and had to begin again.', 'बारिश आई। गर्मी आई। कभी-कभी उन्हें गुस्सा आता, और फिर से शुरू करना पड़ता।', 0.6, { do: 'nod', show: 'seasons' }),
    beat('soft', 'But he never gave up.', 'लेकिन उन्होंने हार नहीं मानी।', 1, { show: 'sit' }),
  ],
  story6: [
    beat('wonder', 'And slowly, a light rose in his mind. Just like the morning sun.', 'और धीरे-धीरे, उनके मन में एक रोशनी उगी। बिल्कुल सुबह के सूरज जैसी।', 0.9, { show: 'light' }),
    beat('grand', 'The proud king had become the sage Vishvamitra. A friend of the whole world.', 'घमंडी राजा अब बन गए, ऋषि विश्वामित्र। पूरी दुनिया के मित्र।', 0.8, { do: 'trumpet', show: 'friend' }),
    beat('warm', 'People say this mantra came to us through him.', 'कहते हैं, यह मंत्र हमें उन्हीं से मिला।', 0.9, { do: 'nod', show: 'friend' }),
  ],
  bridge: [
    beat('soft', 'Now, look at my river. So dark, so quiet. The sun is still asleep.', 'अब, मेरी नदी देखो। कितनी शांत, कितनी अँधेरी। सूरज अभी सो रहा है।', 0.6, { do: 'tilt', show: 'close' }),
    beat('warm', 'Every word you chant will wake the morning.', 'तुम्हारा हर शब्द सुबह को जगाएगा।', 0.5, { do: 'nod' }),
    beat('excited', 'Shall we begin?', 'तो, शुरू करें?', 0.3, { do: 'hop' }),
  ],
  end: [
    beat('wonder', 'Oh, look! You brought the morning.', 'अरे, देखो! तुम सुबह ले आए।', 0.8, { do: 'trumpet' }),
    beat('warm', 'Tomorrow, when you wake up, chant this mantra slowly.', 'कल सुबह उठकर, यह मंत्र धीरे-धीरे बोलना।', 0.6, { do: 'nod' }),
    beat('soft', 'And let a little light into your mind.', 'और अपने मन में, थोड़ी सी रोशनी आने देना।', 0.4),
  ],
};
const about = {
  when: { en: 'In the morning, as the sun comes up', hi: 'सुबह, जब सूरज उगता है' },
  why: { en: 'To ask for a clear, bright mind', hi: 'ताकि मन साफ़ और उजला रहे' },
  how: { en: 'Sit still, close your eyes, and chant slowly', hi: 'शांत बैठो, आँखें बंद करो, और धीरे-धीरे बोलो' },
};
const facts = [
  'The Gayatri Mantra is a prayer to Savitr, the divine power of the Sun.',
  'An old scholar called Sayana explained that the sun just before it rises is called Savitr.',
  'It is very old. It comes from the Rigveda.',
  'It is called Gayatri because Gayatri is the name of its rhythm, which has three parts of eight sounds each.',
  'People often chant it in the morning, at noon and in the evening.',
  'The sage Vishvamitra is remembered as the one through whom this mantra came.',
  'Vishvamitra was first a king called Kaushika.',
  'In the old story, King Kaushika wanted the cow Nandini, who lived with the sage Vasishtha. She was white, like a swan or the moon. He offered ten thousand cows for her, but the sage said no. He could not take her by force.',
  'Then Kaushika gave up his crown and meditated for many years, and became a sage.',
  'The name Vishvamitra means friend of the whole world.',
  'Om is the sound we begin with. Bhur bhuvah svah means the earth, the sky and the heavens.',
  'Tat savitur varenyam means of that Sun, the very best.',
  'Bhargo devasya dhimahi means we meditate on the bright light of the divine.',
  'Dhiyo yo nah prachodayat means may it guide our minds the good way.',
  'Long ago, only some people were taught this mantra. Today a great many people chant it. Families have different customs, so a child can ask their family about theirs.',
  'Never look straight at the sun. It can hurt your eyes. Chant with your eyes closed.',
];
const opening = ['story1', 'story2', 'story3', 'story4', 'story5', 'story6', 'bridge'];
export default { id: 'gayatri-mantra', title: { en: 'Gayatri Mantra', hi: 'गायत्री मंत्र' }, about, units, lines, opening, story, facts };
