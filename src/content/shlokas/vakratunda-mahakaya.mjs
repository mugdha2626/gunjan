import { beat } from '../voice.mjs';

// The shloka, split into eight units the child learns. `kn` is the same Sanskrit
// written in Kannada script: it makes the voice keep the final "a" (deva, not dev).
// Meanings are fixed text, never written by the AI at run time.
const units = [
  { id: 'vakratunda', sa: 'वक्रतुण्ड', kn: 'ವಕ್ರತುಂಡ', roman: 'vakratuṇḍa', en: 'The one with the curved trunk.', hi: 'जिनकी सूँड़ मुड़ी हुई है।' },
  { id: 'mahakaya', sa: 'महाकाय', kn: 'ಮಹಾಕಾಯ', roman: 'mahākāya', en: 'The one with a great, big body.', hi: 'जिनका शरीर बहुत विशाल है।' },
  { id: 'suryakoti', sa: 'सूर्यकोटि', kn: 'ಸೂರ್ಯಕೋಟಿ', roman: 'sūryakoṭi', en: 'Ten million suns.', hi: 'एक करोड़ सूरज।' },
  { id: 'samaprabha', sa: 'समप्रभ', kn: 'ಸಮಪ್ರಭ', roman: 'samaprabha', en: 'Shining just as bright as them.', hi: 'उन्हीं के जैसी चमक वाले।' },
  { id: 'nirvighnam', sa: 'निर्विघ्नं', kn: 'ನಿರ್ವಿಘ್ನಂ', roman: 'nirvighnaṁ', en: 'With nothing blocking the way.', hi: 'बिना किसी रुकावट के।' },
  { id: 'kurumedeva', sa: 'कुरु मे देव', kn: 'ಕುರು ಮೇ ದೇವ', roman: 'kuru me deva', en: 'Please make it so for me, O God.', hi: 'हे देव, मेरे लिए ऐसा कर दीजिए।' },
  { id: 'sarvakaryeshu', sa: 'सर्वकार्येषु', kn: 'ಸರ್ವಕಾರ್ಯೇಷು', roman: 'sarvakāryeṣu', en: 'In everything I do.', hi: 'मेरे हर काम में।' },
  { id: 'sarvada', sa: 'सर्वदा', kn: 'ಸರ್ವದಾ', roman: 'sarvadā', en: 'Always.', hi: 'हमेशा।' },
];
const lines = [[0, 1], [2, 3], [4, 5], [6, 7]];
// One popular telling of an old story. Details differ from family to family; docs/SOURCES.md has the details.
const story = {
  story1: [
    beat('soft', "Come close. I'll tell you an old, old story.", 'पास आओ। तुम्हें एक बहुत पुरानी कहानी सुनाता हूँ।', 0.8, { do: 'lean', show: 'moon' }),
    beat('wonder', 'High up, on a snowy mountain, lived two brothers.', 'बहुत ऊँचे, बर्फ़ीले पहाड़ पर, दो भाई रहते थे।', 0.5, { show: 'mountain' }),
    beat('warm', 'Kartikeya, and Ganesha.', 'कार्तिकेय, और गणेश।', 0.8, { show: 'brothers' }),
  ],
  story2: [
    beat('wonder', 'One day, their mother and father said,', 'एक दिन, उनके माता-पिता ने कहा,', 0.45, { show: 'parents' }),
    beat('grand', 'Whoever goes around the whole world first, wins!', 'जो सबसे पहले पूरी दुनिया का चक्कर लगाएगा, वही जीतेगा!', 0.9, { do: 'trumpet', show: 'race' }),
  ],
  story3: [
    beat('excited', 'Whoosh! Kartikeya jumped on his peacock, and flew!', 'फुर्र! कार्तिकेय अपने मोर पर बैठे, और उड़ चले!', 0.35, { do: 'hop', show: 'fly' }),
    beat('excited', 'Over the rivers! Over the seas!', 'नदियों के ऊपर से! समुद्रों के ऊपर से!', 1, { show: 'seas' }),
  ],
  story4: [
    beat('soft', 'But Ganesha rode a tiny, little mouse.', 'लेकिन गणेश की सवारी थी, एक छोटा सा चूहा।', 0.6, { show: 'mouse' }),
    beat('wonder', 'Oh dear. How could he ever win?', 'अरे! अब वे कैसे जीतेंगे?', 1.1, { do: 'tilt', show: 'worry' }),
  ],
  story5: [
    beat('soft', 'Ganesha closed his eyes, and thought.', 'गणेश ने आँखें बंद कीं, और सोचा।', 1, { show: 'think' }),
    beat('wonder', 'Then he joined his hands, and walked around his mother and father. Seven times!', 'फिर हाथ जोड़कर, उन्होंने अपने माता-पिता के सात चक्कर लगाए। पूरे सात!', 1.8, { show: 'circle' }),
    beat('soft', 'And he said, you are my whole world.', 'और बोले, आप ही मेरी पूरी दुनिया हैं।', 1.3, { do: 'nod', show: 'world' }),
  ],
  story6: [
    beat('excited', 'Ganesha had won!', 'गणेश जीत गए!', 0.7, { do: 'hop', show: 'won' }),
    beat('warm', "So in this story, he is the one we remember first, before we begin anything new.", 'इसीलिए, इस कहानी में, हर नए काम से पहले, हम उन्हें सबसे पहले याद करते हैं।', 0.9, { do: 'nod', show: 'first' }),
  ],
  bridge: [
    beat('wonder', 'Now, look at my path. So dark, and so full of stones.', 'अब, मेरा रास्ता देखो। कितना अँधेरा, और कितने सारे पत्थर।', 0.6, { do: 'tilt', show: 'close' }),
    beat('warm', 'But every word you chant will change it.', 'लेकिन तुम्हारे हर शब्द से यह बदलेगा।', 0.5, { do: 'nod' }),
    beat('excited', 'Shall we begin?', 'तो, शुरू करें?', 0.3, { do: 'hop' }),
  ],
  end: [
    beat('wonder', 'Oh, look! You lit up the whole path.', 'अरे, देखो! तुमने पूरा रास्ता रोशन कर दिया।', 0.8, { do: 'trumpet' }),
    beat('warm', 'Before your next new beginning, chant this shloka.', 'अगली नई शुरुआत से पहले, यह श्लोक बोलना।', 0.6, { do: 'nod' }),
    beat('soft', 'It is yours now.', 'अब यह तुम्हारा है।', 0.4),
  ],
};
const about = {
  when: { en: 'Before you begin something new', hi: 'कुछ भी नया शुरू करने से पहले' },
  why: { en: 'To ask for a path without obstacles', hi: 'ताकि रास्ते की रुकावटें दूर हों' },
  how: { en: 'Join your hands, and think of what you are starting', hi: 'हाथ जोड़ो, और अपने नए काम को याद करो' },
};
const opening = ['story1', 'story2', 'story3', 'story4', 'story5', 'story6', 'bridge'];
// The only facts Gannu may use when a child asks a question.
const facts = [
  'The shloka is a prayer to Ganesha.',
  'In one old story, Ganesha and his brother Kartikeya had a race around the world.',
  'In that race, Kartikeya flew away on his peacock.',
  'In that race, Ganesha walked around his mother Parvati and father Shiva seven times, and said they were his whole world.',
  'Ganesha won that race.',
  'In the Shiva Purana, the winner of the race would be the first to get married. Some families say the prize was a special fruit.',
  'Ganesha rides a mouse, and Kartikeya rides a peacock.',
  'People often say it before starting something new.',
  'Vakratunda means the one with the curved trunk. Mahakaya means the one with a great body.',
  'Suryakoti samaprabha means shining as brightly as ten million suns.',
  'Nirvighnam kuru me deva means: O God, please clear away obstacles for me.',
  'Sarvakaryeshu sarvada means in everything I do, always.',
];
export default { id: 'vakratunda-mahakaya', title: { en: 'Vakratunda Mahakaya', hi: 'वक्रतुण्ड महाकाय' }, about, units, lines, opening, story, facts };
