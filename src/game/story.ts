import type {
  CharacterId,
  SaveData,
  StoryCharacterCampaign,
  StoryChapterDef,
  StoryLocationTag,
  StoryProgressEntry,
} from './types';

export const STORY_CHARACTER_ORDER: CharacterId[] = [
  'velvera',
  'ren',
  'lyra',
  'lyria',
  'luna',
  'witch',
];

export const STORY_CHAPTER_COUNT = 4;

export const STORY_CAMPAIGNS: Record<CharacterId, StoryCharacterCampaign> = {
  velvera: {
    characterId: 'velvera',
    epithetId: 'Iblis Pedang Kembar Abyssal',
    epithetEn: 'Abyssal Dual-Blade Demoness',
    backstoryId:
      'Dahulu penjaga segel Kuil Abyssal sebelum pengkhianatan merobek ingatannya. Kini bilah ungu Velvera bergetar di batas Luar Kuil, memaksanya menembus gerbang kota reruntuhan dan merebut kembali singgasana yang terkutuk di Dalam Kuil.',
    backstoryEn:
      'Once the sworn warden of the Abyssal Sanctuary before betrayal shattered her memory. Now Velvera’s twin violet blades hum at the Outer Temple threshold, driving her through ruined gates and back into the cursed Inner Sanctum.',
    epilogueTitleId: 'Mahkota Pedang Abyssal',
    epilogueTitleEn: 'Crown of the Abyssal Twin Blades',
    epilogueLines: [
      {
        speakerId: 'velvera',
        speakerNameId: 'Velvera',
        speakerNameEn: 'Velvera',
        textId:
          'Abu pengkhianat luruh di lantai batu Dalam Kuil. Kini ingatanku utuh: akulah penjaga terakhir sekaligus pedang yang menghakimi jurang ini.',
        textEn:
          'The betrayer’s ashes scatter across the Inner Temple floor. My memory is whole once more: I am both the final warden and the blade that judges this abyss.',
      },
      {
        speakerId: 'narrator',
        speakerNameId: 'Kronik Kuil',
        speakerNameEn: 'Sanctuary Chronicle',
        textId:
          'Retakan ungu di altar utama meredup tenang. Angin senja dari Luar Kuil berembus masuk, menandai bab baru sang Demon Dual-Blade.',
        textEn:
          'The violet rift above the high altar settles into calm. Twilight wind from the Outer Temple drifts inward, heralding a new chapter for the Dual-Blade Demoness.',
      },
    ],
    chapters: [
      {
        chapterNumber: 1,
        stageNumber: 1,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Gerbang Batu Kuno',
        locationLabelEn: 'Outer Temple · Ancient Stone Gate',
        titleId: 'Gema di Gerbang Luar',
        titleEn: 'Echoes at the Outer Gate',
        summaryId:
          'Velvera terbangun di reruntuhan Luar Kuil yang diselimuti kabut ungu dan menumpas kawanan goblin perampok gerbang.',
        summaryEn:
          'Velvera awakens amid the mist-choked Outer Temple ruins and cuts down the goblin raiders swarming the gate.',
        rewardGems: 180,
        rewardGold: 450,
        rewardEssence: 18,
        prologue: [
          {
            speakerId: 'narrator',
            speakerNameId: 'Kronik Kuil',
            speakerNameEn: 'Sanctuary Chronicle',
            textId:
              'Lentera batu di Luar Kuil berkedip pucat. Velvera menggenggam sepasang bilah ungu yang masih menyisakan jejak darah iblis.',
            textEn:
              'Stone lanterns beyond the Outer Temple flicker pale. Velvera tightens her grip on twin violet blades still stained with demon ichor.',
          },
          {
            speakerId: 'velvera',
            speakerNameId: 'Velvera',
            speakerNameEn: 'Velvera',
            textId:
              'Segel gerbang ini dicabik dari dalam. Sebelum menjejakkan kaki ke Dalam Kuil, kubersihkan dulu sampah yang mengotori halaman luar!',
            textEn:
              'The outer seal was torn from within. Before I step back into the Inner Temple, I will carve through every beast defiling these grounds!',
          },
        ],
        outro: [
          {
            speakerId: 'velvera',
            speakerNameId: 'Velvera',
            speakerNameEn: 'Velvera',
            textId:
              'Penjaga pertama tumbang, namun jejak energi Abyssal justru mengalir menuju Tebing Bulan Sabit di sisi Barat Luar Kuil.',
            textEn:
              'The first vanguard falls, yet the Abyssal trail bleeds deeper toward Crescent Cliff on the western edge of the Outer Temple.',
          },
        ],
      },
      {
        chapterNumber: 2,
        stageNumber: 3,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Tebing Bulan Sabit',
        locationLabelEn: 'Outer Temple · Crescent Cliff',
        titleId: 'Sumpah di Tebing Bulan Sabit',
        titleEn: 'Oath on Crescent Cliff',
        summaryId:
          'Di tepi portal putih Kerajaan Fantasi, Velvera menghadapi penyihir kultus yang mencuri fragmen mahkotanya.',
        summaryEn:
          'Near the white Kingdom portal on Crescent Cliff, Velvera confronts the crimson cultists hoarding shards of her crown.',
        rewardGems: 240,
        rewardGold: 650,
        rewardEssence: 24,
        prologue: [
          {
            speakerId: 'velvera',
            speakerNameId: 'Velvera',
            speakerNameEn: 'Velvera',
            textId:
              'Pilar raksasa Tebing Bulan Sabit memantulkan cahaya putih portal kota kerajaan. Para pemuja merah itu hendak menyeberang membawa pecahan segel!',
            textEn:
              'The monolith of Crescent Cliff gleams beside the white portal to the Kingdom City. Those crimson cultists mean to smuggle the seal shards across!',
          },
        ],
        outro: [
          {
            speakerId: 'velvera',
            speakerNameId: 'Velvera',
            speakerNameEn: 'Velvera',
            textId:
              'Pecahan pertama kembali menyatu dengan bilahku. Pintu menuju lorong bawah tanah Dalam Kuil akhirnya terbuka.',
            textEn:
              'The first shard fuses back into my blades. The descent into the Inner Temple vaults now stands open.',
          },
        ],
      },
      {
        chapterNumber: 3,
        stageNumber: 5,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Balairung Segel',
        locationLabelEn: 'Inner Temple · Hall of Seals',
        titleId: 'Darah di Balairung Segel',
        titleEn: 'Blood in the Hall of Seals',
        summaryId:
          'Memasuki aula dalam Kuil, Velvera menembus pasukan kesatria zombi terkutuk yang dahulu merupakan pengawalnya sendiri.',
        summaryEn:
          'Descending into the Inner Temple, Velvera cuts through cursed zombie knights who were once her own sworn vanguard.',
        rewardGems: 300,
        rewardGold: 900,
        rewardEssence: 32,
        prologue: [
          {
            speakerId: 'velvera',
            speakerNameId: 'Velvera',
            speakerNameEn: 'Velvera',
            textId:
              'Bau besi tua dan dupa busuk di Dalam Kuil... Zirah mereka dulu bersumpah setia di hadapanku. Kubebaskan jiwa kalian lewat tebasan!',
            textEn:
              'Rusted iron and stale incense inside the Inner Temple... Their armor once knelt before me. Let my twin blades grant your souls release!',
          },
        ],
        outro: [
          {
            speakerId: 'velvera',
            speakerNameId: 'Velvera',
            speakerNameEn: 'Velvera',
            textId:
              'Satu pintu altar tersisa. Di baliknya, bayangan diriku yang terdahulu menanti pertarungan penentu.',
            textEn:
              'One sanctum door remains. Beyond it, the shadow of my usurped throne awaits the final reckoning.',
          },
        ],
      },
      {
        chapterNumber: 4,
        stageNumber: 8,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Altar Abyssal',
        locationLabelEn: 'Inner Temple · Abyssal Sanctum',
        titleId: 'Penghakiman Sang Penjaga',
        titleEn: 'Judgment of the Warden',
        summaryId:
          'Di inti terdalam Dalam Kuil, Velvera menaklukkan penguasa bayangan untuk merebut kembali kedaulatan Kuil Abyssal.',
        summaryEn:
          'At the heart of the Inner Temple, Velvera vanquishes the Abyssal Regent to reclaim sovereignty over the Sanctuary.',
        rewardGems: 450,
        rewardGold: 1400,
        rewardEssence: 50,
        prologue: [
          {
            speakerId: 'velvera',
            speakerNameId: 'Velvera',
            speakerNameEn: 'Velvera',
            textId:
              'Semua kenangan telah kembali. Kau merampas namaku dan memecah gerbang Luar Kuil—malam ini, bilah kembar ini menutup takdirmu!',
            textEn:
              'Every memory burns clear now. You stole my name and shattered the Outer Temple gates—tonight, these twin blades seal your fate!',
          },
        ],
        outro: [
          {
            speakerId: 'velvera',
            speakerNameId: 'Velvera',
            speakerNameEn: 'Velvera',
            textId:
              'Segel altar berdetak seirama dengan napasku. Kuil ini kembali berada di bawah kendali sang Iblis Pedang Kembar.',
            textEn:
              'The sanctum seal pulses in step with my breath. The Temple answers once more to the Abyssal Dual-Blade.',
          },
        ],
      },
    ],
  },

  ren: {
    characterId: 'ren',
    epithetId: 'Pendekar Katana Bara · 1/1 HP',
    epithetEn: 'Ember Katana Duelist · 1/1 HP',
    backstoryId:
      'Ren mengorbankan seluruh daya hidupnya demi satu tebasan sempurna: ia bertahan dengan 1/1 HP mutlak, energi pedang tak terbatas (∞ MP), serta mata emas Weakness Sight yang menelanjangi titik fatal musuh tanpa bergantung pada item maupun sub-skill.',
    backstoryEn:
      'Ren traded his mortal vitality for a single flawless edge: fighting at an absolute 1/1 HP with endless blade spirit (∞ MP) and golden Weakness Sight that exposes lethal seams without relying on run items or sub-skills.',
    specialRuleNoteId:
      'Aturan Khusus Ren: 1/1 HP · MP Tak Terbatas (∞) · Hanya 1 Skill Aktif (Blink) · Item & Sub-Skill Terkunci.',
    specialRuleNoteEn:
      'Ren Special Rule: 1/1 HP · Endless MP (∞) · 1 Active Skill Only (Blink) · Run Items & Sub-Skills Locked.',
    epilogueTitleId: 'Bilah Tanpa Celah',
    epilogueTitleEn: 'The Flawless Ember Edge',
    epilogueLines: [
      {
        speakerId: 'ren',
        speakerNameId: 'Ren',
        speakerNameEn: 'Ren',
        textId:
          'Satu nyawa. Seribu tebasan. Di puncak altar Dalam Kuil pun, tak satu pun serangan musuh mampu menyentuh bayangan katanaku.',
        textEn:
          'One life. A thousand cuts. Even at the deepest altar of the Inner Temple, not a single blow could touch my katana’s shadow.',
      },
      {
        speakerId: 'narrator',
        speakerNameId: 'Kronik Kuil',
        speakerNameEn: 'Sanctuary Chronicle',
        textId:
          'Ren menyarungkan pedangnya perlahan. Bara api di mata emasnya meredup menjadi ketenangan mutlak sebelum ia melangkah kembali ke Luar Kuil.',
        textEn:
          'Ren sheathes his blade in silence. The embers in his golden eyes settle into absolute calm as he steps back toward the Outer Temple mist.',
      },
    ],
    chapters: [
      {
        chapterNumber: 1,
        stageNumber: 1,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Hutan Kabut Senja',
        locationLabelEn: 'Outer Temple · Dusk Mist Woods',
        titleId: 'Langkah Pertama di Garis Maut',
        titleEn: 'First Step on the Razor Line',
        summaryId:
          'Berbekal katana bara dan 1/1 HP, Ren menembus penyergapan di hutan Luar Kuil hanya dengan gerakan Blink dan Weakness Sight.',
        summaryEn:
          'Armed with only his ember katana and 1/1 HP, Ren cuts through an Outer Temple forest ambush using Blink and Weakness Sight alone.',
        rewardGems: 200,
        rewardGold: 500,
        rewardEssence: 20,
        prologue: [
          {
            speakerId: 'narrator',
            speakerNameId: 'Kronik Kuil',
            speakerNameEn: 'Sanctuary Chronicle',
            textId:
              'Satu goresan sudah cukup untuk membunuh Ren—namun dalam tatapan mata emasnya, setiap monster di Luar Kuil memancarkan retakan kematian.',
            textEn:
              'A single scratch would end Ren—yet to his golden Weakness Sight, every fiend lurking in the Outer Temple glows with mortal seams.',
          },
          {
            speakerId: 'ren',
            speakerNameId: 'Ren',
            speakerNameEn: 'Ren',
            textId:
              'Aku tak butuh jimat ataupun ramuan. Satu Blink, satu tebasan tepat sasaran... itu sudah lebih dari cukup.',
            textEn:
              'I need no charms or potions. One Blink, one clean cut on the seam... that is all it takes.',
          },
        ],
        outro: [
          {
            speakerId: 'ren',
            speakerNameId: 'Ren',
            speakerNameEn: 'Ren',
            textId:
              'Tanpa tergores sedikit pun. Kini kudengar deru besi dari menara batu di sisi barat Luar Kuil.',
            textEn:
              'Not a single scratch. Now I hear tempered steel ringing from the stone watchtower across the Outer Temple.',
          },
        ],
      },
      {
        chapterNumber: 2,
        stageNumber: 3,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Jembatan Menara Batu',
        locationLabelEn: 'Outer Temple · Watchtower Bridge',
        titleId: 'Lima Puluh Tebasan Bara',
        titleEn: 'Fifty Ember Strikes',
        summaryId:
          'Ren menguji ketajaman kombo 50-hit Weakness Sight melawan penembak api dan pembom jurang di jembatan Luar Kuil.',
        summaryEn:
          'Ren tests his 50-hit Weakness Sight mastery against cinder marksmen and abyssal bombers along the Outer Temple bridge.',
        rewardGems: 260,
        rewardGold: 720,
        rewardEssence: 26,
        prologue: [
          {
            speakerId: 'ren',
            speakerNameId: 'Ren',
            speakerNameEn: 'Ren',
            textId:
              'Panah api dan bom berterbangan di jembatan Luar Kuil. Fokus penuh—baca lintasan mereka sebelum menyalakan Blink.',
            textEn:
              'Fire arrows and bombs cross the Outer Temple bridge. Total focus—read every trajectory before igniting Blink.',
          },
        ],
        outro: [
          {
            speakerId: 'ren',
            speakerNameId: 'Ren',
            speakerNameEn: 'Ren',
            textId:
              'Napas pedangku menyatu dengan bara. Saatnya masuk ke Dalam Kuil dan mencari sumber kutukan 1-nyawa ini.',
            textEn:
              'My blade breath moves as one with the embers. Time to enter the Inner Temple and confront the source of this one-life vow.',
          },
        ],
      },
      {
        chapterNumber: 3,
        stageNumber: 5,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Koridor Cermin Pedang',
        locationLabelEn: 'Inner Temple · Corridor of Blades',
        titleId: 'Tanpa Ruang Kesalahan',
        titleEn: 'Zero Margin for Error',
        summaryId:
          'Di lorong sempit Dalam Kuil, Ren menghindari hujan kutukan sambil memanen Crit fatal di titik lemah pengawal kuno.',
        summaryEn:
          'Within the tight Inner Temple corridors, Ren weaves past hex volleys while severing ancient guardians at their exposed seams.',
        rewardGems: 320,
        rewardGold: 980,
        rewardEssence: 34,
        prologue: [
          {
            speakerId: 'ren',
            speakerNameId: 'Ren',
            speakerNameEn: 'Ren',
            textId:
              'Di Dalam Kuil ini, ruang gerak semakin sempit dan sihir gelap mengepung dari dua arah. Biarkan suara baja menjawab ketakutan.',
            textEn:
              'Inside the Inner Temple, the halls tighten and dark hexes close from both flanks. Let steel answer fear.',
          },
        ],
        outro: [
          {
            speakerId: 'ren',
            speakerNameId: 'Ren',
            speakerNameEn: 'Ren',
            textId:
              'Lima puluh celah telah kurobek. Hati kuil memanggil duel terakhir.',
            textEn:
              'Fifty seams severed clean. The sanctum heart awaits one final duel.',
          },
        ],
      },
      {
        chapterNumber: 4,
        stageNumber: 8,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Kubah Bara Terakhir',
        locationLabelEn: 'Inner Temple · Final Ember Vault',
        titleId: 'Kilat di Antara Hidup dan Mati',
        titleEn: 'Flash Between Life and Death',
        summaryId:
          'Pertarungan puncak Ren di Dalam Kuil: menumbangkan raja monster tanpa kehilangan satu-satunya HP yang ia miliki.',
        summaryEn:
          'Ren’s ultimate trial inside the Inner Temple: slay the dread sovereign without surrendering his sole point of health.',
        rewardGems: 480,
        rewardGold: 1500,
        rewardEssence: 55,
        prologue: [
          {
            speakerId: 'ren',
            speakerNameId: 'Ren',
            speakerNameEn: 'Ren',
            textId:
              'Satu HP, MP tak terbatas, dan satu bilah katana obsidian. Mari lihat siapa yang lebih cepat membaca maut—kau atau mataku!',
            textEn:
              'One HP, endless MP, and one obsidian katana. Let us see who reads death faster—you or my eyes!',
          },
        ],
        outro: [
          {
            speakerId: 'ren',
            speakerNameId: 'Ren',
            speakerNameEn: 'Ren',
            textId:
              'Tebasan terakhir selesai sebelum debu menyentuh lantai. Kutukan tak pernah menahanku—ia hanya menempa ketajamanku.',
            textEn:
              'The final cut ended before the dust could settle. The curse never chained me—it forged my edge.',
          },
        ],
      },
    ],
  },

  lyra: {
    characterId: 'lyra',
    epithetId: 'Petarung Martial Tinju Api & Chi',
    epithetEn: 'Crimson Martial Striker · Chi & Flame Fists',
    backstoryId:
      'Lyra adalah pendekar bela diri Perguruan Naga Merah yang bertarung menggunakan Iron Knuckle, tendangan berputar, dan kobaran Chi Aura. Ia memburu pencuri bara Chi suci dari dataran Luar Kuil hingga ruang latihan rahasia di Dalam Kuil.',
    backstoryEn:
      'Lyra is a fierce martial artist of the Crimson Dragon school fighting with Iron Knuckles, spinning kicks, and blazing Chi Aura. She pursues the thieves of the sacred Chi ember from the Outer Temple plains into the hidden vaults of the Inner Temple.',
    epilogueTitleId: 'Nyala Naga Tak Padam',
    epilogueTitleEn: 'Unbroken Dragon Chi',
    epilogueLines: [
      {
        speakerId: 'lyra',
        speakerNameId: 'Lyra',
        speakerNameEn: 'Lyra',
        textId:
          'Bara Chi suci kembali menyala di kepalan tanganku! Baik reruntuhan Luar Kuil maupun penjaga Dalam Kuil tak ada yang sanggup menahan Iron Will.',
        textEn:
          'The sacred Chi ember burns bright around my knuckles once more! Neither Outer Temple beasts nor Inner Temple wardens could break my Iron Will.',
      },
      {
        speakerId: 'narrator',
        speakerNameId: 'Kronik Kuil',
        speakerNameEn: 'Sanctuary Chronicle',
        textId:
          'Aura api keemasan melingkari tubuh Lyra saat ia memberi hormat pada lencana perguruannya.',
        textEn:
          'Golden flame aura coils around Lyra as she bows in respect to her martial order’s crest.',
      },
    ],
    chapters: [
      {
        chapterNumber: 1,
        stageNumber: 1,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Pelataran Reruntuhan',
        locationLabelEn: 'Outer Temple · Ruined Courtyard',
        titleId: 'Tinju Pembuka di Pelataran Luar',
        titleEn: 'Opening Strike in the Outer Courtyard',
        summaryId:
          'Lyra memanaskan aliran Chi-nya melawan penyergap goblin bersenjata peledak di pelataran batu Luar Kuil.',
        summaryEn:
          'Lyra ignites her Chi flow against explosive-toting goblin sappers in the Outer Temple stone courtyard.',
        rewardGems: 180,
        rewardGold: 450,
        rewardEssence: 18,
        prologue: [
          {
            speakerId: 'lyra',
            speakerNameId: 'Lyra',
            speakerNameEn: 'Lyra',
            textId:
              'Jejak abu naga mengarah tepat ke pelataran Luar Kuil ini. Sarung tinju besiku sudah gatal—maju kalau berani!',
            textEn:
              'The dragon ember trail leads straight into this Outer Temple courtyard. My iron knuckles are itching—step forward if you dare!',
          },
        ],
        outro: [
          {
            speakerId: 'lyra',
            speakerNameId: 'Lyra',
            speakerNameEn: 'Lyra',
            textId:
              'Pemanasan yang bagus! Tapi pencuri sebenarnya kabur melewati tebing menuju monumen tua di Luar Kuil.',
            textEn:
              'Great warm-up! Still, the real thieves fled across the cliffside toward the ancient Outer Temple monument.',
          },
        ],
      },
      {
        chapterNumber: 2,
        stageNumber: 3,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Jurang Angin Api',
        locationLabelEn: 'Outer Temple · Flamewind Ridge',
        titleId: 'Tendangan Topan di Tebing Luar',
        titleEn: 'Cyclone Kick on the Outer Ridge',
        summaryId:
          'Lyra mematahkan barisan pemanah dan pembom dengan Cyclone Kick serta pukulan beruntun berapi.',
        summaryEn:
          'Lyra shatters archer volleys and bomber lines with Cyclone Kicks and blazing martial combos.',
        rewardGems: 240,
        rewardGold: 650,
        rewardEssence: 24,
        prologue: [
          {
            speakerId: 'lyra',
            speakerNameId: 'Lyra',
            speakerNameEn: 'Lyra',
            textId:
              'Panah dan racun tidak akan menghentikan langkahku. Dengan nafas Chi yang lurus, tebing Luar Kuil ini kutaklukkan dalam satu tarikan!',
            textEn:
              'Arrows and blight won’t slow my stride. With a centered Chi breath, I will clear this Outer Temple ridge in one surge!',
          },
        ],
        outro: [
          {
            speakerId: 'lyra',
            speakerNameId: 'Lyra',
            speakerNameEn: 'Lyra',
            textId:
              'Gerbang batu ke Dalam Kuil akhirnya runtuh di hadapan tendanganku. Sekarang giliran dalang utamanya!',
            textEn:
              'The stone gate into the Inner Temple crumbled under my kick. Now it’s time for the mastermind behind this theft!',
          },
        ],
      },
      {
        chapterNumber: 3,
        stageNumber: 5,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Ruang Tempa Besi',
        locationLabelEn: 'Inner Temple · Iron Forging Hall',
        titleId: 'Ujian Tekad Besi',
        titleEn: 'Trial of the Iron Will',
        summaryId:
          'Di ruang tempa Dalam Kuil yang membara, Lyra membuktikan kekuatan bela dirinya melawan armor berat dan sihir api musuh.',
        summaryEn:
          'Inside the blazing Inner Temple forge hall, Lyra tests her martial prowess against heavy armored foes and pyre channelers.',
        rewardGems: 300,
        rewardGold: 900,
        rewardEssence: 32,
        prologue: [
          {
            speakerId: 'lyra',
            speakerNameId: 'Lyra',
            speakerNameEn: 'Lyra',
            textId:
              'Hawa panas Dalam Kuil ini justru membuat Chi-ku mendidih! Ayo kita lihat seberapa keras zirah baja kalian menghadapi Dragon Uppercut!',
            textEn:
              'The heat inside this Inner Temple only makes my Chi roar louder! Let’s see how hard your iron armor holds against a Dragon Uppercut!',
          },
        ],
        outro: [
          {
            speakerId: 'lyra',
            speakerNameId: 'Lyra',
            speakerNameEn: 'Lyra',
            textId:
              'Suhu ruang inti melonjak drastis. Inti bara perguruan disembunyikan tepat di altar terdalam Dalam Kuil!',
            textEn:
              'The core chamber’s heat is spiking. Our order’s sacred ember is hidden right inside the deepest Inner Temple altar!',
          },
        ],
      },
      {
        chapterNumber: 4,
        stageNumber: 8,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Tungku Naga Kuno',
        locationLabelEn: 'Inner Temple · Ancient Dragon Hearth',
        titleId: 'Puncak Tinju Phoenix',
        titleEn: 'Summit of the Phoenix Fist',
        summaryId:
          'Pertarungan terakhir Lyra di Dalam Kuil untuk merebut kembali bara Chi suci dengan kombo pamungkasnya.',
        summaryEn:
          'Lyra’s final clash inside the Inner Temple to reclaim the sacred Chi flame with her ultimate martial barrage.',
        rewardGems: 450,
        rewardGold: 1400,
        rewardEssence: 50,
        prologue: [
          {
            speakerId: 'lyra',
            speakerNameId: 'Lyra',
            speakerNameEn: 'Lyra',
            textId:
              'Cukup bersembunyi di balik monster Dalam Kuil! Rasakan seluruh tenaga Chi yang kulatih bertahun-tahun dalam satu pukulan!',
            textEn:
              'No more hiding behind Inner Temple fiends! Feel every year of my Chi training erupt in one blazing strike!',
          },
        ],
        outro: [
          {
            speakerId: 'lyra',
            speakerNameId: 'Lyra',
            speakerNameEn: 'Lyra',
            textId:
              'Bara telah kembali! Suatu hari nanti, aku akan membangun arena latihan tepat di halaman Luar Kuil!',
            textEn:
              'The ember is ours again! Someday, I’ll set up a sparring ring right outside the Outer Temple!',
          },
        ],
      },
    ],
  },

  lyria: {
    characterId: 'lyria',
    epithetId: 'Cendekiawan Penyihir Kitab Astral',
    epithetEn: 'Astral Grimoire Sage · Spell Book Mage',
    backstoryId:
      'Jangan tertukar dengan Lyra sang petarung: Lyria adalah penyihir berambut perak-biru pemegang Spell Book berpermata pirus (Abyssal Codex). Ia membaca pertanda bintang retak dari menara Luar Kuil hingga perpustakaan terlarang di Dalam Kuil untuk memulihkan perisai astral dunia.',
    backstoryEn:
      'Distinct from martial striker Lyra, Lyria is the silver-blue haired sage wielding the turquoise-jeweled Spell Book (Abyssal Codex). She deciphers fractured starlight from the Outer Temple ruins to the forbidden Inner Temple archive to mend the collapsing astral barrier.',
    epilogueTitleId: 'Lembaran Akhir Kitab Bintang',
    epilogueTitleEn: 'Final Page of the Astral Codex',
    epilogueLines: [
      {
        speakerId: 'lyria',
        speakerNameId: 'Lyria',
        speakerNameEn: 'Lyria',
        textId:
          'Runa terakhir kembali tertulis di halaman Abyssal Codex. Perisai astral kini menaungi baik Dalam Kuil maupun dataran Luar Kuil.',
        textEn:
          'The final rune inscribes itself upon the Abyssal Codex. The astral ward now shelters both the Inner Temple and the Outer Temple beyond.',
      },
      {
        speakerId: 'narrator',
        speakerNameId: 'Kronik Kuil',
        speakerNameEn: 'Sanctuary Chronicle',
        textId:
          'Lembaran kitab pirus menutup lembut dengan pendar cahaya biru langit yang menenangkan langit malam.',
        textEn:
          'The turquoise grimoire closes softly, casting calm cerulean light across the night sky.',
      },
    ],
    chapters: [
      {
        chapterNumber: 1,
        stageNumber: 1,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Observatorium Reruntuhan',
        locationLabelEn: 'Outer Temple · Ruined Observatory',
        titleId: 'Tinta Cahaya di Bawah Bintang',
        titleEn: 'Ink of Starlight Below the Ruins',
        summaryId:
          'Lyria membuka kitab sihir Abyssal Codex untuk meredam mana liar dan Mana Leech di observatorium Luar Kuil.',
        summaryEn:
          'Lyria opens her Abyssal Codex spell book to quell rogue arcane surges and Mana Leeches at the Outer Temple observatory.',
        rewardGems: 180,
        rewardGold: 450,
        rewardEssence: 18,
        prologue: [
          {
            speakerId: 'lyria',
            speakerNameId: 'Lyria',
            speakerNameEn: 'Lyria',
            textId:
              'Konstelasi di atas Luar Kuil bergeser tak wajar. Kitabku mendeteksi kebocoran mana di dekat reruntuhan gerbang—aku harus menstabilkannya!',
            textEn:
              'The constellations above the Outer Temple are drifting out of alignment. My Spell Book senses an arcane leak near the outer ruins—I must stabilize it!',
          },
        ],
        outro: [
          {
            speakerId: 'lyria',
            speakerNameId: 'Lyria',
            speakerNameEn: 'Lyria',
            textId:
              'Denyut mana liar di sisi timur mereda, namun halaman terpenting dari Kitab Astral tersedot ke arah portal Tebing Bulan Sabit.',
            textEn:
              'The wild surge subsides, yet the vital pages of the Astral Grimoire are pulling toward the Crescent Cliff portal.',
          },
        ],
      },
      {
        chapterNumber: 2,
        stageNumber: 3,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Lingkar Portal Kerajaan',
        locationLabelEn: 'Outer Temple · Kingdom Portal Ring',
        titleId: 'Pusaran Astral di Portal Putih',
        titleEn: 'Astral Vortex at the White Portal',
        summaryId:
          'Di dekat portal putih Luar Kuil menuju Kota Kerajaan, Lyria merapal Astral Vortex melawan para Hex Weaver.',
        summaryEn:
          'Beside the Outer Temple white portal toward the Kingdom City, Lyria weaves Astral Vortexes against rival Hex Weavers.',
        rewardGems: 240,
        rewardGold: 650,
        rewardEssence: 24,
        prologue: [
          {
            speakerId: 'lyria',
            speakerNameId: 'Lyria',
            speakerNameEn: 'Lyria',
            textId:
              'Para penyihir gelap Hex Weaver mencoba membelokkan gerbang cahaya putih di Luar Kuil. Dengan Divine Shield dan Abyssal Light, kuhentikan ritual mereka!',
            textEn:
              'Dark Hex Weavers are trying to corrupt the white gateway of the Outer Temple. With Divine Shield and Abyssal Light, I will sever their ritual!',
          },
        ],
        outro: [
          {
            speakerId: 'lyria',
            speakerNameId: 'Lyria',
            speakerNameEn: 'Lyria',
            textId:
              'Portal kota kerajaan kembali murni. Kini kunci astral mengarah ke arsip bawah tanah di Dalam Kuil.',
            textEn:
              'The Kingdom portal shines pure once more. Now the astral cipher points deep into the Inner Temple archive.',
          },
        ],
      },
      {
        chapterNumber: 3,
        stageNumber: 5,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Perpustakaan Terlarang',
        locationLabelEn: 'Inner Temple · Forbidden Scriptorium',
        titleId: 'Mantra dari Arsip Kuno',
        titleEn: 'Incantations of the Forbidden Archive',
        summaryId:
          'Lyria menembus ruang manuskrip Dalam Kuil sambil menjaga Runic Shield aktif melawan gelombang sihir terkutuk.',
        summaryEn:
          'Lyria presses through the Inner Temple scriptorium, sustaining her Runic Shield against waves of cursed sorcery.',
        rewardGems: 300,
        rewardGold: 900,
        rewardEssence: 32,
        prologue: [
          {
            speakerId: 'lyria',
            speakerNameId: 'Lyria',
            speakerNameEn: 'Lyria',
            textId:
              'Rak-rak batu di Dalam Kuil dipenuhi naskah yang bernapas dengan sihir terlarang. Tetap tenang—kitabku akan menerjemahkan setiap ancaman.',
            textEn:
              'These Inner Temple shelves whisper with forbidden ink. Stay composed—my grimoire will answer every curse.',
          },
        ],
        outro: [
          {
            speakerId: 'lyria',
            speakerNameId: 'Lyria',
            speakerNameEn: 'Lyria',
            textId:
              'Bab keempat telah terbaca. Hanya segel bintang terakhir di inti Dalam Kuil yang perlu disatukan.',
            textEn:
              'The fourth chapter is decoded. Only the final star-seal at the heart of the Inner Temple remains.',
          },
        ],
      },
      {
        chapterNumber: 4,
        stageNumber: 8,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Planetarium Suci',
        locationLabelEn: 'Inner Temple · Celestial Sanctum',
        titleId: 'Simfoni Cahaya Abyssal',
        titleEn: 'Symphony of Abyssal Light',
        summaryId:
          'Di planetarium terdalam Dalam Kuil, Lyria menyatukan seluruh halaman kitab sihirnya untuk menumpas ancaman jurang.',
        summaryEn:
          'In the deepest Inner Temple planetarium, Lyria unleashes the complete Abyssal Codex to seal the rift.',
        rewardGems: 450,
        rewardGold: 1400,
        rewardEssence: 50,
        prologue: [
          {
            speakerId: 'lyria',
            speakerNameId: 'Lyria',
            speakerNameEn: 'Lyria',
            textId:
              'Seluruh halaman Abyssal Codex menyala serentak. Saksikan perpaduan bintang dan pengetahuan yang mengakhiri kegelapan Dalam Kuil!',
            textEn:
              'Every page of the Abyssal Codex blazes in unison. Witness the convergence of starlight and lore that ends the darkness within the Inner Temple!',
          },
        ],
        outro: [
          {
            speakerId: 'lyria',
            speakerNameId: 'Lyria',
            speakerNameEn: 'Lyria',
            textId:
              'Langit malam kembali jernih. Runa perlindungan akan menjaga kuil dan kota kerajaan untuk berabad-abad mendatang.',
            textEn:
              'The night sky clears at last. The protective runes will guard both sanctuary and kingdom for centuries to come.',
          },
        ],
      },
    ],
  },

  luna: {
    characterId: 'luna',
    epithetId: 'Penuai Jiwa Sabit Bulan Sabit',
    epithetEn: 'Umbral Crescent Scythe Reaper',
    backstoryId:
      'Dibalut kerudung malam dan jubah merah gelap, Luna menghunus sabit kosmik untuk menuntun arwah sesat kembali ke peristirahatan. Ia menelusuri kabut kuburan Luar Kuil hingga ruang gema jiwa terdalam di Dalam Kuil.',
    backstoryEn:
      'Cloaked in dark crimson and midnight shadow, Luna wields a cosmic scythe to shepherd wandering spirits to rest—stalking the mist-shrouded Outer Temple graves down into the deepest soul-chamber of the Inner Temple.',
    epilogueTitleId: 'Sabit Bulan Sabit yang Tenang',
    epilogueTitleEn: 'Rest of the Crescent Reaper',
    epilogueLines: [
      {
        speakerId: 'luna',
        speakerNameId: 'Luna',
        speakerNameEn: 'Luna',
        textId:
          'Jiwa-jiwa yang tersesat kini tertidur tenang. Di bawah sinar sabit ungu, tak ada lagi jeritan yang menghantui Dalam Kuil maupun Luar Kuil.',
        textEn:
          'The lost souls slumber in peace at last. Beneath the violet crescent, no wails haunt the Inner or Outer Temple tonight.',
      },
      {
        speakerId: 'narrator',
        speakerNameId: 'Kronik Kuil',
        speakerNameEn: 'Sanctuary Chronicle',
        textId:
          'Pecahan jiwa biru-ungu larut menjadi kunang-kunang malam di bilah sabit Luna.',
        textEn:
          'Violet-blue soul wisps dissolve into quiet fireflies along Luna’s crescent blade.',
      },
    ],
    chapters: [
      {
        chapterNumber: 1,
        stageNumber: 1,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Nisan Kabut Biru',
        locationLabelEn: 'Outer Temple · Blue Mist Graves',
        titleId: 'Tuaian Pertama di Bawah Kabut',
        titleEn: 'First Harvest Beneath the Mist',
        summaryId:
          'Luna memanen jiwa-jiwa rusak di pemakaman Luar Kuil menggunakan tebasan sabit sabit sabit dan Soul Harvest.',
        summaryEn:
          'Luna reaps corrupted spirits drifting across the Outer Temple graveyard with sweeping scythe arcs and Soul Harvest.',
        rewardGems: 180,
        rewardGold: 450,
        rewardEssence: 18,
        prologue: [
          {
            speakerId: 'luna',
            speakerNameId: 'Luna',
            speakerNameEn: 'Luna',
            textId:
              'Kabut di Luar Kuil berbisik memanggil namaku. Terlalu banyak arwah gentayangan bangun sebelum waktunya... sabitku akan menidurkan mereka.',
            textEn:
              'The Outer Temple mist whispers my name. Too many restless spirits woke before their hour... my scythe shall lay them back to sleep.',
          },
        ],
        outro: [
          {
            speakerId: 'luna',
            speakerNameId: 'Luna',
            speakerNameEn: 'Luna',
            textId:
              'Arwah di halaman luar mulai tenang, namun pusaran arwah paling gelap berasal dari reruntuhan tebing Luar Kuil.',
            textEn:
              'The outer graves grow quiet, yet a darker tether pulls souls toward the Outer Temple cliffside.',
          },
        ],
      },
      {
        chapterNumber: 2,
        stageNumber: 3,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Puncak Bulan Gelap',
        locationLabelEn: 'Outer Temple · Darkmoon Crest',
        titleId: 'Bayangan Sabit di Puncak Tebing',
        titleEn: 'Crescent Shadow on the Cliff',
        summaryId:
          'Melawan kelelawar jurang dan Rift Hound, Luna mengumpulkan tumpukan jiwa untuk mempercepat ayunan sabitnya.',
        summaryEn:
          'Facing Abyssal Bats and Rift Hounds, Luna stacks Soul Harvest charges to accelerate her reaping arcs.',
        rewardGems: 240,
        rewardGold: 650,
        rewardEssence: 24,
        prologue: [
          {
            speakerId: 'luna',
            speakerNameId: 'Luna',
            speakerNameEn: 'Luna',
            textId:
              'Anjing celah Rift Hound mencabik batas dunia di tebing Luar Kuil. Setiap ayunan sabit akan menutup robekan itu satu per satu.',
            textEn:
              'Rift Hounds are tearing the veil along the Outer Temple ridge. Each scythe sweep will stitch their breach shut.',
          },
        ],
        outro: [
          {
            speakerId: 'luna',
            speakerNameId: 'Luna',
            speakerNameEn: 'Luna',
            textId:
              'Tali arwah mengarah lurus masuk ke ruang bawah tanah Dalam Kuil. Aku harus turun sebelum gerbang roh meledak.',
            textEn:
              'The spirit tether leads straight inside the Inner Temple vaults. I must descend before the soul gate ruptures.',
          },
        ],
      },
      {
        chapterNumber: 3,
        stageNumber: 5,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Katakomba Sunyi',
        locationLabelEn: 'Inner Temple · Silent Catacombs',
        titleId: 'Tarian Kerudung di Katakomba',
        titleEn: 'Veiled Dance in the Catacombs',
        summaryId:
          'Di katakomba Dalam Kuil, Luna menembus kepungan kesatria mayat hidup dengan Frenzy sabit ungu.',
        summaryEn:
          'Deep in the Inner Temple catacombs, Luna slices through undead knights with Umbral Scythe Frenzy.',
        rewardGems: 300,
        rewardGold: 900,
        rewardEssence: 32,
        prologue: [
          {
            speakerId: 'luna',
            speakerNameId: 'Luna',
            speakerNameEn: 'Luna',
            textId:
              'Kesunyian Dalam Kuil ini berat oleh penyesalan para ksatria kuno. Jangan takut... sabit bulan sabit tidak pernah meleset.',
            textEn:
              'The silence of the Inner Temple weighs heavy with ancient knights’ regret. Fear not... the crescent scythe never falters.',
          },
        ],
        outro: [
          {
            speakerId: 'luna',
            speakerNameId: 'Luna',
            speakerNameEn: 'Luna',
            textId:
              'Tinggal satu sumur jiwa di ruang paling dalam. Saatnya mengakhiri ratapan abadi ini.',
            textEn:
              'One soul-well remains in the deepest chamber. Time to hush this eternal lament.',
          },
        ],
      },
      {
        chapterNumber: 4,
        stageNumber: 8,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Sumur Jiwa Gerhana',
        locationLabelEn: 'Inner Temple · Eclipse Soul Well',
        titleId: 'Gerhana Terakhir Sang Penuai',
        titleEn: 'Final Eclipse of the Reaper',
        summaryId:
          'Luna menyegel sumur arwah di inti Dalam Kuil dalam duel puncak melawan penguasa kegelapan.',
        summaryEn:
          'Luna seals the soul-well at the Inner Temple core in a climactic duel against the Abyssal Overlord.',
        rewardGems: 450,
        rewardGold: 1400,
        rewardEssence: 50,
        prologue: [
          {
            speakerId: 'luna',
            speakerNameId: 'Luna',
            speakerNameEn: 'Luna',
            textId:
              'Gerhana ungu berputar di atas altar Dalam Kuil. Serahkan seluruh jiwa curianmu pada sabitku sekarang!',
            textEn:
              'A violet eclipse turns above the Inner Temple altar. Surrender every stolen soul to my scythe now!',
          },
        ],
        outro: [
          {
            speakerId: 'luna',
            speakerNameId: 'Luna',
            speakerNameEn: 'Luna',
            textId:
              'Sumur jiwa telah tertutup. Semoga malam memberi mimpi tenang bagi mereka semua.',
            textEn:
              'The soul-well is sealed. May the night grant gentle slumber to them all.',
          },
        ],
      },
    ],
  },

  witch: {
    characterId: 'witch',
    epithetId: 'Penyihir Cahaya Bintang Celestial',
    epithetEn: 'Celestial Starlight Witch',
    backstoryId:
      'Seraphina membawa tongkat Celestial Staff bermata permata ungu untuk memanggil hujan meteor dan ledakan Stardust dari pelataran Luar Kuil menembus puncak menara Dalam Kuil.',
    backstoryEn:
      'Seraphina bears her purple-gem Celestial Staff to summon meteor showers and Stardust Blasts from the Outer Temple grounds straight into the Inner Temple spire.',
    epilogueTitleId: 'Hujan Bintang di Atas Kuil',
    epilogueTitleEn: 'Starfall Above the Sanctuary',
    epilogueLines: [
      {
        speakerId: 'witch',
        speakerNameId: 'Seraphina',
        speakerNameEn: 'Seraphina',
        textId:
          'Meteor terakhir telah padam, menyisakan langit jernih di atas Dalam Kuil dan Luar Kuil. Bintang-bintang kembali berpihak pada kita!',
        textEn:
          'The final meteor settles into quiet sparks above the Inner and Outer Temple. The stars shine on our side once again!',
      },
    ],
    chapters: [
      {
        chapterNumber: 1,
        stageNumber: 1,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Teras Bintang Jatuh',
        locationLabelEn: 'Outer Temple · Starfall Terrace',
        titleId: 'Percik Stardust di Teras Luar',
        titleEn: 'Stardust Spark on the Outer Terrace',
        summaryId:
          'Seraphina mengusir perusuh gerbang Luar Kuil dengan tembakan Stardust jarak jauh.',
        summaryEn:
          'Seraphina drives away the Outer Temple gate raiders with ranged Stardust blasts.',
        rewardGems: 180,
        rewardGold: 450,
        rewardEssence: 18,
        prologue: [
          {
            speakerId: 'witch',
            speakerNameId: 'Seraphina',
            speakerNameEn: 'Seraphina',
            textId:
              'Topiku nyaris tertiup badai kabut Luar Kuil! Baiklah, mari sambut tamu tak diundang ini dengan kilau Stardust!',
            textEn:
              'The Outer Temple mist nearly blew my hat off! Very well, let’s greet these uninvited guests with dazzling Stardust!',
          },
        ],
        outro: [
          {
            speakerId: 'witch',
            speakerNameId: 'Seraphina',
            speakerNameEn: 'Seraphina',
            textId:
              'Pecahan bintangnya jatuh lebih jauh ke tebing barat Luar Kuil!',
            textEn:
              'More fallen starlight traces further down the western Outer Temple cliff!',
          },
        ],
      },
      {
        chapterNumber: 2,
        stageNumber: 3,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'luar_kuil',
        locationLabelId: 'Luar Kuil · Menara Angin Senja',
        locationLabelEn: 'Outer Temple · Twilight Wind Spire',
        titleId: 'Meteor di Puncak Luar Kuil',
        titleEn: 'Meteor Over the Outer Spire',
        summaryId:
          'Seraphina menjatuhkan meteor kosmik ke kerumunan pemanah dan pembom Luar Kuil.',
        summaryEn:
          'Seraphina drops cosmic meteors onto Outer Temple archer squads and bombers.',
        rewardGems: 240,
        rewardGold: 650,
        rewardEssence: 24,
        prologue: [
          {
            speakerId: 'witch',
            speakerNameId: 'Seraphina',
            speakerNameEn: 'Seraphina',
            textId:
              'Jangan remehkan tongkat bintangku—langit senja Luar Kuil ini adalah panggung sihirku!',
            textEn:
              'Never underestimate my starlight staff—this Outer Temple twilight sky is my spellcraft stage!',
          },
        ],
        outro: [
          {
            speakerId: 'witch',
            speakerNameId: 'Seraphina',
            speakerNameEn: 'Seraphina',
            textId:
              'Gerbang Dalam Kuil sudah terbuka. Saatnya merapal perisai arkaik sebelum turun!',
            textEn:
              'The Inner Temple gates stand open. Time to raise Arcane Shield before descending!',
          },
        ],
      },
      {
        chapterNumber: 3,
        stageNumber: 5,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Galeri Kristal',
        locationLabelEn: 'Inner Temple · Crystal Gallery',
        titleId: 'Resonansi Permata Ungu',
        titleEn: 'Resonance of the Violet Gem',
        summaryId:
          'Kristal di Dalam Kuil menggandakan pancaran sihir Seraphina melawan pengawal kuno.',
        summaryEn:
          'Sanctum crystals amplify Seraphina’s spells against ancient Inner Temple wardens.',
        rewardGems: 300,
        rewardGold: 900,
        rewardEssence: 32,
        prologue: [
          {
            speakerId: 'witch',
            speakerNameId: 'Seraphina',
            speakerNameEn: 'Seraphina',
            textId:
              'Permata di tongkatku beresonansi dengan kristal Dalam Kuil. Ayo bersinar sedikit lebih terang!',
            textEn:
              'The violet gem on my staff resonates with the Inner Temple crystals. Let’s shine even brighter!',
          },
        ],
        outro: [
          {
            speakerId: 'witch',
            speakerNameId: 'Seraphina',
            speakerNameEn: 'Seraphina',
            textId:
              'Inti kegelapan berada tepat di ruang singgasana berikutnya!',
            textEn:
              'The heart of the shadow waits just beyond the next throne door!',
          },
        ],
      },
      {
        chapterNumber: 4,
        stageNumber: 8,
        startSubStage: 4,
        endSubStage: 5,
        locationTag: 'dalam_kuil',
        locationLabelId: 'Dalam Kuil · Takhta Cahaya Langit',
        locationLabelEn: 'Inner Temple · Celestial Throne',
        titleId: 'Puncak Badai Bintang',
        titleEn: 'Zenith of the Starstorm',
        summaryId:
          'Seraphina menuntaskan perjalanannya dengan memanggil badai bintang di takhta Dalam Kuil.',
        summaryEn:
          'Seraphina concludes her journey by calling down a starstorm inside the Inner Temple throne room.',
        rewardGems: 450,
        rewardGold: 1400,
        rewardEssence: 50,
        prologue: [
          {
            speakerId: 'witch',
            speakerNameId: 'Seraphina',
            speakerNameEn: 'Seraphina',
            textId:
              'Satu mantra pamungkas untuk menerangi seluruh Dalam Kuil. Saksikan hujan meteor Celestial!',
            textEn:
              'One final spell to illuminate the entire Inner Temple. Behold a Celestial meteor shower!',
          },
        ],
        outro: [
          {
            speakerId: 'witch',
            speakerNameId: 'Seraphina',
            speakerNameEn: 'Seraphina',
            textId:
              'Selesai! Kini kita bisa menikmati teh hangat di halaman Luar Kuil yang tenang.',
            textEn:
              'All done! Now we can finally enjoy warm tea outside the quiet Outer Temple.',
          },
        ],
      },
    ],
  },
};

export function createInitialStoryProgress(): Record<CharacterId, StoryProgressEntry> {
  return {
    velvera: { unlockedChapter: 1, completedChapters: [], storyCompleted: false },
    ren: { unlockedChapter: 1, completedChapters: [], storyCompleted: false },
    lyra: { unlockedChapter: 1, completedChapters: [], storyCompleted: false },
    lyria: { unlockedChapter: 1, completedChapters: [], storyCompleted: false },
    luna: { unlockedChapter: 1, completedChapters: [], storyCompleted: false },
    witch: { unlockedChapter: 1, completedChapters: [], storyCompleted: false },
  };
}

export function sanitizeStoryProgress(
  raw: unknown
): Record<CharacterId, StoryProgressEntry> {
  const defaults = createInitialStoryProgress();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const rec = raw as Record<string, unknown>;
  const result = { ...defaults };

  for (const charId of STORY_CHARACTER_ORDER) {
    const entryRaw = rec[charId];
    if (!entryRaw || typeof entryRaw !== 'object') {
      continue;
    }
    const e = entryRaw as Record<string, unknown>;
    const completedSet = new Set<number>();
    if (Array.isArray(e.completedChapters)) {
      for (const ch of e.completedChapters) {
        const n = Math.floor(Number(ch));
        if (Number.isFinite(n) && n >= 1 && n <= STORY_CHAPTER_COUNT) {
          completedSet.add(n);
        }
      }
    }
    const completedChapters = Array.from(completedSet).sort((a, b) => a - b);
    const highestCompleted = completedChapters.length > 0 ? completedChapters[completedChapters.length - 1] : 0;
    const rawUnlocked = Math.floor(Number(e.unlockedChapter));
    const unlockedChapter = Math.max(
      1,
      Math.min(
        STORY_CHAPTER_COUNT,
        Math.max(Number.isFinite(rawUnlocked) ? rawUnlocked : 1, Math.min(STORY_CHAPTER_COUNT, highestCompleted + 1))
      )
    );
    const storyCompleted =
      Boolean(e.storyCompleted) || completedChapters.includes(STORY_CHAPTER_COUNT);
    const lastPlayedAt =
      typeof e.lastPlayedAt === 'number' && Number.isFinite(e.lastPlayedAt)
        ? e.lastPlayedAt
        : undefined;

    result[charId] = {
      unlockedChapter,
      completedChapters,
      storyCompleted,
      lastPlayedAt,
    };
  }

  return result;
}

export function getCharacterStoryCampaign(characterId: CharacterId): StoryCharacterCampaign {
  return STORY_CAMPAIGNS[characterId] ?? STORY_CAMPAIGNS.velvera;
}

export function getStoryChapterDef(
  characterId: CharacterId,
  chapterNumber: number
): StoryChapterDef {
  const campaign = getCharacterStoryCampaign(characterId);
  return (
    campaign.chapters.find((c) => c.chapterNumber === chapterNumber) ??
    campaign.chapters[0]
  );
}

export function isStoryChapterUnlocked(
  storyProgress: Record<CharacterId, StoryProgressEntry> | undefined,
  characterId: CharacterId,
  chapterNumber: number
): boolean {
  if (chapterNumber <= 1) return true;
  const entry = storyProgress?.[characterId];
  const unlocked = entry?.unlockedChapter ?? 1;
  return chapterNumber <= unlocked;
}

export function completeStoryChapter(
  save: SaveData,
  characterId: CharacterId,
  chapterNumber: number,
  nowMs = Date.now()
): {
  nextSave: SaveData;
  isFirstClear: boolean;
  storyJustCompleted: boolean;
  rewardGems: number;
  rewardGold: number;
  rewardEssence: number;
} {
  const currentMap = sanitizeStoryProgress(save.storyProgress);
  const entry = currentMap[characterId] ?? {
    unlockedChapter: 1,
    completedChapters: [],
    storyCompleted: false,
  };
  const safeChapter = Math.max(1, Math.min(STORY_CHAPTER_COUNT, Math.floor(chapterNumber)));
  const chapterDef = getStoryChapterDef(characterId, safeChapter);
  const alreadyCleared = entry.completedChapters.includes(safeChapter);
  const completedChapters = alreadyCleared
    ? [...entry.completedChapters]
    : [...entry.completedChapters, safeChapter].sort((a, b) => a - b);

  const unlockedChapter = Math.max(
    entry.unlockedChapter,
    Math.min(STORY_CHAPTER_COUNT, safeChapter + 1)
  );
  const storyCompleted =
    entry.storyCompleted || completedChapters.includes(STORY_CHAPTER_COUNT);
  const storyJustCompleted = !entry.storyCompleted && storyCompleted;

  const rewardGems = alreadyCleared ? 0 : chapterDef.rewardGems;
  const rewardGold = alreadyCleared ? 0 : chapterDef.rewardGold;
  const rewardEssence = alreadyCleared ? 0 : chapterDef.rewardEssence;

  const nextSave: SaveData = {
    ...save,
    gems: save.gems + rewardGems,
    gold: save.gold + rewardGold,
    skillEssence: save.skillEssence + rewardEssence,
    storyProgress: {
      ...currentMap,
      [characterId]: {
        unlockedChapter,
        completedChapters,
        storyCompleted,
        lastPlayedAt: nowMs,
      },
    },
  };

  return {
    nextSave,
    isFirstClear: !alreadyCleared,
    storyJustCompleted,
    rewardGems,
    rewardGold,
    rewardEssence,
  };
}

export function resetCharacterStoryProgress(
  save: SaveData,
  characterId: CharacterId
): SaveData {
  const currentMap = sanitizeStoryProgress(save.storyProgress);
  return {
    ...save,
    storyProgress: {
      ...currentMap,
      [characterId]: {
        unlockedChapter: 1,
        completedChapters: [],
        storyCompleted: false,
      },
    },
  };
}

export function getStoryLocationBadge(
  tag: StoryLocationTag,
  lang: 'id' | 'en'
): string {
  if (lang === 'en') {
    return tag === 'luar_kuil' ? 'Outer Temple' : 'Inner Temple';
  }
  return tag === 'luar_kuil' ? 'Luar Kuil' : 'Dalam Kuil';
}
