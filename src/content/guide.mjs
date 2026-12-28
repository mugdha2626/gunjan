// What Gannu says in every lesson, whichever shloka is being taught.
import { beat } from './voice.mjs';

export const guide = {
  hello: [
    beat('excited', 'Namaste!', 'नमस्ते!', 0.5, { do: 'trumpet' }),
    beat('warm', 'I am Gannu.', 'मैं गन्नू हूँ।', 0.5, { do: 'nod' }),
  ],
  listen: [beat('soft', 'Shh. First, just listen.', 'श्श। पहले, बस सुनो।', 0.3, { do: 'lean' })],
  next: [beat('warm', 'Now, the next line.', 'अब, अगली पंक्ति।', 0.3, { do: 'nod' })],
  meaning: [beat('wonder', 'What does it mean?', 'इसका मतलब क्या है?', 0.3, { do: 'tilt' })],
  turn: [beat('excited', 'Now, your turn!', 'अब, तुम्हारी बारी!', 0.1, { do: 'nod' })],
  good1: [beat('excited', 'Beautiful!', 'बहुत सुंदर!', 0.35, { do: 'hop' }), beat('wonder', 'Look what your voice did.', 'देखो, तुम्हारी आवाज़ ने क्या कर दिया।', 0.3)],
  good2: [beat('excited', 'Yes!', 'हाँ!', 0.3, { do: 'hop' }), beat('warm', 'That was lovely.', 'बहुत अच्छा बोला।', 0.3, { do: 'nod' })],
  good3: [beat('excited', 'Wonderful!', 'शाबाश!', 0.35, { do: 'trumpet' }), beat('wonder', 'Everything is waking up.', 'देखो, सब जाग रहा है।', 0.3)],
  close: [beat('warm', 'Ooh, so close!', 'अरे, बस थोड़ा सा और!', 0.4, { do: 'tilt' }), beat('soft', 'Listen to just this word.', 'सिर्फ़ यह शब्द सुनो।', 0.3, { do: 'lean' })],
  long: [beat('warm', 'Ooh, so close!', 'अरे, बस थोड़ा सा और!', 0.4, { do: 'tilt' }), beat('wonder', 'Stretch the long sound, like this.', 'लंबी आवाज़ को खींचो, ऐसे।', 0.3, { do: 'lean' })],
  missing: [beat('warm', 'Oh! One word slipped away.', 'अरे! एक शब्द छूट गया।', 0.4, { do: 'tilt' }), beat('soft', 'Here it is.', 'यह रहा।', 0.3)],
  unheard: [beat('soft', "Hmm, I couldn't hear you.", 'हम्म, मुझे सुनाई नहीं दिया।', 0.4, { do: 'lean' }), beat('warm', 'Come a little closer, and try again.', 'थोड़ा पास आओ, और फिर से बोलो।', 0.2)],
  later: [beat('warm', 'That was good trying.', 'अच्छी कोशिश थी।', 0.4, { do: 'nod' }), beat('soft', "We'll meet this word again later.", 'इस शब्द से हम बाद में फिर मिलेंगे।', 0.3)],
  whole: [beat('grand', 'And now, all of it together.', 'और अब, सब एक साथ।', 0.5, { do: 'trumpet' }), beat('soft', 'Listen first. Then, chant it with your whole heart.', 'पहले सुनो। फिर, पूरे मन से बोलो।', 0.4, { do: 'lean' })],
};
