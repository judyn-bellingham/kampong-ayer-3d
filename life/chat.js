'use strict';
// Typing to people on the phone. What the player writes is worked out here, in the browser: which words are in it, what it asks,
// and who is being asked. English and Malay both work, small typing mistakes too. Many answers do something:
// they order food, fetch the boat, set a pin, pay a bill, or invite somebody to dinner.
{
  const pick = (l) => l[(LIFE.rnd() * l.length) | 0],
    money = (c) => LIFE.k.money(c),
    S = () => LIFE.save.s,
    I = () => LIFE.bag.ITEMS,
    cap = (s) => s.charAt(0).toUpperCase() + s.slice(1),
    low = (id) => I()[id].n.replace(/,.*/, '').toLowerCase(),
    name = (id) => (LIFE.villagers.F[id] ? LIFE.villagers.name(id) : LIFE.people.WHO[id].n);

  // ---------- reading
  const SHORT = { u: 'you', ur: 'your', r: 'are', pls: 'please', plz: 'please', thx: 'thanks', ty: 'thanks', tq: 'terima kasih', tqsm: 'terima kasih', tk: 'terima kasih', k: 'ok', okay: 'ok', okey: 'ok', okie: 'ok', yea: 'yes', yeah: 'yes', yep: 'yes', yup: 'yes', ya: 'yes', aye: 'yes', nope: 'no', nah: 'no', wat: 'what', wut: 'what', wru: 'where are you', wya: 'where are you', wyd: 'what are you doing', hru: 'how are you', gm: 'good morning', gn: 'good night', idk: 'i do not know', im: 'i am', whats: 'what is', wheres: 'where is', hows: 'how is', whos: 'who is', dont: 'do not', cant: 'can not', wanna: 'want to', gonna: 'going to', gimme: 'give me', bcs: 'because', cuz: 'because', sis: '', bro: '', lah: '', la: '', bah: '', eh: '', kn: 'kan', yg: 'yang', dgn: 'dengan', x: 'x', tak: 'tidak', nda: 'tidak', inda: 'tidak', indada: 'tiada' },
    NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, couple: 2, few: 3, some: 2, dozen: 9, satu: 1, sebiji: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, lapan: 8, sembilan: 9, sepuluh: 10 },
    // other words for things in the shop and the kitchen; their own names in both languages are added below
    ALIAS = {
      telur: 'egg eggs', beras: 'rice nasi', mi: 'noodle noodles mee maggi indomie ramen', susu: 'milk', teh: 'tea teabag teabags', air: 'water', pisang: 'banana bananas', roti: 'bread toast', biskut: 'biscuit biscuits cookie cookies', sardin: 'sardine sardines', cili: 'chilli chillies chili chilies cili', sayur: 'vegetable vegetables veg greens kangkung kangkong',
      kelapa: 'coconut coconuts', ayam: 'chicken', ambulung: 'sago', binjai: 'binjai', mihun: 'bihun vermicelli', taugeh: 'beansprouts sprouts', santan: 'coconut milk|santan', gula: 'sugar', tepung: 'flour', daun: 'banana leaf|banana leaves|leaf|leaves', serai: 'lemongrass', udang: 'prawn prawns shrimp', payung: 'umbrella umbrellas', hujan: 'raincoat', batik: 'batik shirt', joran: 'fishing rod|rod', joran2: 'carbon rod|better rod', umpan: 'bait', benang: 'gold thread|thread', cat: 'paint|house paint', makanan: 'cat food|makanan kucing', bola: 'ball|cat ball', bulu: 'feather', tilam: 'cat bed|bed for the cat', kerusi: 'armchair chair', lampu: 'floor lamp|lamp', radio: 'radio', akuarium: 'aquarium|fish tank', rak: 'bookshelf|books', pasu: 'plant|palm', tikar: 'mat|carpet|rug', menara: 'cat tree|cat tower', bingkai: 'picture frame|frame',
      bakar: 'ikan bakar|grilled fish', ambuyat: 'ambuyat', katok: 'nasi katok', soto: 'soto', penyaram: 'penyaram', selurut: 'selurut', sambaludang: 'sambal udang|prawn sambal', ketamcili: 'chilli crab|chili crab|crab', ikangoreng: 'fried fish', songket: 'songket',
    },
    PEOPLE = { nini: 'nini siti|nini|grandma|granny|grandmother|nenek', kopi: 'abang kopi|kopi|taxi driver', kedai: 'haji salleh|salleh|shopkeeper|haji', limah: 'mak limah|limah', daud: 'pak daud|daud|fisherman', galeri: 'cik lina|lina', rina: 'cikgu rina|rina|cikgu|teacher', amin: 'amin|the boy', bengkel: 'mechanic' },
    PLACE = { yayasan: 'yayasan|kompleks yayasan|the mall|mall|shopping complex|supermarket|food court', warung: 'warung|restaurant|cafe', kedai: 'the shop|kedai|shop|store', galeri: 'the gallery|gallery|galeri|museum', nini: 'nini siti s house|your house' };

  // plain small letters: no accents, no signs, short forms written out
  const plain = (t) =>
      ` ${t
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[’‘`]/g, "'")
        .replace(/n't\b/g, ' not')
        .replace(/'(s|re|m|ll|ve|d)\b/g, (m, a) => ({ s: ' is', re: ' are', m: ' am', ll: ' will', ve: ' have', d: ' would' })[a])
        .replace(/(\d)\s*[x×]\s*(?=\d)/g, '$1 * ')
        .replace(/(\d)\s*x\b|\bx\s*(\d)/g, ' $1$2 ')
        .replace(/[^a-z0-9$.+*/=%-]+/g, ' ')
        .replace(/([a-z])\1{2,}/g, '$1$1')
        .replace(/\.(?!\d)|(?<=[a-z])[-/]/g, ' ')
        .trim()
        .split(/\s+/)
        .map((w) => (w in SHORT ? SHORT[w] : w))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()} `,
    // how many letters are different, up to 2
    apart = (a, b) => {
      if (Math.abs(a.length - b.length) > 2) return 3;
      let p = [...Array(b.length + 1).keys()],
        pp = null;
      for (let i = 1; i <= a.length; i++) {
        const q = [i];
        for (let j = 1; j <= b.length; j++) {
          q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1));
          if (i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1]) q[j] = Math.min(q[j], pp[j - 2] + 1);
        }
        pp = p;
        p = q;
      }
      return p[b.length];
    };

  // ---------- what can be meant. The first that fits is taken, so the order counts. (w): only for these people
  // whole words only: “.*(?:” may skip words, but never starts or ends in the middle of one
  const T = (s) => new RegExp(` (?:${s.replace(/\.\*\(\?:/g, '(?:.* )?(?:').replace(/\)\.\*/g, ')(?: .*)?')}) `),
    // a short answer counts at the start of a message only: “please” at the end of an order is not a yes
    A = (s) => new RegExp(`^ (?:(?:oh|um|umm|uh|well|hm|hmm|so|but|and|then|ah|eh|aiyah|wah|nini|abang|kopi|mak|pak|haji|cikgu) )*(?:${s})(?: .*)? $`),
    FOODWISH = [
      '.*(?:order|buy|want|send|bring|give me|can i (?:have|get)|i need|would like|beli|mau|mahu|nak|pesan|hantar|minta|kirim).*(?:GOOD).*',
      '(?:NUMB|\\d+) (?:GOOD|kopi|coffee).*',
      '.*(?:GOOD) .*please',
      '.*(?:GOOD) (?:NUMB|\\d+|please)',
      '.*(?:order|buy|want|send|bring|give me|have|get|need|like|beli|mau|mahu|nak|pesan|hantar|minta|kirim) (?:(?:NUMB|\\d+|some|your|hot|cup of) )*(?:kopi|coffee)',
      '(?:kopi|coffee) please',
    ].join('|'),
    MEAN = [
      ['care', T('kill myself|suicide|suicidal|want to die|end my life|hurt myself|self harm|bunuh diri|mau mati')],
      ['repairinfo', T('.*(?:how (?:much|long)|price|cost|costs|expensive|berapa|harga).* (?:repair|repairs|fix|fixing|baiki|take).*|.*(?:repair|repairs|fixing) (?:cost|costs|price|take|takes).*'), 'bengkel'],
      ['police', T('.*(?:police|polis|fine|fines|fined|saman|speed limit|speeding|ticket).*')],
      ['snapped', T('.*(?:line|tali|rod|hook) .*(?:broke|broken|snapped|snaps|breaks|putus|patah).*|.*(?:lost|lose) (?:the|a|my|every) (?:fish|big one).*'), 'daud'],
      ['fishhour', T('.*(?:what time|when|bila|which hour).* (?:fish|fishing|memancing|mancing)'), 'daud'],
      ['interest', T('.*(?:interest|profit|percent).*'), 'bank'],
      ['lostmoney', T('.*(?:lost|stolen|missing|gone|where is).* (?:money|cash|wallet).*'), 'bank'],
      ['catthings', T('.*(?:for (?:my|a|the) (?:cat|cats|kitten|kucing)).*'), 'kedai'],
      ['ibuy', T('.*(?:do you buy|sell you|sell my|buy my|buy fish|can i sell|jual kepada).*'), 'kedai'],
      ['dockhelp', T('.*(?:how (?:do|to|can) (?:i |you )?)(?:dock|park|tie up|land|moor|stop|drive|steer|use|control).*|.*(?:teach me|learn)(?: how)? to (?:drive|dock|steer|park).*')],
      ['iamlost', T('(?:.* )?(?:i am|i got|we are) lost(?: .*)?|.*sesat.*')],
      ['clothes', T('.*(?:clothes|clothing|shirt|dress|outfit|baju|fashion).*')],
      ['friends', T('.*(?:make friends|be friends|more hearts?|hearts?|like me|friendship).*')],
      ['feast', T('.*(?:merry christmas|happy new year|hari raya|eid|happy birthday|deepavali|chinese new year|gong xi|national day).*')],
      ['spelling', T('.*(?:spell|eja) .*'), 'rina'],
      ['capital', T('.*(?:capital|ibu negara|sultan|biggest city).*')],
      ['maths', T('.*(?:maths?|algebra|numbers|fractions|science|history class).*'), 'rina'],
      ['happy', T('.*(?:i (?:won|did it|made it|passed)|i am (?:happy|rich|so happy|excited)|got married|good news|new best).*')],
      ['no', T('.*(?:do not (?:want|need|send)|no thanks|no thank you).*'), 'kedai limah'],
      ['cancelorder', T('.*(?:cancel|batal\\w*|call off|do not (?:send|want)).* (?:order|orders|pesanan|delivery|parcel).*'), 'kedai'],
      ['credit', T('.*(?:pay (?:you )?(?:it )?(?:later|tomorrow|back|next week)|on credit|hutang|for free|percuma).*'), 'kedai limah'],
      ['loan', T('.*(?:loan|credit|borrow|lend|pinjam|mortgage).*'), 'bank'],
      ['night', T('.*(?:good night|sweet dreams|going to (?:bed|sleep)).*')],
      ['potong', T('.*(?:kapten )?(?:potong).*')],
      ['livecat', / (?:want|buy|sell|get|adopt|need) (?:a |an |your |me |some |real |my own |new |the )*(?:cats?|kittens?|kucing) (?!food|tree|bed|ball|feather|toy|teaser|house)/],
      ['predator', T('.*(?:sharks?|crocodiles?|croc|crocs|buaya|snakes?).*')],
      ['fishtalk', T('.*(?:caught|landed) .*'), 'daud'],
      ['thatfish', T('.*(?:where|when|how|what|which|catch|find|best|eat|bila|mana|macam mana).* (?:FISH).*'), 'daud'],
      ['bait', T('.*(?:bait|umpan).*'), 'daud'],
      ['bigfish', T('.*(?:big|bigger|biggest|huge|large|besar).* (?:fish|one|ones|ikan|catch).*'), 'daud'],
      ['wherebuy', T('.*(?:where (?:do|can|could) (?:i|we) (?:get|buy|find)|who sells|do you have|have you got).* (?:GOOD).*'), 'nini kopi limah daud galeri rina bengkel'],
      ['howfish', T('.*(?:teach|how (?:do|to|can)|learn|show me|ajar|cara).* (?:fish|fishing|catch|cast|reel|memancing|mancing).*'), 'daud'],
      ['buyfish', T('.*(?:(?:do|will|would|can|could) you (?:buy|take|want)|sell you|buy my|sell my|jual).*'), 'daud'],
      ['ridefare', T('.*(?:how much|price|cost|costs|charge|berapa|harga).* (?:ride|rides|trip|taxi|fare|tambang|passengers?|kilometre|person).*')],
      ['howmany', T('.*(?:how many|berapa).* (?:people|passengers|orang|penumpang|seats).*')],
      ['partprice', T('.*(?:how much|price|cost|costs|expensive|cheap|cheapest|berapa|harga|buy|sell|new|want|need).* (?:engine|engines|motor|boat|boats|armour|armor|tyres|steel|keel|floats|paint|roof|horn|flag|karaoke|glow|enjin|hp).*'), 'bengkel'],
      ['paintboat', T('.*(?:paint|colour|color|cat|warna).*'), 'bengkel'],
      ['photopay', T('.*(?:how much|pay|price|bayar|berapa).*'), 'galeri'],
      ['cheapest', T('.*(?:cheapest|paling murah).*'), 'kedai'],
      ['needs', T('.*(?:(?:do|did) you (?:need|want) (?:anything|something|help)|can i (?:bring|get|buy) you|what (?:do|would) you (?:need|want|like)|(?:your|you) (?:favourite|favorite|fav)|do you like|suka apa|perlu apa).*')],
      ['cooked', T('.*(?:i|we) (?:just )?(?:cooked|made|baked|prepared) .*(?:FOOD|food|breakfast|lunch|dinner).*')],
      ['learncook', T('.*(?:teach me|learn|show me)(?: how)?(?: to)? (?:cook|cooking|masak).*|.*(?:new|more|which|what) (?:recipes?|dishes|dish).*'), 'nini limah'],
      ['spicy', T('.*(?:spicy|pedas|chilli hot|too hot).*'), 'limah'],
      ['noMeat', T('.*(?:vegetarian|vegan|no meat|without meat|allergic|halal).*'), 'limah'],
      ['delivery', T('.*(?:deliver|delivery|bring it|hantar).*'), 'limah'],
      ['village', T('.*(?:(?:how old|history|sejarah|what|tell me|about|who (?:built|lives)|how many people).*) (?:kampong ayer|kampung ayer|village|kampong|kampung).*')],
      ['raceme', T('.*(?:race (?:me|you|with|against)|(?:want|wanna|let us|lets) (?:to )?race|where .*race|beat you).*')],
      ['hurtboat', T('.*(?:boat|perahu|engine|enjin|hull).* (?:broken|broke|sinking|sank|damaged|holes?|rosak|leaks?|leaking|crashed).*|.*(?:i|we) (?:have )?(?:crashed|sank|flipped|hit).*'), 'nini kopi kedai limah daud galeri rina'],
      ['boatok', / is (?:my|the) (?:boat|perahu) .*(?:ok|fine|good|alright|whole|safe) | how is (?:my|the) (?:boat|perahu) /, 'nini kopi kedai limah daud galeri rina'],
      ['part', /(\d+(?:\.\d+)?) ?(?:%|percent) of (\d+(?:\.\d+)?)/, 'rina nini kedai bank'],
      ['sum', /(\d+(?:\.\d+)?) ?(\+|-|\*|\/|x|plus|minus|times|divided by|tambah|tolak|kali|bahagi) ?(\d+(?:\.\d+)?)/, 'rina nini kedai'],
      ['repair', T('(?:please )?(?:repair|fix|mend|baiki|patch)(?: my| the)?(?: boat| hull| perahu| it)?(?: please)?|.*(?:repair|fix|baiki|holes?|sinking|damage|broken|sank|sunk|crashed).*'), 'bengkel'],
      ['myboatok', T('.*(?:how is|condition|status|hull).*(?:boat|perahu|hull)?.*'), 'bengkel'],
      ['bill', T('.*(?:bill|bil|electric\\w*|elektrik|lights?).*'), 'bank'],
      ['save', T('.*(?:save|put|deposit|simpan|masuk|transfer|move|add).*'), 'bank'],
      ['takeout', T('.*(?:take|withdraw|keluar\\w*|get|give).*'), 'bank'],
      ['balance', T('.*(?:balance|how much|baki|berapa|wallet|account|akaun|savings?|simpanan).*'), 'bank'],
      ['takehome', T('.*(?:take me|bring me|drive me|ride|taxi|hantar aku) (?:back )?(?:to )?(?:home|my house|balik|rumah).*|.*i (?:want|need) to (?:go|get) home.*'), 'kopi'],
      ['fetchboat', T('.*(?:(?:bring|fetch|get|send|deliver|bawa|ambil|hantar).* (?:boat|perahu|bot)|(?:boat|perahu|bot) (?:to me|here|ke sini|ka sini)|pick me up|jemput).*')],
      ['newboat', T('.*(?:need|want|buy|better|get) (?:a |an |the |some )?(?:new |better |faster |bigger )*(?:boat|engine|perahu).*'), 'nini kopi kedai limah daud galeri rina'],
      ['whereboat', T('.*(?:where|find|lost|mana|see).* (?:my |the )?(?:boat|perahu|bot).*|.*(?:boat|perahu|bot).* (?:where|mana|gone|hilang).*')],
      ['theirfood', T('.*what (?:are|did|do|will) you (?:cook|cooking|eat|eating|making|have for).*'), 'nini kopi daud galeri rina'],
      ['lookforme', T('.*(?:which|what|need|missing|want).* (?:photo|photos|picture|pictures|gambar).*|.*(?:photo|photos|picture|pictures|gambar).* (?:need|want|missing|left).*'), 'galeri'],
      ['photo', T('.*(?:photos?|pictures?|gambar|camera).*')],
      ['myorder', T('.*(?:where|when|status|mana|bila|arrive|here yet|come yet).*(?:order|parcel|delivery|package|pesanan|barang).*|.*(?:order|parcel|delivery|pesanan).*(?:where|when|late|yet|mana|sampai).*')],
      ['usual', T('.*(?:the usual|same as (?:last time|before)|again please|macam biasa).*'), 'kedai'],
      ['deal', T('.*(?:deal|cheap|cheapest|offer|discount|sale|special|murah|promosi).*'), 'kedai'],
      ['price', T('.*(?:how much|price|cost|costs|berapa|harga).*')],
      ['invite', T('.*(?:come|eat|dinner|lunch|visit|jemput|datang|makan).* (?:at |to |ke |di |ka )?(?:my (?:house|home|place)|rumah(?: aku| saya)?|with me|with us).*|.*(?:invite|jemput) you.*|.*(?:want|would you like) to (?:eat|come|have (?:dinner|lunch)).*(?:me|over|together)?.*|.*come over.*')],
      ['word', T('.*(?:what (?:does|is) .* mean|meaning|translate|how do you say|in malay|dalam bahasa|maksud|apa itu|teach me (?:.* )?(?:words?|malay|bahasa)).*')],
      ['howcook', T('.*(?:how (?:do|to|can|you|does)|teach|recipe|resipi|cara|macam mana|ajar).* (?:cook|make|masak|buat|prepare|recipe)?.*(?:FOOD).*|.*(?:recipe|resipi|masak) .*(?:FOOD).*')],
      ['howcook', T('.*(?:what (?:do|does) .*(?:need|go)|ingredients?).* (?:FOOD).*'), 'nini limah'],
      ['whatis', T('.*(?:what (?:is|are)|apa itu) (?:a |an |the )?(?:FOOD).*')],
      ['order', T('.*(?:order|buy|need|want|send|bring|give me|have|get|beli|mau|mahu|nak|pesan|hantar|minta|kirim|take|please|sell).*(?:GOOD).*'), 'kedai'],
      ['order', T('(?:NUMB|\\d+) (?:GOOD).*'), 'kedai'],
      ['whatsell', T('.*(?:what (?:do|can|are|is|else).*(?:sell|have|buy|stock)|jual apa|apa ada|ada apa).*'), 'kedai'],
      ['foodwish', T(FOODWISH), 'limah'],
      ['wheresellsbest', T('.*(?:sell|sells|popular|jual).*'), 'limah'],
      ['menu', T('.*(?:menu|what (?:do|can|are|is|else).*(?:sell|cook|cooking|have|eat|serve)|for (?:lunch|dinner)|jual apa|apa ada|ada apa|masak apa).*'), 'limah'],
      ['about', T('.*(?:tell me about|who built|how old is|what is|history of|do you know).* (?:SITE).*')],
      ['whopic', T('.*(?:(?:who|siapa) (?:is|are|was)?|tell me about|do you know|kenal|about) (?:the )?(?:FOLK).*')],
      ['where', T('.*(?:where (?:is|are|can|do|s)|where|how (?:do i|to) (?:get|go)|find|looking for|way to|take me to|show me|mana|arah|jalan ke|cari).* (?:FOLK|SITE).*|(?:FOLK|SITE) (?:where|mana|di mana).*')],
      ['whereyou', T('.*(?:where (?:are|r) you|mana kita|kita di ?mana|di ?mana kita|di ?mana kau|kau di ?mana|where do you live|your house|are you home|di rumah).*')],
      ['doing', T('.*(?:what (?:are|r) you (?:doing|up to)|what is up|sup|wassup|whats up|buat apa|apa (?:kana )?buat|sibuk|busy).*')],
      ['howare', T('.*(?:how (?:are|r) (?:you|things)|how (?:is|was) (?:it going|life|everything|(?:your|the) (?:day|morning|week))|did you sleep|you (?:ok|good|well|fine)|apa khabar|apa kabar|apakhabar|khabar|sihat).*')],
      ['forecast', T('.*(?:tomorrow|esok|weekend|later|petang|tonight).*(?:rain|weather|hujan|cuaca|sunny|storm).*|.*(?:rain|weather|hujan|cuaca|sunny|storm).*(?:tomorrow|esok).*')],
      ['weather', T('.*(?:weather|rain|raining|rains|sunny|storm|hot today|cuaca|hujan|panas|ribut|umbrella).*')],
      ['hours', T('.*(?:(?:are|r|is) .*(?:open|closed)|opening hours|when (?:do|does) .*(?:open|close)|what time .*(?:open|close)|buka|tutup).*')],
      ['time', T('.*(?:what time|the time|pukul berapa|jam berapa|what day|hari apa).*')],
      ['bites', T('.*(?:what|which|where|when|how|apa|mana|any|ada|best|bait|umpan).*(?:fish|fishing|bite|bites|biting|ikan|memancing|mancing|siakap|catch).*|.*(?:fish|ikan) (?:apa|what|where|mana|now).*')],
      ['fishtalk', T('.*(?:fish|fishing|caught|ikan|memancing|siakap|catch).*')],
      ['cook4me', T('.*(?:what (?:should|can|do) i (?:cook|eat|make)|masak apa|makan apa|what is for (?:breakfast|lunch|dinner|supper)|(?:i am |so |very )?(?:hungry|starving)|lapar|something to eat).*')],
      ['cat', T('.*(?:cats?|kitten|kucing|comot|meow).*')],
      ['foodwish', T(FOODWISH)],
      ['quiz', T('.*(?:quiz|question|test me|ask me|soalan|kuiz).*'), 'rina'],
      ['task', T('.*(?:bored|what (?:should|can|do|must) i do|(?:any |a |my )?(?:task|tasks|job|jobs|work|mission)|need (?:any )?help|can i help|help you|bosan|kerja|tugas).*')],
      ['race', T('.*(?:race|how fast|fast|faster|fastest|speed|engine|engines|horsepower|hp|twin|115|laju|lumba|enjin).*')],
      ['pay4', T('.*(?:poor|broke|no money|need money|earn|make money|get rich|duit|lend|borrow|pinjam).*')],
      ['tired', T('.*(?:tired|sleepy|exhausted|letih|mengantuk|penat).*')],
      ['sad', T('.*(?:sad|lonely|crying|cry|upset|depressed|stressed|sick|unwell|scared|sedih|sakit|takut|stress|bad day).*')],
      ['school', T('.*(?:school|exam|homework|study|studying|sekolah|belajar|peperiksaan|university|class).*')],
      ['joke', T('.*(?:joke|funny|make me laugh|lawak|kelakar).*')],
      ['story', T('.*(?:story|stories|cerita|old days|dulu|when you were).*')],
      ['name', T('.*(?:what is your name|who are you|your name|siapa nama|siapa kita|siapa kau|introduce).*')],
      ['age', T('.*(?:how old|your age|umur|birthday).*')],
      ['robot', T('.*(?:robot|bot|ai|real person|chatgpt|computer|human).*')],
      ['sorry', T('.*(?:sorry|maaf|apolog\\w*|my bad).*')],
      ['thanks', T('.*(?:thanks|thank|terima kasih|makasih|appreciate|kasih).*')],
      ['love', T('.*(?:(?:i )?love (?:you|u|it)|miss you|rindu|sayang|(?:your (?:food|cooking|shop|soto|sambal|tea) (?:is|was) .*(?:good|great|nice|best|delicious|amazing|yummy))|delicious|sedap|you are (?:the best|great|nice|kind|awesome|amazing|cool|funny|beautiful)|best (?:grandma|cook)|good job|baik hati|terbaik).*')],
      ['rude', T('.*(?:stupid|idiot|dumb|ugly|hate you|shut up|bodoh|bangang|buduh|liar|suck|sucks|terrible|worst|useless|go away|annoying|fat|loser).*')],
      ['swear', T('.*(?:fuck\\w*|shit|bitch|asshole|damn|babi|pukimak|sial\\w*).*')],
      ['coming', T('.*(?:(?:i am|we are) (?:coming|on my way|on the way)|on my way|i (?:will|shall) (?:be there|come|visit|stop by|drop by)|see you soon).*')],
      ['hello', T('(?:hi|hello|hey|hai|helo|yo|hiya|salam|assalamualaikum|waalaikumsalam|good (?:morning|afternoon|evening|day)|selamat (?:pagi|petang|tengahari|malam)|morning)(?: .*)?')],
      ['bye', T('.*(?:bye|goodbye|see you|selamat malam|jumpa lagi|see you later|talk later|got to go|ttyl).*')],
      ['haha', A('(?:(?:ha){2,}h?|(?:he){2,}|lol|lmao|rofl|xd|(?:ha )+)')],
      ['yes', A('(?:yes|ok|sure|alright|fine|boleh|baik|setuju|please|do it|go ahead|confirm|correct|deal|of course|great|perfect|jadi)')],
      ['no', A('(?:no|not (?:now|today|really|yet)|tidak|cancel|stop|never|tidak payah|batal|maybe later|wait|forget it)')],
      ['why', A('(?:why|kenapa|how come|mengapa)')],
      ['can', T('.*(?:what can (?:you|i)|what do you (?:sell|have)|help|tolong|how does this work|what do you do|apa boleh).*')],
      ['wow', A('(?:wow|really|seriously|cool|nice|omg|awesome|betul|iakah|yakah|interesting)')],
    ];

  // ---------- small talk, for each person. '*' is for everybody else
  const SAY = {
    hello: {
      nini: ['Sayang! Have you eaten?', 'There you are! I was just thinking of you.', 'Waalaikumsalam, sayang. Speak louder. Oh wait, you’re writing.'],
      kopi: ['Oi! Kopi here. Where to?', 'Hello, captain. I’m only typing because I’m waiting for a passenger.'],
      kedai: ['Welcome, welcome! What can I send you today?', 'Good day! The shop is open, the boat is ready.'],
      limah: ['Yes, yes, hello. Quickly, my oil is hot.', 'Hello! If this is about my sambal, the answer is: more chillies.'],
      daud: ['Hm. Hello.', 'You write? I’m holding a line. One hand.'],
      galeri: ['Hello! How is my favourite photographer?', 'Hi! It’s quiet in the gallery today.'],
      rina: ['Good day! Full sentences, please. I’m joking. A little.', 'Hello! No homework questions after nine.'],
      bengkel: ['Workshop. What did you hit?', 'Hello. Still floating?'],
      bank: ['Good day. You can write “balance”, “save $5”, “take out $5” or “pay my bill”.'],
    },
    howare: {
      nini: ['My knees complain, the rest of me is happy. And you, sayang?', 'Better now that somebody writes to me.'],
      kopi: ['Busy river, cold coffee. So: normal.', 'My back hurts, my engine coughs. We match.'],
      kedai: ['Business is good, alhamdulillah. The biscuits are nearly gone!', 'Always well when a customer writes.'],
      limah: ['Hot! In here it is always hot. How are you? Eating properly?'],
      daud: ['Same as the river. Up and down.', 'Good. The fish aren’t.'],
      galeri: ['Very well, thank you! A school class was here. Only one of them tried to climb the model boat.'],
      rina: ['Fine, thank you. Thirty notebooks to go, then I’m even better.'],
      bengkel: ['Seven boats, one hammer. You tell me.'],
      bank: ['We are a bank. We are always steady.'],
    },
    thanks: {
      nini: ['Sama-sama, sayang.', 'Don’t thank me, visit me.'],
      kopi: ['No problem. Tell your friends. Tell them quickly, there’s competition.'],
      kedai: ['Sama-sama! Come again!'],
      limah: ['You’re welcome. Now eat something.'],
      daud: ['Hm.', 'It’s nothing.'],
      galeri: ['With pleasure!'],
      rina: ['You’re welcome. Good manners, ten points.'],
      '*': ['You’re welcome.'],
    },
    sorry: { nini: ['Forgiven, before you wrote it.'], limah: ['Sorry doesn’t peel onions. But all right.'], daud: ['The river forgets. So do I.'], '*': ['Don’t worry about it.', 'All good.'] },
    bye: { nini: ['Goodbye, sayang. Take a jacket. I know it’s hot. Take it.'], kopi: ['See you on the water. Wave!'], limah: ['Go, go. My pan is calling.'], daud: ['Hm. Bye.'], rina: ['Goodbye! And read something before you sleep.'], '*': ['Goodbye! Selamat jalan.', 'See you!'] },
    love: { nini: ['I love you more. And I’m older, so I started earlier.', 'Now I have something in my eye. It’s the onions.'], kopi: ['Aw. That’s still two dollars, though.'], kedai: ['Ha! For that you get my best smile. Not a discount.'], limah: ['Flattery! Go on.', 'I know. But it’s good to have it in writing.'], daud: ['… Hm. You too.'], galeri: ['You’re very kind! You made my day.'], rina: ['Thank you! That goes on my wall.'], bank: ['Thank you. We value you at exactly what is in your account.'], '*': ['That’s kind of you!'] },
    rude: { nini: ['I washed your hair when you were two. Try that again, politely.'], kopi: ['Big words from somebody I have to fetch the boat for.'], kedai: ['Such language, in a shop with biscuits!'], limah: ['Say that to my face, when I’m holding the big spoon.'], daud: ['The river has called me worse.'], rina: ['That is not how we talk. Please write a better sentence.'], '*': ['That wasn’t nice.'] },
    swear: { nini: ['My eyes! Go and wash your thumbs.'], rina: ['That word is not on this week’s list.'], '*': ['Mind your language, please.'] },
    joke: {
      nini: ['Your grandfather once shouted at a log for an hour because he thought it was a crocodile. The log won.'],
      kopi: ['Why do boats never argue? They’re afraid of a falling-out. … Falling out. Of the boat. Never mind.'],
      kedai: ['A man asks: “Are these eggs fresh?” I say: “They haven’t even been introduced.”'],
      limah: ['A customer said my sambal was too mild. He’s still drinking water.'],
      daud: ['A fish walks into a net. That’s it. That’s how it works.'],
      galeri: ['A visitor asked me which painting was the window. It was the window.'],
      rina: ['Why did the maths book look sad? It had too many problems.'],
      bengkel: ['A customer said: “It only leaks at the bottom.” Yes. That is where the water is.'],
      bank: ['We don’t joke. We lost interest.'],
    },
    story: {
      nini: ['When I was little, the market came to us: twenty boats, tied together, selling everything. We bought fish through the kitchen window.', 'Your grandfather proposed on that landing. He was so nervous that he fell in. I said yes to the hat.'],
      daud: ['Once a crocodile followed my boat for an hour. I gave it my lunch. We both felt better.'],
      kopi: ['I once drove a bride to three weddings in one day. The first two were the wrong address.'],
      limah: ['My mother cooked for two hundred people on one fire. When I burn one pan, I hear her laugh.'],
      kedai: ['My grandfather’s shop was a boat. If you were rude, he sold you the wet rice.'],
      galeri: ['In 1521 a sailor named Pigafetta came here and wrote down everything he saw. I like to think that somebody waved at him.'],
      '*': ['Ask Nini Siti for stories. Bring tea, and time.'],
    },
    name: { nini: ['I’m your grandmother! Did you fall on your head?'], kopi: ['Abang Kopi. Water taxi, thirty years, no license plate.'], kedai: ['Haji Salleh, at your service: rice, rope and good advice.'], limah: ['Mak Limah. The best cook of the village. Ask anybody. Ask me.'], daud: ['Daud. I fish.'], galeri: ['Lina, from the gallery. I look after pictures and stories.'], rina: ['Cikgu Rina. I teach at the school, mostly patience.'], bengkel: ['The boat workshop. We fix what you hit.'], bank: ['Your bank.'] },
    age: { nini: ['Old enough to know, and too old to say.'], kopi: ['Older than my engine, younger than my jokes.'], limah: ['Forty-nine. Again.'], daud: ['I stopped counting at the third boat.'], rina: ['A teacher never gives away the answer.'], '*': ['Old enough!'] },
    robot: { nini: ['A robot? With these knees?'], rina: ['I’m a person in a game, and I know my lines well. That’s more than some of my pupils.'], '*': ['I live in this game, if that’s what you mean. But I do read what you write.'] },
    tired: { nini: ['Then go to bed, sayang! The river will still be there tomorrow.'], limah: ['You need soto. Hot. Now.'], daud: ['Sit down. Look at the water. Works for me.'], '*': ['Sit down for a while, eat something, or sleep. The village doesn’t run away.'] },
    sad: { nini: ['Oh, sayang. Come and sit with me. We don’t have to talk. I have tea and too many biscuits.'], kopi: ['Bad days pass like bad weather. Drive slowly, look at the water. I’m around.'], limah: ['Come to the warung. The first bowl is for the stomach, the second for the heart.'], daud: ['Hm. Come and sit by the water. I won’t ask anything.'], rina: ['I’m sorry to hear that. Talk to somebody you trust today, will you? It helps more than people think.'], '*': ['I’m sorry to hear that. I hope tomorrow is kinder.'] },
    school: { nini: ['Study well, and eat before the exam. An empty stomach forgets everything.'], rina: ['Little and often! Twenty minutes, then a break. And explain it to somebody else, then you know if you understood it.'], kopi: ['I failed maths. Now I count money all day. Study.'], '*': ['Good luck with it! You can do it.'] },
    race: { kopi: ['Speed? Horsepower and weight, that’s all. With 40 horses you do 48 an hour. With twin 115s nearly a hundred. My advice: buy brakes first. There are no brakes.'], bengkel: ['It’s simple: more horsepower, less weight. 40 hp gives you 48 km/h, 60 hp 57, 90 hp 67, twin 115s 96. Come by and I’ll put one in.'], daud: ['Fast boats scare the fish.'], nini: ['Not too fast, sayang! I can see you from my window.'], '*': ['For speed, ask the boat workshop. More horsepower, less weight.'] },
    pay4: { nini: ['Money comes to those who get up early. Sell fish, cook for people. And I might have a little job for you.'], kopi: ['Carry passengers! Nobody gets rich, but you hear everything.'], kedai: ['Bring me fish, or work a shift in my shop. I pay the same day.'], limah: ['Cook for my guests. Three stars, six dollars. My warung is open until eight.'], daud: ['Sell me your catch. I pay better than the shop.'], galeri: ['Photograph the sights! I pay for each one.'], rina: ['Answer my question of the day. It pays, and you learn something.'], bank: ['We suggest earning more than you spend.'], '*': ['Work for it, like the rest of us!'] },
    wow: { daud: ['Hm.'], '*': ['I know!', 'Really.', 'Isn’t it?'] },
    haha: { nini: ['I like it when you laugh.'], daud: ['Hm. Ha.'], '*': ['Ha! I’m glad somebody laughs.', 'Hehe.'] },
    why: { nini: ['Because I say so, sayang.'], rina: ['An excellent question. “Why” is where every lesson starts.'], daud: ['Ask the river.'], '*': ['Good question. I don’t know.', 'That’s just how it is here.'] },
  };
  // the same in Malay, for those who write in Malay
  const MS = {
    hello: { nini: ['Sayang! Sudah makan?'], daud: ['Hm. Hai.'], '*': ['Hai! Apa khabar?'] },
    howare: { nini: ['Khabar baik, sayang. Lutut saja yang sakit.'], daud: ['Baik. Ikan yang tidak baik.'], '*': ['Khabar baik, terima kasih! Kita bagaimana?'] },
    thanks: { '*': ['Sama-sama!'] },
    sorry: { '*': ['Tidak apa-apa.'] },
    bye: { '*': ['Selamat jalan! Jumpa lagi.'] },
    love: { nini: ['Nini pun sayang kamu.'], '*': ['Terima kasih! Baik hati kita.'] },
  };
  const MALAY = T('.*(?:apa|khabar|kabar|terima|kasih|selamat|saya|aku|kita|kau|mana|berapa|tidak|sayang|maaf|jumpa|lagi|hujan|cuaca|makan|lapar|mau|mahu|nak|ada|boleh|ikan|kucing|rumah|beli|tolong|esok|harga|perahu|bila|siapa|assalamualaikum|salam|baik|pun|dengan|saja|sihat).*');
  const WORDS = { 'terima kasih': 'thank you', 'sama-sama': 'you’re welcome', 'selamat pagi': 'good morning', 'selamat malam': 'good night', 'apa khabar': 'how are you', sedap: 'delicious', makan: 'to eat', ikan: 'fish', kucing: 'cat', rumah: 'house', perahu: 'boat', sungai: 'river', hujan: 'rain', air: 'water', nasi: 'rice, cooked', beras: 'rice, before it is cooked', kampong: 'village', ayer: 'water, in the old spelling', tambang: 'the fare, or a boat that carries people for one', jeti: 'jetty', katok: 'to knock', sayang: 'dear, or love', laju: 'fast', perlahan: 'slowly', pasar: 'market', cikgu: 'teacher', nini: 'grandmother or grandfather, in Brunei', abang: 'older brother', kuih: 'small cakes and sweets', ambuyat: 'sago starch stirred with hot water, eaten with a candas', candas: 'the bamboo fork for ambuyat' };
  const KNOW = {
    nini: 'Your grandmother. She knows everything, and says half of it.',
    kopi: 'He drives a water taxi. If you hear bad jokes on the river, that’s him.',
    kedai: 'He has the shop. Honest scales, long stories.',
    limah: 'She cooks at the warung. Don’t call her sambal mild.',
    daud: 'The old fisher. Few words, many fish.',
    galeri: 'She looks after the gallery, and collects photos and stories.',
    rina: 'She teaches at the school. Has a question for everybody, every day.',
    amin: 'A boy with fast legs, a yellow shirt and a cat named Comot.',
    bengkel: 'They repair boats. Yours, mostly.',
  };
  const HELP = {
    nini: 'ask me about the weather, what to cook, recipes, stories, or where people are',
    kopi: 'write “bring my boat” or “take me home”, ask where your boat is, or how to get somewhere',
    kedai: 'write what you need, like “2 eggs and rice”. Or ask for a price, or today’s offer',
    limah: 'ask for a recipe, what sells well, or what to eat',
    daud: 'ask what bites now, or where to fish',
    galeri: 'ask which photos I still need, or where a sight is',
    rina: 'ask what a word means, let me do your sums, or say “ask me a question”',
    bengkel: 'write “fix my boat”, or ask how fast an engine is',
    bank: 'write “balance”, “save $5”, “take out $5” or “pay my bill”',
  };
  const LOST = {
    nini: ['My glasses are somewhere, sayang. What do you mean?', 'You young people and your words.'],
    kopi: ['The engine is loud, say that again?', 'I read it twice. Still nothing.'],
    kedai: ['Is that something I sell?', 'I don’t have that on my shelf. Or do I?'],
    limah: ['What? I have flour on the screen.', 'Is that a dish?'],
    daud: ['Hm?', 'Too many words.'],
    galeri: ['I’m not sure I follow.', 'That one is new to me!'],
    rina: ['Could you say that in another way?', 'Interesting. What exactly is the question?'],
    bengkel: ['Is that a boat part?', 'I only speak boat.'],
    bank: ['We did not understand your request.'],
  };

  // what one can write to each of them, as buttons for a start
  const IDEAS = {
    nini: ['What should I cook?', 'Will it rain today?'],
    kopi: ['Bring my boat', 'Take me home'],
    kedai: ['What is cheap today?', 'Where is my order?'],
    limah: ['What’s on the menu?', 'What sells well?'],
    daud: ['What bites now?'],
    galeri: ['Which photos do you need?'],
    rina: ['Teach me a word'],
    bengkel: ['Fix my boat', 'How fast is 90 hp?'],
    bank: ['Balance', 'Pay my bill'],
  };

  LIFE.add('chat', {
    IDEAS,
    draft: {}, // what is half written, for each person
    ctx: {}, // what the talk is about: { yes, no, t, last }
    wait: {}, // who is typing now

    // ---------- the lists of words, put together once
    learn() {
      if (this.ear) return;
      const esc = (s) => s.trim().replace(/[^a-z0-9 ]/g, ''),
        good = {};
      for (const id in I()) {
        const it = I()[id];
        for (const n of [it.n, it.m]) good[plain(n.replace(/,.*/, '')).trim()] ??= id;
      }
      for (const id in ALIAS) if (I()[id]) for (const n of ALIAS[id].includes('|') ? ALIAS[id].split('|') : ALIAS[id].split(' ')) good[n.trim()] = id;
      delete good.teman;
      const site = {};
      for (const p of LIFE.maps.places()) if (!p.who && p.k != 'home' && p.k != 'boat') for (const n of [p.n, p.n.replace(/^(The|Kampong) |,.*| Mosque$/g, '')]) site[plain(n).trim()] ??= p;
      for (const [n, k] of [['mosque', 'Omar ‘Ali Saifuddien Mosque'], ['masjid', 'Omar ‘Ali Saifuddien Mosque'], ['golden mosque', 'Omar ‘Ali Saifuddien Mosque'], ['bridge', 'Saleha Bridge'], ['waterfront', 'City waterfront'], ['city', 'City waterfront'], ['bandar', 'City waterfront'], ['police', 'Police station'], ['school', 'Haji Tarif Primary School'], ['museum', 'The Gallery']]) {
        const p = LIFE.maps.places().find((q) => q.n == k);
        if (p) site[n] = p;
      }
      for (const id in PLACE) for (const n of PLACE[id].split('|')) site[n] = { ...LIFE.places.door(id) };
      site.workshop = site['boat workshop'] = LIFE.maps.places().find((p) => p.k == 'Workshops');
      const H = LIFE.house.at(LIFE.house.CX, 22.3);
      for (const n of ['my house', 'home', 'my home', 'rumah kitani', 'rumah aku']) site[n] = { x: H[0], z: H[1], n: 'Home', foot: 1 };
      const folk = {};
      for (const id in PEOPLE) for (const n of PEOPLE[id].split('|')) folk[n] = id;
      const all = (o) => Object.keys(o).filter(Boolean).sort((a, b) => b.length - a.length).map(esc).join('|'),
        dish = Object.keys(good).filter((n) => I()[good[n]].dish || I()[good[n]].hot),
        F = LIFE.fish.FISH,
        fish = { catfish: 'baung', prawn: 'udang', prawns: 'udang', snapper: 'merah', lobster: 'udang' };
      for (const id in F) for (const n of [F[id].n, F[id].m]) fish[plain(n).trim()] = id;
      this.fish = fish;
      const swap = (re) => new RegExp(re.source.replace(/\bFISH\b/g, all(fish)).replace(/GOOD/g, `(?:${all(good)})s?`).replace(/FOLK/g, all(folk)).replace(/SITE/g, all(site)).replace(/FOOD/g, dish.sort((a, b) => b.length - a.length).map(esc).join('|')).replace(/NUMB/g, Object.keys(NUM).join('|')));
      this.good = good;
      this.site = site;
      this.folk = folk;
      this.ear = MEAN.map(([k, re, who]) => [k, swap(re), who?.split(' ')]);
      // every word that means something, to put typing mistakes right
      const w = new Set();
      for (const [, re] of this.ear) for (const m of re.source.match(/[a-z]{4,}/g)) w.add(m);
      for (const m of [good, site, folk, NUM, WORDS]) for (const n of Object.keys(m)) for (const q of n.split(' ')) if (q.length > 2) w.add(q);
      for (const q of 'the and for that this with have from your what when there their about would could should please much many very just like know think want need good time today morning night really going come came make made take back over also well only even some them they been were will more than then here'.split(' ')) w.add(q);
      this.words = w;
      this.list = [...w];
    },
    // the message with small mistakes put right
    spell(s) {
      return ` ${s
        .trim()
        .split(' ')
        .map((q) => {
          if (q.length < 4 || /\d/.test(q) || this.words.has(q)) return q;
          let best = q,
            m = q.length > 7 ? 2.5 : 1.5;
          for (const v of this.list) {
            if (v.length < 4 || (v[0] != q[0] && v[1] != q[0])) continue;
            const d = apart(q, v) + (v[0] == q[0] ? 0 : 0.4);
            if (d < m) {
              m = d;
              best = v;
            }
          }
          return best;
        })
        .join(' ')} `;
    },
    // which things from the shop are named, and how many of each
    basket(s) {
      const l = [];
      let t = s.replace(/ (?:no|not|without|but no|tanpa|instead of) (?:any |the |more )?[a-z]+(?= )/g, (m) => (/ (?:no|not) (?:problem|thanks|more|so|too|now|just|only)$/.test(m) ? m : ' | '));
      for (const n of Object.keys(this.good).sort((a, b) => b.length - a.length)) {
        for (;;) {
          const m = new RegExp(` (?:(\\d+|${Object.keys(NUM).join('|')}) (?:of |more |packs? of |bottles? of |bags? of |cans? of |biji |bungkus |helai |ekor )?)?${n}s?(?: (\\d+)(?= (?:and |dan |please |[|]|$)))? `).exec(t);
          if (!m) break;
          const k = m[1] || m[2],
            id = this.good[n],
            c = Math.max(1, Math.min(9, +k || NUM[k] || 1)),
            most = +k > 9,
            o = l.find((q) => q.id == id);
          o ? (o.n = Math.min(9, o.n + c)) : l.push(most ? { id, n: c, most } : { id, n: c });
          t = t.replace(m[0], m[1] && m[2] ? ` | ${m[2]} ` : ' | ');
        }
      }
      return l;
    },
    of: (o, s) => {
      let b = null;
      for (const n in o) if (s.includes(` ${n} `) && (!b || n.length > b.length)) b = n;
      return b;
    },
    // what does it mean, for this person? Returns [name, words]
    mean(who, text) {
      this.learn();
      const raw = plain(text),
        s = this.spell(raw);
      if (!raw.trim()) return ['blank', s];
      // a bare list for the shop is an order, whatever else the words could mean
      if (who == 'kedai' && !/ (how|much|price|cost|berapa|harga|where|mana|cheap|deal|sell|you buy) /.test(s)) {
        const l = this.basket(s);
        if (l.length && s.trim().split(' ').length <= l.length * 3 + 1) return ['order', s];
      }
      for (const [k, re, w] of this.ear) if ((!w || w.includes(who)) && (re.test(s) || re.test(raw))) return [k, re.test(s) ? s : raw];
      if (who == 'kedai' && this.basket(s).length) return ['order', s];
      if (this.of(this.folk, s)) return ['whopic', s];
      if (this.of(this.site, s)) return ['where', s];
      return ['lost', s];
    },

    // ---------- sending and answering
    send(w, text) {
      const s = S();
      text = text.trim().slice(0, 160);
      if (!text) return;
      s.msgs.push({ w, t: text, d: s.day, h: s.h ?? 0, me: 1, u: 0, q: '' });
      if (s.msgs.length > 80) s.msgs.shift();
      this.draft[w] = '';
      LIFE.save.soon();
      LIFE.emit('typed', w);
      // one of the answers that were offered, in other words?
      const l = LIFE.people.thread(w),
        q = LIFE.people.REPLY[l.length > 1 && !l[l.length - 2].me ? l[l.length - 2].q : ''],
        mine = new Set(plain(text).trim().split(' ')),
        near = q?.map((r) => [r, plain(r[0]).trim().split(' ')]).find(([, k]) => k.filter((v) => mine.has(v)).length / k.length > 0.6);
      if (near) return this.type(w, 1.6, near[0][1]);
      let r;
      try {
        r = this.reply(w, text);
      } catch (e) {
        r = pick(LOST[w] || LOST.kedai);
        console.warn(e);
      }
      if (r) this.type(w, Math.min(3.6, 0.9 + r.length * 0.018), () => LIFE.people.msg(w, r));
    },
    // the dots while somebody writes
    type(w, t, f) {
      this.wait[w] = (this.wait[w] || 0) + 1;
      LIFE.people.later(t, () => {
        this.wait[w] = Math.max(0, this.wait[w] - 1);
        f();
      });
    },
    small(k, w, ms) {
      const o = (ms && MS[k]) || SAY[k],
        l = o[w] || o['*'] || SAY[k][w] || SAY[k]['*'],
        c = (this.ctx[w] ??= {}),
        n = l.length > 1 ? l.filter((v) => v !== c.said) : l;
      return (c.said = pick(n));
    },
    menu() {
      const W = LIFE.work;
      return `Today: ${W.MENU.map((d) => `${low(d)} ${money(W.price(d))}`).join(', ')}. Come to the warung and eat it hot.`;
    },
    pin(p, n = p.n) {
      LIFE.route.set({ x: p.x, z: p.z, n, foot: p.foot });
    },
    ask(w, yes, no) {
      Object.assign((this.ctx[w] ??= {}), { yes, no, t: LIFE.clock.now + 2 });
    },
    call(w, n) {
      const c = LIFE.people.calls(w).find((q) => q.n.startsWith(n));
      return !c ? null : c.off ? `${cap(c.off.replace(/\.$/, ''))}.` : c.go();
    },

    reply(w, text, as) {
      const m = this.mean(w, text),
        k = as || m[0],
        s = m[1],
        c = (this.ctx[w] ??= {}),
        st = S(),
        C = LIFE.clock,
        V = LIFE.villagers,
        { SV } = LIFE.k,
        ms = MALAY.test(s);
      c.last = k;
      // yes and no belong to the question before
      if (c.yes && C.now < c.t) {
        const { yes, no } = c,
          small = SAY[k] || ['lost', 'can', 'why', 'wow'].includes(k);
        if (k == 'no' || (small && k != 'yes' && / (?:no|not|dont|tidak|cancel|never) /.test(s))) return ((c.yes = null), no?.() || pick(['All right, then not.', 'No problem.']));
        if (k == 'yes' || k == 'thanks' || (small && / (?:yes|yea|ok|sure|please|boleh|great|perfect) /.test(s))) return ((c.yes = null), yes());
        if (k != 'price') c.yes = null; // “how much is it?” does not take the offer away
      }
      if (SAY[k]) {
        if (V.F[w] && st.wrote[w] != st.day && !['rude', 'swear'].includes(k)) {
          // it is nice to be written to, once a day
          st.wrote[w] = st.day;
          V.like(w, 2);
        }
        if ((k == 'rude' || k == 'swear') && V.F[w]) V.like(w, -4);
        if (k == 'sorry' && V.F[w]) V.like(w, 1);
        return this.small(k, w, ms);
      }
      const item = () => {
          const l = this.basket(s);
          return l.length ? l[0].id : null;
        },
        amount = () => {
          const m = /\$? ?(\d+(?:\.\d+)?)/.exec(s);
          return / (all|everything|semua) /.test(s) ? 1e9 : m ? Math.round(+m[1] * (/ cents? | sen /.test(s) ? 1 : 100)) : 0;
        };
      switch (k) {
        case 'care':
          return 'Please stop for a moment, because this matters more than any game. You don’t have to carry this alone. Tell somebody close to you right now, a parent, a teacher or a friend, or call your local emergency number. I’m glad you wrote it down. Now say it to a real person, please.';
        case 'blank':
          return pick(['?', 'You sent me a picture I can’t read.']);
        case 'sum': {
          const m = /(\d+(?:\.\d+)?) ?(\+|-|\*|\/|x|plus|minus|times|divided by|tambah|tolak|kali|bahagi) ?(\d+(?:\.\d+)?)/.exec(s),
            a = +m[1],
            b = +m[3],
            o = m[2],
            r = '+plustambah'.includes(o) ? a + b : '-minustolak'.includes(o) ? a - b : '*xtimeskali'.includes(o) ? a * b : b ? a / b : null;
          return r == null ? 'You can’t divide by nothing. Not even in this village.' : `${w == 'rina' ? 'Correct answer:' : 'I count on my fingers, but:'} ${+r.toFixed(3)}.`;
        }
        // ---- boats
        case 'repair':
          return this.call('bengkel', 'Repair') || 'Come by the workshop.';
        case 'myboatok':
          return this.call('bengkel', 'Ask how');
        case 'fetchboat': {
          if (w != 'kopi') return `For that, write to Abang Kopi. He fetches boats.`;
          const q = LIFE.people.calls('kopi')[0];
          if (q.off) return `${cap(q.off)}.`;
          this.ask(w, () => this.call('kopi', 'Bring'));
          return `I can bring her to you. ${q.r}. Shall I?`;
        }
        case 'whereboat':
          return w == 'kopi' ? this.call('kopi', 'Ask where my boat') : (LIFE.out ? (this.pin({ x: LIFE.k.G.x, z: LIFE.k.G.z, n: 'Your boat' }), 'I can see it from here. I put a pin on your map.') : 'You’re sitting in it, no?');
        // ---- the shop
        case 'order': {
          const plate = this.basket(s);
          if (plate.length && plate.every((q) => LIFE.work.MENU.includes(q.id))) return this.reply(w, text, 'foodwish');
          const M = LIFE.market,
            l = this.basket(s)
              .map((q) => (q.id == 'joran' ? { ...q, id: 'joran2' } : q)) // the old rod is grandfather's; the shop has the better one
              .filter((q) => I()[q.id].c);
          if (!l.length) return `I don’t sell that, but the river might have it. What else?`;
          const most = l.some((q) => q.most) ? 'Nine of a kind is all that fits in one box. ' : '';
          for (const q of l) {
            delete q.most;
            if (I()[q.id].one) q.n = 1;
          }
          const t = M.total(l),
            f = M.fee(l);
          if (SV.cash < t) return `${cap(M.words(l))}: that makes ${money(t)}. You have ${money(SV.cash)}. Sell me some fish first!`;
          this.ask(w, () => (M.order(l) ? `Packed! ${cap(M.words(l))}, on your landing at ${M.when(st.orders[st.orders.length - 1].at)}.` : 'Too many orders at once! Let the boat come back first.'));
          return `${most}${cap(M.words(l))}: ${money(t)}${f ? `, with ${money(f)} for the boat` : ', delivery is free'}. Shall I send it?`;
        }
        case 'usual':
          return this.call('kedai', 'Order the usual');
        case 'deal': {
          const d = LIFE.market.deal();
          this.ask(w, () => this.reply(w, `order ${low(d)}`));
          return `Today only: ${low(d)} for ${money(LIFE.market.price(d))} instead of ${money(I()[d].c)}. Do you want one?`;
        }
        case 'price': {
          const d = item() || c.item,
            W = LIFE.work,
            menu = W.MENU.includes(d);
          if (!d) return w == 'kedai' ? 'How much is what? Write me the name of it.' : w == 'limah' ? this.menu() : 'How much is what? Haji Salleh knows every price.';
          c.item = d;
          if (menu) return w == 'limah' ? `${cap(low(d))} is ${money(W.price(d))}, fresh from the pan.` : `At the warung, ${low(d)} is ${money(W.price(d))}.`;
          if (w == 'limah' || !I()[d].c) return I()[d].v ? `People pay about ${money(LIFE.market.worth(d))} for ${low(d)} today.` : 'That has no price.';
          const many = this.basket(s).find((q) => q.id == d)?.n || 1;
          if (w == 'kedai') this.ask(w, () => this.reply(w, `order ${many} ${low(d)}`));
          if (many > 1) return `${many} × ${low(d)}: ${money(LIFE.market.price(d) * many)}${w == 'kedai' ? '. Shall I send them?' : ' at Haji Salleh’s shop.'}`;
          return `${cap(low(d))} is ${money(LIFE.market.price(d))}${d == LIFE.market.deal() ? ', only today' : ''}${w == 'kedai' ? '. Shall I send one?' : ' at Haji Salleh’s shop.'}`;
        }
        case 'menu':
          return this.menu();
        // somebody wants to buy something from a person who doesn't deliver: say so, and who can help
        case 'wherebuy':
        case 'foodwish': {
          const W = LIFE.work,
            l = this.basket(s),
            hot = l.filter((q) => W.MENU.includes(q.id)),
            shop = l.filter((q) => !hot.includes(q) && I()[q.id].c),
            many = (g) => g.map((q) => (q.n > 1 ? q.n + ' ' : '') + low(q.id)).join(' and '),
            no = { kopi: l.length ? 'I drive people, not plates!' : 'Everybody tries that! The name is Kopi, the work is boats. No coffee on board.', limah: '', kedai: 'I sell what goes into it, not the dish.' }[w] ?? (l.some((q) => ['food', 'cook'].includes(I()[q.id].k)) ? 'I don’t sell food, but I know who does.' : 'Not from me!');
          if (l.length) c.item = (hot[0] || l[0]).id;
          if (hot.length) {
            const door = LIFE.places.door('warung'),
              sum = money(hot.reduce((v, q) => v + q.n * W.price(q.id), 0)),
              open = LIFE.places.open('warung');
            this.ask(w, () => (this.pin(door), w == 'limah' ? 'The pin is on your map. Come hungry!' : 'I put a pin on your map. Tell her I sent you.'));
            return `${w == 'limah' ? `${cap(many(hot))}: ${sum}. I cook, I don’t deliver.` : `${no} Mak Limah cooks ${many(hot)} at the warung, ${sum}.`} ${open ? `${w == 'limah' ? 'Come over' : 'It’s open'} now.` : 'It’s closed at this hour, but opens in the morning.'} Shall I put a pin on your map?`;
          }
          if (shop.length) return `${no} For ${many(shop)}, write to Haji Salleh. His boat brings it.`.trim();
          return l.length ? `${no} ${cap(low(l[0].id))}? Nobody sells that. You catch it or cook it yourself.`.trim() : no || this.menu();
        }
        case 'whatsell':
          return `Rice, eggs, noodles, vegetables, bait, thread, cat food, even furniture. Write what you need. Today’s offer is ${low(LIFE.market.deal())} for ${money(LIFE.market.price(LIFE.market.deal()))}.`;
        case 'myorder':
          return st.parcel.length ? 'It’s on your landing already. Go and get it!' : st.orders.length ? `The boat gets to you at ${LIFE.market.when(st.orders[0].at)}.` : w == 'kedai' ? 'You haven’t ordered anything. Shall we change that?' : 'Ask Haji Salleh.';
        // ---- food
        case 'wheresellsbest':
          return this.call('limah', 'Ask what sells');
        case 'howcook': {
          const D = LIFE.dishes,
            d = Object.keys(D.DISH).filter((q) => this.basket(s).some((b) => b.id == q))[0],
            q = LIFE.home.RECIPES.find((r) => this.basket(s).some((b) => b.id == r.id));
          if (d && !D.knows(d)) return `${I()[d].m}? ${D.DISH[d].learn}.`;
          if (d) return `${I()[d].m}: ${D.DISH[d].use.map((u) => D.name(u).toLowerCase()).join(', ')}. Then: ${D.DISH[d].steps.map((e) => e.t.charAt(0).toLowerCase() + e.t.slice(1)).join(', ')}. ${D.can(D.DISH[d].use) ? 'You have everything for it!' : `You’re missing ${D.DISH[d].use.filter((u) => !D.can([u])).map((u) => D.name(u).toLowerCase()).join(' and ')}.`}`;
          return q ? `Easy. You need ${q.use.map((u) => D.name(u).toLowerCase()).join(', ')}, and your stove.` : 'That one I don’t know. Ask Mak Limah.';
        }
        case 'cook4me': {
          const D = LIFE.dishes,
            can = [...Object.keys(D.DISH).filter((d) => !D.DISH[d].craft && D.knows(d) && D.can(D.DISH[d].use)), ...LIFE.home.RECIPES.filter((r) => D.can(r.use)).map((r) => r.id)],
            ready = ['bag', 'fridge'].flatMap((p) => LIFE.bag.list(p)).find((q) => I()[q.id].k == 'food');
          return can.length ? `You have everything for ${low(can[0])}${can[1] ? `, or ${low(can[1])}` : ''}. Off to the stove!` : ready ? `Eat ${low(ready.id)}, you have some. And buy rice and eggs, then you can always cook.` : w == 'limah' ? 'Come to my warung! Hot soup, no excuses.' : 'Your kitchen is empty! Order rice and eggs from Haji Salleh, or eat at the warung.';
        }
        case 'invite': {
          if (!V.F[w]) return 'We don’t do house calls for dinner.';
          const no = LIFE.guests.why(w);
          return no ? `${no}.` : LIFE.guests.invite(w);
        }
        // ---- places and people
        case 'whereyou':
          return V.F[w] ? this.call(w, 'Ask where to find') : w == 'bank' ? 'We are in your phone.' : (this.pin(this.site.workshop), 'At the floating workshop. I put a pin on your map.');
        case 'where': {
          const f = this.of(this.folk, s),
            p = this.of(this.site, s);
          if (f && (!p || f.length >= p.length)) {
            const id = this.folk[f];
            if (id == w) return this.reply(w, 'where are you');
            const h = V.F[id] ? V.home(id) : this.site.workshop;
            this.pin(h, name(id));
            return `${name(id)}? ${V.F[id] ? (V.in(id) ? 'There now, I think.' : `Not at this hour. From ${C.text(V.F[id].h[0])}.`) : 'On the water.'} I put a pin on your map.`;
          }
          const q = this.site[p];
          this.pin(q);
          return `${pick(['That way!', 'I know it well.', 'Not far.', 'Everybody knows that.'])} I put a pin on your map for ${q.n}.`;
        }
        case 'whopic': {
          const id = this.folk[this.of(this.folk, s)];
          return id == w ? this.small('name', w) : KNOW[id];
        }
        case 'doing': {
          const r = V.F[w] && V.room(w),
            h = st.h;
          if (V.F[w] && !V.in(w)) return h < 7 ? pick(['Sleeping, until a phone rang.', 'It’s dark outside. What do you think?']) : 'My feet are up. The day is over.';
          return { nini: r ? 'Weaving, and listening to the river.' : 'Watching people go by. Better than television.', kopi: 'Waiting for passengers. They’re always five minutes away.', kedai: r ? 'Counting sardines. Now I have to start again.' : 'Looking at the river before I open the shop.', limah: r ? 'Cooking for eleven people with two hands.' : 'Choosing vegetables. Slowly. It annoys the seller.', daud: 'Fishing.', galeri: r ? 'Straightening pictures. They move at night, I swear.' : 'My lunch break. The best view is outside.', rina: 'Marking tests. Somebody wrote that ambuyat is a mountain.', bengkel: 'Hammering.', bank: 'Counting.' }[w];
        }
        // ---- the day
        case 'repairinfo': {
          const v = Math.round(SV.hull);
          return v > 98 ? 'Nothing to repair on yours! It takes half an hour, and costs by the hole.' : `Yours is at ${v}%. I send somebody for ${money(LIFE.k.G.fixCost() + 200)}, and it takes half an hour. In a workshop it costs ${money(LIFE.k.G.fixCost())}. Write “fix my boat” if you want it.`;
        }
        case 'police':
          return { nini: 'The police? What did you do! Drive slowly near the houses, and give everybody a life jacket.', kopi: 'They fine you for two things: fast near the houses, and passengers without a life jacket. Stop when they wave. Running makes it dearer.', bank: 'Fines go out of your wallet by themselves, never out of your savings.' }[w] || 'Go slowly near the houses, and give your passengers life jackets. Then the police only wave.';
        case 'snapped':
          return 'You pulled too hard. When the line turns red, let go. Let it swim. Then pull again. A fish gets tired, you don’t.';
        case 'fishhour':
          return 'Early or late. By day belanak and tilapia, after sunset the catfish. In the rain: siakap. Then I’m out, too.';
        case 'interest':
          return `Your savings grow by 1% every night, up to $5.00. You have ${money(st.sav)} there now.`;
        case 'lostmoney':
          return `Your wallet has ${money(SV.cash)}. Open the Bank app: under “In and out” you see where every cent went.`;
        case 'catthings':
          return `Cat food ${money(LIFE.market.price('makanan'))}, a ball ${money(LIFE.market.price('bola'))}, a bed ${money(LIFE.market.price('tilam'))}, and a cat tree for ${money(LIFE.market.price('menara'))}. Write me what it wishes for.`;
        case 'ibuy': {
          const b = LIFE.bag.list('bag').filter((q) => LIFE.market.worth(q.id, q.s)).sort((x, y) => LIFE.market.worth(y.id, y.s) - LIFE.market.worth(x.id, x.s))[0];
          return `Of course I buy! Fish, and what you cook. In the Marketplace, under “Sell”.${b ? ` For your ${low(b.id)} I pay ${money(LIFE.market.worth(b.id, b.s))} today.` : ''}`;
        }
        case 'dockhelp':
          return `${w == 'kopi' ? 'Thirty years, one rule: slowly. ' : ''}Point the bow at the middle of the jetty, let the lever go, and glide in. A small picture shows the last metres. When it turns green, tie up.`;
        case 'iamlost':
          return this.reply(w, 'where is home', 'where');
        case 'clothes':
          this.pin(LIFE.places.door('yayasan'));
          return 'Yayasan has shirts and dresses, across the river. I put a pin on your map. You change at your wardrobe at home.';
        case 'friends':
          return 'Say hello every day, bring small gifts, and do somebody a favour. Everybody has something they love: ask them what they like.';
        case 'feast':
          return `${/ raya |eid/.test(s) ? 'Selamat Hari Raya! Maaf zahir dan batin.' : 'And the same to you!'} ${w == 'nini' ? 'Come and eat. There is cake.' : ''}`.trim();
        case 'spelling': {
          const q = s.trim().split(' ').filter((v) => v.length > 2 && !['how', 'you', 'the', 'spell', 'word', 'please', 'can', 'eja'].includes(v)).pop();
          return q ? `${[...q].join(' - ').toUpperCase()}. Now you, without looking.` : 'Which word?';
        }
        case 'capital':
          return / sultan /.test(s) ? 'His Majesty lives in the palace up the river. Its name is Istana Nurul Iman.' : 'Bandar Seri Begawan. You can see it from your boat!';
        case 'maths':
          return 'Maths doesn’t hate you back. Write me a sum, like 12 x 7 or 15% of 80, and I check it for you.';
        case 'happy':
          return { nini: 'I knew it! I tell the whole walkway.', daud: 'Hm! Good.', limah: 'Then we need cake.' }[w] || 'That is wonderful! Tell me everything.';
        case 'part': {
          const m = /(\d+(?:\.\d+)?) ?(?:%|percent) of (\d+(?:\.\d+)?)/.exec(s);
          return `${w == 'rina' ? 'Correct answer:' : 'I count on my fingers, but:'} ${+((m[1] * m[2]) / 100).toFixed(3)}.`;
        }
        case 'whatis': {
          const D = LIFE.dishes,
            d = this.basket(s)[0]?.id;
          return D.DISH[d]?.about ? `${D.DISH[d].about} ${w == 'limah' ? 'Mine is the best.' : 'You must try it!'}` : d ? `${cap(I()[d].m)} is ${low(d)}.` : 'Something good to eat.';
        }
        case 'about': {
          const q = this.site[this.of(this.site, s)],
            P = LIFE.k.places.find((e) => e.n == q.n);
          this.pin(q);
          return P ? `${P.t.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.')} I put a pin on your map.` : `${q.n}? Go and see it! I put a pin on your map.`;
        }
        case 'cancelorder': {
          const c0 = LIFE.market.cancel();
          return c0 ? `Turned the boat round! ${money(c0)} is back in your wallet.` : st.parcel.length ? 'Too late, it’s on your landing already. Sell back what you don’t need, in the Marketplace.' : 'There is nothing to call off. You have no order with me.';
        }
        case 'cheapest': {
          const M = LIFE.market,
            l = M.goods.filter((q) => ['food', 'cook'].includes(q.k) && q.id != 'air').sort((a, b) => M.price(a.id) - M.price(b.id)).slice(0, 3);
          this.ask(w, () => this.reply(w, `order ${low(l[0].id)}`));
          return `The cheapest I have: ${l.map((q) => `${low(q.id)} for ${money(M.price(q.id))}`).join(', ')}. Shall I send the first one?`;
        }
        case 'credit':
          return w == 'limah' ? 'Pay later, eat later!' : 'My grandfather wrote such things in a book. The river got the book. Cash, please!';
        case 'loan':
          return 'We don’t give loans. We only keep what you have, and pay 1% on it each night.';
        case 'night':
          return ms ? 'Selamat malam!' : { nini: 'Good night, sayang. Close the window if it rains.', daud: 'Hm. Good night. The catfish are awake now.', limah: 'Good night! Tomorrow there is soto.' }[w] || 'Good night! Sleep well.';
        case 'potong':
          return { nini: 'That boy! His mother is a friend of mine. She is ashamed, and proud, both.', kopi: 'Kapten Potong? He steals passengers, yours and mine. Be faster, or sound your horn beside him: they come back to you.' }[w] || 'He cuts in and takes other people’s passengers. Kopi can tell you more, but not politely.';
        case 'livecat':
          return `Cats are not for sale, they choose you! Strays sit near the jetties. Bring one a fish on two days, and it comes home with you.${w == 'kedai' ? ' Food, a bed and toys for it, those I have.' : ''}`;
        case 'predator':
          return { daud: 'Sharks? Not in here. A crocodile, sometimes, far up. It was here first.', nini: 'Never in front of my window, sayang. But don’t swim at night.' }[w] || 'Ask Pak Daud, he has met everything that swims.';
        case 'thatfish': {
          const f = LIFE.fish.FISH[this.fish[this.of(this.fish, s)]],
            part = Math.min(3, st.h < 5 || st.h >= 20 ? 0 : st.h < 9 ? 1 : st.h < 17 ? 2 : 3),
            now = f.odds[part] >= Math.max(...f.odds) * 0.6;
          if (!f.v) return `${f.m}? Don’t eat it! It’s poisonous. Back into the water with it.`;
          return `${f.m}, the ${f.n.toLowerCase()}? ${f.tip}. ${now ? 'Now is a good time.' : 'Not now. Wait for its hour.'}${f.w[1] > 1.5 ? ' Use bait, or it won’t look at you.' : ''}`;
        }
        case 'bait':
          return `Shrimp. Haji Salleh has it for ${money(LIFE.market.price('umpan'))}. The big ones and the prawns take nothing else.`;
        case 'bigfish':
          return 'Big ones want bait. Look for dark shapes going round, cast in the middle. Grouper and snapper: only from a boat, out in open water. And let go when the line turns red.';
        case 'howfish':
          return LIFE.bag.have('joran') || LIFE.bag.have('joran2') ? 'Stand still at the water. Hold, swing, let go: that is the cast. Wait. When it bites, press at once. Reel, but let go when the line turns red.' : 'You need a rod first. Your grandfather’s is in your store room. Take it, then stand still at the water.';
        case 'buyfish':
          return 'Fish? Always. I pay 15% more than the shop. Bring it to me at the boat maker, by day.';
        case 'ridefare':
          return w == 'kopi' ? 'Three dollars a kilometre, never less than one fifty. For everybody the same. You take the same, I hope?' : 'A water taxi costs $3 a kilometre, and at least $1.50.';
        case 'howmany':
          return w == 'kopi' ? 'Four. Three, if one of them brings a refrigerator.' : / (?:live|lives|people|orang) /.test(s) ? this.reply(w, text, 'village') : 'Four fit in a water taxi.';
        case 'partprice': {
          const P = LIFE.k.PARTS,
            has = (re) => re.test(s),
            t = has(/ (?:boats?|perahu) /) ? 'boat' : has(/ (?:armou?r|tyres|steel) /) ? 'hull' : has(/ (?:keel|floats) /) ? 'keel' : has(/ (?:paint) /) ? 'paint' : has(/ (?:roof) /) ? 'roof' : has(/ (?:horn|flag|karaoke|glow) /) ? 'extra' : 'engine',
            l = P[t].filter((q) => q.c);
          return `${l.slice(0, 4).map((q) => `${q.n} ${money(q.c)}`).join(', ')}. Come to a floating workshop, or open the boat workshop in the main menu.`;
        }
        case 'paintboat':
          return `Of course! Seven paints: ${LIFE.k.PARTS.paint.slice(1, 6).map((q) => q.n.toLowerCase()).join(', ')} … Open the boat workshop in the main menu and choose “Paint”. You see it on your boat before you pay.`;
        case 'photopay':
          return `${money(LIFE.photos.PAY)} for the first good picture of each sight. Ask me which ones I still need!`;
        case 'needs': {
          const l = V.F[w]?.like;
          if (!l) return w == 'bank' ? 'Only your trust.' : 'Drive carefully. That is all we want.';
          return `${pick(['Since you ask:', 'You are kind!', 'Well …'])} I never say no to ${I()[l[(st.day + (this.n = (this.n || 0) + 1)) % l.length]].m.toLowerCase()}.`;
        }
        case 'cooked': {
          const d = this.basket(s).find((q) => I()[q.id].dish || I()[q.id].hot)?.id;
          return d && LIFE.bag.have(d) ? `${cap(low(d))}? ${w == 'nini' ? 'And you write to me, instead of bringing it?' : 'Then bring me some!'} You have it with you, no?` : w == 'nini' ? 'You cooked! Now I can retire. Bring me a plate next time.' : 'Then bring me a plate next time!';
        }
        case 'learncook': {
          const D = LIFE.dishes,
            l = Object.keys(D.DISH).filter((q) => !D.DISH[q].craft),
            next = l.find((q) => !D.knows(q)),
            can = l.filter((q) => D.knows(q));
          return `${can.length ? `You can cook ${can.map((q) => I()[q].m.toLowerCase()).slice(-3).join(', ')} already. ` : ''}${next ? `Next comes ${I()[next].m.toLowerCase()}. ${D.DISH[next].learn}.` : 'I have nothing left to teach you. Now you teach me!'}`;
        }
        case 'spicy':
          return 'Is the river wet? But nasi katok I can make mild. If you ask nicely.';
        case 'noMeat':
          return / halal /.test(s) ? 'Everything here is halal, of course!' : 'Then make kuih at home: penyaram and selurut are only flour, sugar and coconut. In my warung, take the tea.';
        case 'delivery':
          return 'I cook, I don’t deliver. A dish has to hiss when it arrives! Come to the warung.';
        case 'village':
          return / how many /.test(s) ? '8,902 people lived over the water in 2021. In 1981 there were 28,000. And everybody knows your business.' : { galeri: 'Come and see it in the gallery! Our story starts in the 10th century. In 1521 a visitor counted 25,000 hearths, all built in the water.', nini: 'Older than anybody’s grandmother. My grandmother’s grandmother was born on these stilts.' }[w] || 'Hundreds of years, all on stilts. Cik Lina in the gallery knows the whole story.';
        case 'raceme':
          return `${w == 'kopi' ? 'With my back? Ask the young ones!' : 'Me? No, no.'} But there are real races: look for the flags on your small map, or choose “Race” in the main menu.`;
        case 'takehome': {
          const q = LIFE.people.calls('kopi').find((e) => e.n == 'Take me home');
          if (q.off) return `${cap(q.off)}.`;
          this.ask(w, () => q.go());
          return `To your own landing, ${q.r}. Shall we go?`;
        }
        case 'newboat':
          return `Ask the boat workshop! ${LIFE.k.PARTS.boat.slice(1).map((q) => `A ${q.n} costs ${money(q.c)}`).join(', a').replace(', aA ', ', a ')}, and engines start at ${money(LIFE.k.PARTS.engine[1].c)}. You find it in the main menu.`;
        case 'coming':
          return V.F[w] ? (V.in(w) ? `Good! I’m here until ${C.text(V.F[w].h[1])}.` : `Not now, it’s late. From ${C.text(V.F[w].h[0])} I’m here.`) : 'Good. We don’t run away.';
        case 'theirfood':
          return { nini: 'Ikan bakar, and too much rice. There is always a plate for you.', daud: 'Fish.', limah: 'Look at my menu!' }[w] || 'Whatever Mak Limah has today. She cooks for half the village.';
        case 'hurtboat': {
          const v = Math.round(SV.hull);
          return `${{ nini: 'Are YOU all right? That is what counts.', kopi: 'Again? The jetty was there first, my friend.', daud: 'Boats mend. People too, slower.' }[w] || 'Oh no!'} ${v > 95 ? 'Your boat looks fine to me, though.' : `Your boat is at ${v}%. Write to the boat workshop: they send a boy with a hammer.`}`;
        }
        case 'boatok': {
          const v = Math.round(SV.hull);
          return v > 95 ? 'She floats, she shines. Nothing wrong with her!' : v > 60 ? `A few scratches, ${v}%. She’ll do.` : `Only ${v}% of her is still whole. Write to the boat workshop!`;
        }
        case 'forecast':
        case 'weather': {
          if (k == 'forecast' && !/ (tonight|petang|later) /.test(s)) return LIFE.people.calls('nini')[0].go();
          if (/ (?:when|bila) /.test(s) && !C.KIND[C.kind()].wet) {
            const l = [0, 1, 2, 3, 4].flatMap((d) => C.forecast(st.day + d).map((q, i) => [d, i, q])).find(([d, i, q]) => (d || i > ((st.h / 6) | 0)) && C.KIND[q].wet);
            return !l ? 'Not in the next days, says the radio.' : `${['Today', 'Tomorrow'][l[0]] || `In ${l[0]} days`}, in the ${C.PARTS[l[1]].toLowerCase()}${l[2] == 'storm' ? '. A storm, even!' : '.'}`;
          }
          const p = Math.min(3, (st.h / 6) | 0),
            f = C.forecast(st.day),
            next = f.findIndex((q, i) => i > p && C.KIND[q].wet),
            now = C.KIND[C.kind()].wet;
          return now ? `It’s raining on my roof as well. ${LIFE.bag.have('payung') ? 'Take your umbrella!' : 'Haji Salleh has umbrellas.'}` : next > 0 ? `${cap(C.name(C.kind()).toLowerCase())} now, but rain this ${C.PARTS[next].toLowerCase()}, they say. ${C.heat()} degrees.` : `${cap(C.name(C.kind()).toLowerCase())}, ${C.heat()} degrees, and it stays dry today.`;
        }
        case 'hours': {
          const id = { kedai: 'kedai', limah: 'warung', galeri: 'galeri', nini: 'nini' }[w],
            q = Object.keys(LIFE.places.LIST).find((k) => s.includes(` ${k} `) || (k == 'yayasan' && / (mall|yayasan) /.test(s)) || (k == 'galeri' && / gallery /.test(s)) || (k == 'kedai' && / shop /.test(s))) || id,
            L = q && LIFE.places.LIST[q];
          return w == 'bengkel' && !L ? 'Always open. Boats don’t break by the clock.' : !L ? 'The shops open in the morning and close in the evening. The signs on the doors say when.' : `${L.n} is open from ${C.text(L.h[0])} to ${C.text(L.h[1])}. ${LIFE.places.open(q) ? 'So yes, now.' : 'Not at this hour.'}`;
        }
        case 'time':
          return `It’s ${C.text()}, day ${st.day} of your new life.`;
        case 'task':
          return w == 'nini' ? LIFE.tasks.hint() : w == 'bank' ? 'Please ask your employer.' : V.F[w] && LIFE.missions.options(w).length ? (this.pin(V.home(w)), 'As it happens, yes. Come and see me, I’ll tell you. I put a pin on your map.') : { kedai: 'My shop can always use two more hands. Come by.', limah: 'Come and cook for my guests, I pay by the star.', daud: 'Catch something, I’ll buy it.' }[w] || 'Not right now. Ask Nini Siti, she always has something.';
        // ---- fish, cats, photos
        case 'bites':
          return w == 'daud' ? this.call('daud', 'Ask what bites') : w == 'bank' ? 'We only know loan sharks.' : `Ask Pak Daud, he talks to them. But look for dark shapes that go round and round.`;
        case 'fishtalk': {
          const b = LIFE.fish.book(),
            l = Object.keys(b).sort((x, y) => b[y][1] - b[x][1]),
            F = LIFE.fish.FISH;
          return !l.length ? (w == 'daud' ? 'Catch one first. Then we talk.' : (/ (?:caught|got) /.test(s) && / (?:fish|ikan) /.test(s) ? 'Did you? Then show it to me next time! ' : 'Have you caught one yet? ') + 'Your grandfather’s rod is in the store room.') : w == 'daud' ? `Your best is a ${F[l[0]].m.toLowerCase()} of ${b[l[0]][1].toFixed(1)} kilos. ${b[l[0]][1] > 3 ? 'Hm! Respect.' : 'There are bigger ones.'}` : `${LIFE.fish.kinds()} kinds so far, I hear! The ${F[l[0]].n.toLowerCase()} must have been something.`;
        }
        case 'cat':
          return st.cats.length ? `${pick([`Give ${st.cats[0].n} a pat from me.`, `How is ${st.cats[0].n}?`])} ${LIFE.cats.mood(st.cats[0])}` : w == 'nini' ? 'There’s a ginger one near your landing. Bring it fish on two days, and it stays.' : 'You should get one! Strays sit near the jetties. Fish helps.';
        case 'lookforme':
          return this.call('galeri', 'Ask which');
        case 'photo':
          return w == 'galeri' ? this.call('galeri', 'Ask which') : 'Send your photos to Cik Lina, she pays for them.';
        // ---- school
        case 'quiz':
          return st.quiz == st.day ? 'You had today’s question already. Tomorrow!' : (this.pin(V.home('rina')), 'I ask my questions face to face, so that I can see you think. Come to the school! I put a pin on your map.');
        case 'word': {
          const q = Object.keys(WORDS).filter((v) => s.includes(` ${v.replace('-', ' ')} `)).sort((x, y) => y.length - x.length)[0],
            e = !q && Object.keys(WORDS).find((v) => WORDS[v].split(/, | or /).some((m) => m.length > 2 && s.includes(` ${plain(m).trim()} `)));
          if (q) return `“${cap(q)}” means ${WORDS[q]}.`;
          if (e) return `In Malay that is “${e}”.`;
          const r = pick(Object.keys(WORDS));
          return `Here is a word for today: “${r}”. It means ${WORDS[r]}.`;
        }
        // ---- the bank
        case 'balance':
          return `Wallet: ${money(SV.cash)}. Savings: ${money(st.sav)}.${st.due ? ` An unpaid bill: ${money(st.due)}.` : ''}`;
        case 'bill':
          return st.due ? (LIFE.trade.pay(1) ? 'Your bill is paid. The lights are on again.' : `Your bill is ${money(st.due)}, and there is not enough in your account.`) : `Nothing to pay. The next bill comes in ${LIFE.trade.next()} ${LIFE.trade.next() == 1 ? 'day' : 'days'}, about ${money(LIFE.trade.cost())}.`;
        case 'save': {
          const n = LIFE.bank.move(amount() || 0);
          return n > 0 ? `${money(n)} went into your savings. You have ${money(st.sav)} there now.` : amount() ? 'Your wallet is empty.' : 'How much? Write, for example, “save $5”.';
        }
        case 'takeout': {
          const n = amount() ? LIFE.bank.move(-amount()) : 0;
          return n < 0 ? `${money(-n)} went from your savings into your wallet.` : amount() ? 'Your savings are empty.' : 'How much? Write, for example, “take out $5”.';
        }
        case 'yes':
          return pick(['Good.', 'Good, good.', 'Then we agree.']);
        case 'no':
          return pick(['All right.', 'As you like.']);
        case 'can':
          return `You can ${HELP[w]}.`;
      }
      return `${pick(LOST[w] || LOST.kedai)} You can ${HELP[w]}.`;
    },
    reset() {
      this.draft = {};
      this.ctx = {};
      this.wait = {};
    },
  });
}
