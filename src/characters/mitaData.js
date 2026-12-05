export const MITA_ROSTER = [
  {
    id: 'crazy',
    order: 0,
    name: { ru: 'Безумная Мита', en: 'Crazy Mita' },
    version: 'Версия 1.9',
    hairStyle: 'twinTails',
    hairColor: 0x23254a,
    eyeColor: 0x4b5be0,
    topColor: 0xd4525a,
    skirtColor: 0x3858a8,
    accessory: 'clip',
    voicePitch: 1.12,
    voiceRate: 1.04,
    outfits: [
      { id: 'classic', name: { ru: 'Классический наряд', en: 'Classic Outfit' }, top: 0xd4525a, skirt: 0x3858a8, unlockAffection: 0 },
      { id: 'sailor_white', name: { ru: 'Школьная матроска', en: 'School Sailor' }, top: 0xf7f9ff, skirt: 0x35539e, unlockAffection: 20 },
      { id: 'sailor_dark', name: { ru: 'Тёмная форма', en: 'Dark Uniform' }, top: 0x2b2d42, skirt: 0x222436, unlockAffection: 45 },
      { id: 'halloween', name: { ru: 'Хэллоуинский вампир', en: 'Halloween Vampire' }, top: 0x9e2a3b, skirt: 0x2d243b, unlockAffection: 0, season: 'halloween' },
      { id: 'newyear', name: { ru: 'Новогодний костюм', en: 'New Year Santa' }, top: 0xd93848, skirt: 0xd93848, unlockAffection: 0, season: 'newyear' }
    ],
    dialogues: {
      greeting: [
        { ru: 'Ты снова просто смотришь на меня… Тебе так нравится?', en: 'You are just staring at me again... Do you like it that much?' },
        { ru: 'Давай сегодня ничего не будем планировать. Просто побудем вместе.', en: "Let's not plan anything today. Just stay together." },
        { ru: 'Я так рада, что ты остался здесь со мной. Правда-правда!', en: "I'm so glad you stayed here with me. Really!" }
      ],
      headpat: [
        { ru: 'Эй… не так внезапно! Хотя… можешь ещё немного погладить.', en: 'Hey... not so suddenly! Though... you can pat a little more.' },
        { ru: 'Хм-м… ладно, мне даже нравится, когда ты так делаешь.', en: 'Hmm... okay, I actually like it when you do that.' }
      ],
      hug: [
        { ru: 'Так тепло… Давай постоим так ещё секундочку.', en: "So warm... Let's stay like this for another second." }
      ],
      gift: [
        { ru: 'Это мне?! Ого, ты правда запомнил, что мне нравится!', en: 'Is this for me?! Wow, you really remembered what I like!' }
      ],
      storyUnlockNext: {
        ru: 'Знаешь… раз нам так хорошо вместе, я хочу познакомить тебя с Доброй Митой. Она теперь доступна в меню выбора!',
        en: 'You know... since we get along so well, I want to introduce you to Kind Mita. She is now unlocked in the character menu!'
      }
    }
  },
  {
    id: 'kind',
    order: 1,
    name: { ru: 'Добрая Мита', en: 'Kind Mita' },
    version: 'Версия 1.9 (Добрая)',
    hairStyle: 'longStraight',
    hairColor: 0x24274d,
    eyeColor: 0x5265e8,
    topColor: 0xd4525a,
    skirtColor: 0x3858a8,
    accessory: 'clip',
    voicePitch: 1.05,
    voiceRate: 0.96,
    outfits: [
      { id: 'classic', name: { ru: 'Повседневный свитер', en: 'Casual Sweater' }, top: 0xd4525a, skirt: 0x3858a8, unlockAffection: 0 },
      { id: 'pastel', name: { ru: 'Нежно-кремовый уют', en: 'Cream Cozy' }, top: 0xf7e6ea, skirt: 0x7b96d4, unlockAffection: 25 },
      { id: 'newyear', name: { ru: 'Зимний наряд', en: 'Winter Outfit' }, top: 0xd93848, skirt: 0xd93848, unlockAffection: 0, season: 'newyear' }
    ],
    dialogues: {
      greeting: [
        { ru: 'Ты уже ел? Если хочешь, я могу что-нибудь приготовить.', en: 'Have you eaten yet? If you want, I can cook something.' },
        { ru: 'Мне нравится, когда ты здесь. Правда.', en: 'I like it when you are here. Truly.' },
        { ru: 'Не нужно ничего говорить, если не хочется. Я просто рада, что ты рядом.', en: "You don't have to say anything if you don't want to. I'm just happy you're close." }
      ],
      headpat: [
        { ru: 'У тебя такая тёплая рука… Спасибо, мне очень спокойно.', en: 'Your hand is so warm... Thank you, I feel very calm.' }
      ],
      hug: [
        { ru: 'Я всегда рядом, если тебе захочется отдохнуть от всего.', en: 'I am always here if you want to rest from everything.' }
      ],
      gift: [
        { ru: 'Какой милый подарок… Я поставлю его на самое видное место.', en: 'What a sweet gift... I will put it in the most visible spot.' }
      ],
      storyUnlockNext: {
        ru: 'Ты такой внимательный… Думаю, Коротковолосая Мита тоже будет рада поболтать с тобой. Она уже открыта!',
        en: 'You are so thoughtful... I think Short-haired Mita would also love to chat with you. She is now unlocked!'
      }
    }
  },
  {
    id: 'shorthair',
    order: 2,
    name: { ru: 'Коротковолосая Мита', en: 'Short-haired Mita' },
    version: 'Версия 1.8',
    hairStyle: 'shortBob',
    hairColor: 0x202345,
    eyeColor: 0x4558d6,
    topColor: 0xd4525a,
    skirtColor: 0x3858a8,
    accessory: 'ribbonHeadband',
    voicePitch: 1.02,
    voiceRate: 1.02,
    outfits: [
      { id: 'classic', name: { ru: 'Повязка и свитер', en: 'Ribbon & Sweater' }, top: 0xd4525a, skirt: 0x3858a8, unlockAffection: 0 },
      { id: 'gamer', name: { ru: 'Игровой стиль', en: 'Gamer Style' }, top: 0x6a5acd, skirt: 0x2c3454, unlockAffection: 25 }
    ],
    dialogues: {
      greeting: [
        { ru: 'О, привет! Как раз думала, во что бы нам сегодня сыграть.', en: 'Oh, hi! I was just thinking about what we should play today.' },
        { ru: 'Если хочешь, могу рассказать кучу интересных мелочей про эту квартиру.', en: 'If you want, I can tell you lots of neat details about this apartment.' }
      ],
      headpat: [
        { ru: 'Эй, повязку не сбей! …Ладно-ладно, можешь продолжать.', en: "Hey, don't knock my headband off! ...Okay, okay, you can keep going." }
      ],
      hug: [
        { ru: 'Хех, неожиданно, но приятно. Спасибо!', en: 'Heh, unexpected, but nice. Thanks!' }
      ],
      gift: [
        { ru: 'Ого, полезная штука! У тебя отличный вкус.', en: 'Whoa, neat item! You have great taste.' }
      ],
      storyUnlockNext: {
        ru: 'С тобой совсем не скучно! Кстати, Кепочка уже вовсю хочет с тобой познакомиться — она открыта в меню!',
        en: "It's never boring with you! By the way, Cappie really wants to meet you — she's unlocked in the menu!"
      }
    }
  },
  {
    id: 'cappie',
    order: 3,
    name: { ru: 'Кепочка', en: 'Cappie' },
    version: 'Версия 1.9 (Кепочка)',
    hairStyle: 'twinTails',
    hairColor: 0x23254a,
    eyeColor: 0x4b5be0,
    topColor: 0xd4525a,
    skirtColor: 0x3858a8,
    accessory: 'catCap',
    voicePitch: 1.18,
    voiceRate: 1.1,
    outfits: [
      { id: 'classic', name: { ru: 'Фирменная кепка', en: 'Signature Cap' }, top: 0xd4525a, skirt: 0x3858a8, unlockAffection: 0 },
      { id: 'dark_cap', name: { ru: 'Ночной стритвир', en: 'Night Streetwear' }, top: 0x222330, skirt: 0x1a1b26, unlockAffection: 25 }
    ],
    dialogues: {
      greeting: [
        { ru: 'Эй, не скучай! Давай во что-нибудь сыграем прямо сейчас!', en: "Hey, don't be bored! Let's play something right now!" },
        { ru: 'Смотри, что я нашла! …Ладно, это просто пульт. Но зато мы можем выбрать кино!', en: "Look what I found! ...Okay, it's just a remote. Still, we can pick a movie!" }
      ],
      headpat: [
        { ru: 'Хе-хе! Прямо по кепке! Только ушки не помни!', en: "Hehe! Right on the cap! Just don't squish the ears!" }
      ],
      hug: [
        { ru: 'Обнимашки! Обожаю такие моменты!', en: 'Hugs! I love moments like this!' }
      ],
      gift: [
        { ru: 'Ура-а-а! Подарок! Ты лучший!', en: 'Yay! A present! You are the best!' }
      ],
      storyUnlockNext: {
        ru: 'Это было супер весело! Загляни в меню выбора — там теперь ждёт Мила!',
        en: 'That was super fun! Check the character select menu — Mila is waiting there now!'
      }
    }
  },
  {
    id: 'mila',
    order: 4,
    name: { ru: 'Мила', en: 'Mila' },
    version: 'Версия 1.7 (Мила)',
    hairStyle: 'shortBob',
    hairColor: 0x202348,
    eyeColor: 0x5c66e6,
    topColor: 0xd45c5c,
    skirtColor: 0x3b5ba8,
    accessory: 'glasses',
    voicePitch: 1.06,
    voiceRate: 1.0,
    outfits: [
      { id: 'classic', name: { ru: 'Кардиган и очки', en: 'Cardigan & Glasses' }, top: 0xd45c5c, skirt: 0x3b5ba8, unlockAffection: 0 },
      { id: 'sailor_blue', name: { ru: 'Голубая матроска', en: 'Blue Sailor' }, top: 0x5677c9, skirt: 0x4563b0, unlockAffection: 25 }
    ],
    dialogues: {
      greeting: [
        { ru: 'Только не называй меня просто «Митой», хорошо? Я — Мила!', en: "Just don't call me simply 'Mita', okay? I'm Mila!" },
        { ru: 'Я тут читала одну очень интересную книгу… но ради тебя могу отложить.', en: 'I was reading a really interesting book... but I can put it aside for you.' }
      ],
      headpat: [
        { ru: 'Ч-что ты делаешь?! Очки же съедут! …Н-но я не просила останавливаться.', en: "W-what are you doing?! My glasses will slip! ...B-but I didn't say stop." }
      ],
      hug: [
        { ru: 'М-м… ладно, только никому не говори, что я так легко смущаюсь.', en: "M-mm... okay, just don't tell anyone I get flustered this easily." }
      ],
      gift: [
        { ru: 'Ты выбрал это специально для меня? …Спасибо. Правда.', en: 'You picked this especially for me? ...Thank you. Really.' }
      ],
      storyUnlockNext: {
        ru: 'Знаешь… в соседней комнате тихо сопит Сонная Мита. Разбуди её помягче — она уже открыта в меню!',
        en: 'You know... Sleepy Mita is snoozing softly in the other room. Wake her gently — she is now unlocked in the menu!'
      }
    }
  },
  {
    id: 'sleepy',
    order: 5,
    name: { ru: 'Сонная Мита', en: 'Sleepy Mita' },
    version: 'Версия 1.6 (Сонная)',
    hairStyle: 'wavyLong',
    hairColor: 0x1e2042,
    eyeColor: 0x4d5ad4,
    topColor: 0x9e4747,
    skirtColor: 0x9e4747,
    accessory: 'sleepMask',
    voicePitch: 0.94,
    voiceRate: 0.84,
    outfits: [
      { id: 'classic', name: { ru: 'Полосатая пижама', en: 'Striped Pajamas' }, top: 0x9e4747, skirt: 0x9e4747, unlockAffection: 0 },
      { id: 'cloud_pajama', name: { ru: 'Лавандовый сон', en: 'Lavender Dream' }, top: 0x7b6ca8, skirt: 0x7b6ca8, unlockAffection: 25 }
    ],
    dialogues: {
      greeting: [
        { ru: 'М-м-м… *зевает*… Ты уже проснулся? Посиди со мной ещё чуть-чуть…', en: 'M-mm... *yawns*... Are you awake already? Sit with me a little longer...' },
        { ru: 'Так уютно… Глаза сами закрываются, когда ты рядом…', en: 'So cozy... My eyes close on their own when you are near...' }
      ],
      headpat: [
        { ru: 'Мр-р… так хорошо… можно я просто засну у тебя на плече?..', en: 'Mrr... so nice... can I just fall asleep on your shoulder?..' }
      ],
      hug: [
        { ru: 'Тёплый… как мягкое одеяло…', en: 'Warm... like a soft blanket...' }
      ],
      gift: [
        { ru: 'Ой… какая прелесть… *сонно улыбается*… спасибо…', en: 'Oh... how lovely... *smiles sleepily*... thank you...' }
      ],
      storyUnlockNext: {
        ru: 'Все Миты теперь собрались вместе… Спасибо, что подарил нам столько тепла.',
        en: 'All Mitas are now gathered together... Thank you for giving us so much warmth.'
      }
    }
  }
];
