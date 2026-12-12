// Long-form copy for work tags, in English and Japanese. Work pages and tag
// landing pages are composed from these fragments (see work-copy.ts and
// list-copy.ts), so a work's text follows from how it was tagged.
//
// phrase: a fragment that slots into a sentence
//   mood    → adjective            "mysterious" / 「ミステリアスな」
//   scene   → setting clause       "set on a rooftop" / 「屋上を舞台にした」
//   palette → colour clause        "in cool blue tones" / 「寒色でまとめた」
// lines: complete sentences about that quality; one is picked per work.
// name: the tag's display name on Japanese text.

export interface TagCopy {
  en: { phrase: string; lines: string[] };
  ja: { name: string; phrase: string; lines: string[] };
}

export const MOOD_COPY: Record<string, TagCopy> = {
  mysterious: {
    en: {
      phrase: "mysterious",
      lines: [
        "The picture holds something back: a look that is hard to read and a story left for the viewer to finish.",
        "Nothing is explained outright, and that silence is what keeps you looking.",
      ],
    },
    ja: {
      name: "ミステリアス",
      phrase: "ミステリアスな",
      lines: [
        "読み切れない表情と、語られないままの物語。続きは見る人に委ねられています。",
        "説明をあえて省いた一枚で、その余白が視線を引きとめます。",
      ],
    },
  },
  melancholic: {
    en: {
      phrase: "melancholic",
      lines: [
        "A quiet sadness runs through the piece, the kind that settles in after the noise has gone.",
        "It lingers on a low, wistful note rather than reaching for drama.",
      ],
    },
    ja: {
      name: "メランコリック",
      phrase: "物憂げな",
      lines: [
        "喧騒が去ったあとに残る、静かな寂しさが全体に流れています。",
        "大げさな演出を避け、低く切ない余韻を残す一枚です。",
      ],
    },
  },
  playful: {
    en: {
      phrase: "playful",
      lines: [
        "It is light on its feet: a little mischief, a little colour, and no intention of taking itself seriously.",
        "The mood is cheerful and slightly cheeky, like a moment caught between jokes.",
      ],
    },
    ja: {
      name: "プレイフル",
      phrase: "遊び心のある",
      lines: [
        "軽やかで、少しいたずらっぽい。肩の力を抜いて楽しめる一枚です。",
        "冗談の合間を切り取ったような、明るくて茶目っ気のある空気があります。",
      ],
    },
  },
  dreamy: {
    en: {
      phrase: "dreamy",
      lines: [
        "Soft light and loose edges give it the feeling of a scene remembered rather than seen.",
        "Everything drifts a little, as if the moment were happening half asleep.",
      ],
    },
    ja: {
      name: "ドリーミー",
      phrase: "夢見るような",
      lines: [
        "やわらかな光とほどけた輪郭が、見た景色というより思い出した景色のように感じさせます。",
        "まどろみの中の出来事のように、すべてが少しだけ漂っています。",
      ],
    },
  },
  energetic: {
    en: {
      phrase: "energetic",
      lines: [
        "There is momentum in every line, a pose and composition that refuse to sit still.",
        "The piece moves fast: sharp angles, strong gestures and plenty of attitude.",
      ],
    },
    ja: {
      name: "エネルギッシュ",
      phrase: "エネルギッシュな",
      lines: [
        "線の一本一本に勢いがあり、ポーズも構図もじっとしていません。",
        "鋭いアングルと強い身ぶりで、スピード感のある一枚に仕上がっています。",
      ],
    },
  },
  serene: {
    en: {
      phrase: "serene",
      lines: [
        "It is a calm picture with room to breathe, unhurried and settled.",
        "Stillness is the point here: a quiet moment with nothing pulling at it.",
      ],
    },
    ja: {
      name: "セリーン",
      phrase: "穏やかな",
      lines: [
        "呼吸する余白のある、落ち着いた一枚です。",
        "何にも急かされない、静かなひとときを描いています。",
      ],
    },
  },
  dramatic: {
    en: {
      phrase: "dramatic",
      lines: [
        "Strong light, deep shadow and a composition staged like the key frame of a film.",
        "It reads as a turning point, the frame where everything is about to change.",
      ],
    },
    ja: {
      name: "ドラマチック",
      phrase: "ドラマチックな",
      lines: [
        "強い光と深い影。映画の決定的な一コマのような構図です。",
        "すべてが変わる直前の瞬間を切り取ったような、緊張感のある一枚です。",
      ],
    },
  },
  lonely: {
    en: {
      phrase: "solitary",
      lines: [
        "One figure and a lot of space around it: the picture is about being alone and not minding it too much.",
        "It sits with solitude instead of fighting it, and finds something gentle there.",
      ],
    },
    ja: {
      name: "ロンリー",
      phrase: "ひとりきりの",
      lines: [
        "ひとりの人物と、その周りに広がる余白。孤独をそのまま受け入れた一枚です。",
        "ひとりでいることに抗わず、そこにあるやさしさを見つめています。",
      ],
    },
  },
  eerie: {
    en: {
      phrase: "eerie",
      lines: [
        "Something is slightly off, and the picture lets that unease build without explaining it.",
        "It is quiet in the way a place is quiet just before something happens.",
      ],
    },
    ja: {
      name: "イーリー",
      phrase: "不穏な",
      lines: [
        "どこかが少しだけおかしい。その違和感を説明せずに積み重ねています。",
        "何かが起こる直前の、あの静けさを思わせる一枚です。",
      ],
    },
  },
  tense: {
    en: {
      phrase: "tense",
      lines: [
        "The figure is braced and alert, and the whole frame holds its breath with them.",
        "A stand-off kind of stillness: nothing moves, and everything might.",
      ],
    },
    ja: {
      name: "テンス",
      phrase: "張りつめた",
      lines: [
        "身構えた人物とともに、画面全体が息をひそめています。",
        "何も動いていないのに、今にも動き出しそうな緊張があります。",
      ],
    },
  },
  romantic: {
    en: {
      phrase: "romantic",
      lines: [
        "Warmth and tenderness carry the picture, closer to a love letter than a statement.",
        "It is a soft-hearted piece, sweet without tipping into sentimentality.",
      ],
    },
    ja: {
      name: "ロマンチック",
      phrase: "ロマンチックな",
      lines: [
        "あたたかさとやさしさに満ちた、ラブレターのような一枚です。",
        "甘すぎない、やわらかな情感のある作品です。",
      ],
    },
  },
  nostalgic: {
    en: {
      phrase: "nostalgic",
      lines: [
        "It feels like an old photograph of a day you half remember.",
        "Familiar details and faded warmth make it read like a memory.",
      ],
    },
    ja: {
      name: "ノスタルジック",
      phrase: "ノスタルジックな",
      lines: [
        "うろ覚えのある一日を写した、古い写真のような一枚です。",
        "見覚えのある細部と色あせた温かみが、記憶のように感じさせます。",
      ],
    },
  },
};

export const SCENE_COPY: Record<string, TagCopy> = {
  indoor: {
    en: {
      phrase: "set indoors",
      lines: [
        "The setting is an interior, a private room where the outside world is kept at a distance.",
        "Walls, furniture and window light frame the figure in a space that feels lived in.",
      ],
    },
    ja: {
      name: "室内",
      phrase: "室内を舞台にした",
      lines: [
        "舞台は室内。外の世界から少し離れた、プライベートな空間です。",
        "壁や家具、窓からの光が、暮らしの気配のある空間に人物を収めています。",
      ],
    },
  },
  rooftop: {
    en: {
      phrase: "set on a rooftop",
      lines: [
        "The scene sits high above the streets, among railings, antennas and open air.",
        "A rooftop gives the figure the whole skyline as a backdrop.",
      ],
    },
    ja: {
      name: "屋上",
      phrase: "屋上を舞台にした",
      lines: [
        "舞台は街を見下ろす屋上。手すりやアンテナ、開けた空気に囲まれています。",
        "屋上という場所が、街並み全体を背景に変えています。",
      ],
    },
  },
  "portrait-plain": {
    en: {
      phrase: "composed as a clean portrait",
      lines: [
        "A plain background keeps all the attention on the character: face, hair, clothes and expression.",
        "With nothing behind the figure to compete, the design of the character does the talking.",
      ],
    },
    ja: {
      name: "ポートレート",
      phrase: "無地の背景で人物を際立たせた、",
      lines: [
        "背景を無地に抑え、顔立ちや髪、服、表情に視線を集めています。",
        "背景に競うものがなく、キャラクターデザインそのものが主役です。",
      ],
    },
  },
  machines: {
    en: {
      phrase: "surrounded by machinery",
      lines: [
        "Cables, engines and hard-edged mechanical detail crowd the frame around the figure.",
        "The machinery is drawn with as much care as the character, a tangle of metal with its own personality.",
      ],
    },
    ja: {
      name: "メカ・機械",
      phrase: "機械に囲まれた",
      lines: [
        "ケーブルやエンジン、硬質なメカのディテールが人物の周りを埋めつくしています。",
        "機械もキャラクターと同じ熱量で描かれ、絡み合う金属そのものに個性があります。",
      ],
    },
  },
  street: {
    en: {
      phrase: "set on a city street",
      lines: [
        "It takes place at street level, among signs, pavement and passing light.",
        "The street is an ordinary one, which is exactly what makes the moment feel real.",
      ],
    },
    ja: {
      name: "ストリート",
      phrase: "街角を舞台にした",
      lines: [
        "看板や舗道、行き交う光に囲まれた、路上の一場面です。",
        "ごくありふれた街角だからこそ、その瞬間が本物らしく感じられます。",
      ],
    },
  },
  "neon-city": {
    en: {
      phrase: "set in a neon-lit city",
      lines: [
        "Signs and screens wash the scene in electric colour, the city glowing long after dark.",
        "It is a cyberpunk kind of night: dense, bright and humming.",
      ],
    },
    ja: {
      name: "ネオンシティ",
      phrase: "ネオンの街を舞台にした",
      lines: [
        "看板とスクリーンの光が画面を染める、眠らない街の一場面です。",
        "密度が高く、まぶしく、低くうなるような、サイバーパンクの夜です。",
      ],
    },
  },
  sky: {
    en: {
      phrase: "set against an open sky",
      lines: [
        "Most of the frame is sky, and the figure is small and free inside it.",
        "Clouds and open air do the work of a background, wide and uncluttered.",
      ],
    },
    ja: {
      name: "空",
      phrase: "広い空を背景にした",
      lines: [
        "画面の大半を空が占め、人物はその中で小さく、自由です。",
        "雲と開けた空気が背景となり、広々とした一枚になっています。",
      ],
    },
  },
  "abstract-bg": {
    en: {
      phrase: "set against an abstract background",
      lines: [
        "Shapes and colour fields replace a literal setting, closer to graphic design than to scenery.",
        "The background is pure pattern, which pushes the piece towards poster art.",
      ],
    },
    ja: {
      name: "アブストラクト",
      phrase: "抽象的な背景の",
      lines: [
        "具体的な場所の代わりに、形と色面で構成されたグラフィカルな背景です。",
        "背景は純粋なパターンで、ポスターアートに近い仕上がりです。",
      ],
    },
  },
  cityscape: {
    en: {
      phrase: "set against a wide cityscape",
      lines: [
        "The city spreads out behind the figure, towers and rooftops stacked to the horizon.",
        "It is a long view of the skyline, with the character placed as part of the city.",
      ],
    },
    ja: {
      name: "シティスケープ",
      phrase: "街並みを見渡す",
      lines: [
        "人物の背後に、地平線まで重なるビルと屋根が広がっています。",
        "街を遠くまで見渡す構図で、キャラクターも都市の一部として描かれています。",
      ],
    },
  },
  "interior-detail": {
    en: {
      phrase: "set in a richly detailed interior",
      lines: [
        "The room is full of small things worth reading: shelves, objects and traces of someone's habits.",
        "Every corner of the interior is drawn, and each detail says something about who lives there.",
      ],
    },
    ja: {
      name: "インテリア",
      phrase: "細部まで描き込んだ室内の",
      lines: [
        "棚や小物、暮らしの癖の跡。部屋は読み取りたくなる細部であふれています。",
        "室内の隅々まで描かれ、ひとつひとつが住む人を語っています。",
      ],
    },
  },
  ruins: {
    en: {
      phrase: "set among ruins",
      lines: [
        "Broken walls and overgrown structures suggest a world that ended some time ago.",
        "The ruins are calm rather than violent, a place that has had years to settle.",
      ],
    },
    ja: {
      name: "廃墟",
      phrase: "廃墟を舞台にした",
      lines: [
        "崩れた壁と草に覆われた構造物が、ずっと前に終わった世界を思わせます。",
        "荒々しさよりも静けさのある廃墟で、長い年月が流れたことが伝わります。",
      ],
    },
  },
  rain: {
    en: {
      phrase: "set in the rain",
      lines: [
        "Rain softens every light and surface, and the whole scene turns reflective.",
        "Wet streets and falling water slow the picture down.",
      ],
    },
    ja: {
      name: "雨",
      phrase: "雨の中の",
      lines: [
        "雨が光と面をやわらげ、場面全体が映り込みに包まれています。",
        "濡れた路面と降りつづく雨が、時間の流れをゆるやかにしています。",
      ],
    },
  },
  flowers: {
    en: {
      phrase: "surrounded by flowers",
      lines: [
        "Flowers crowd in around the figure, petals doing as much as the palette to set the tone.",
        "Blossoms frame the character, part decoration and part setting.",
      ],
    },
    ja: {
      name: "花",
      phrase: "花に囲まれた",
      lines: [
        "人物を取り囲む花々が、色づかいと同じくらい作品の空気を決めています。",
        "花がキャラクターを縁どり、装飾であり舞台でもあります。",
      ],
    },
  },
  nature: {
    en: {
      phrase: "set in nature",
      lines: [
        "Trees, grass and open ground take the place of the city for once.",
        "The landscape is green and unbuilt, and the figure looks at home in it.",
      ],
    },
    ja: {
      name: "自然",
      phrase: "自然の中の",
      lines: [
        "街の代わりに、木々や草、広い地面が舞台になっています。",
        "手つかずの緑の風景に、人物が自然に溶け込んでいます。",
      ],
    },
  },
  seaside: {
    en: {
      phrase: "set by the sea",
      lines: [
        "Water, horizon and salt air: the coast gives the scene its light.",
        "The sea fills the background, wide and bright.",
      ],
    },
    ja: {
      name: "海辺",
      phrase: "海辺を舞台にした",
      lines: [
        "水面と水平線、潮風。海辺の光が場面を照らしています。",
        "広く明るい海が、背景いっぱいに広がっています。",
      ],
    },
  },
  night: {
    en: {
      phrase: "set at night",
      lines: [
        "Darkness does half the composing, leaving only what the light picks out.",
        "It is a night scene, lit by whatever glows.",
      ],
    },
    ja: {
      name: "夜",
      phrase: "夜を舞台にした",
      lines: [
        "闇が構図の半分を担い、光が拾ったものだけが浮かび上がります。",
        "灯るものだけに照らされた、夜の一場面です。",
      ],
    },
  },
  underwater: {
    en: {
      phrase: "set underwater",
      lines: [
        "Light filters down through the water and everything moves in slow motion.",
        "The scene is submerged, weightless and blue.",
      ],
    },
    ja: {
      name: "水中",
      phrase: "水中を舞台にした",
      lines: [
        "水を通した光が降りそそぎ、すべてがゆっくりと動いています。",
        "重力のない、青く沈んだ世界の一場面です。",
      ],
    },
  },
  "fantasy-realm": {
    en: {
      phrase: "set in a fantasy world",
      lines: [
        "The setting belongs to another world entirely, with its own rules and architecture.",
        "It steps outside the city into somewhere invented.",
      ],
    },
    ja: {
      name: "ファンタジー",
      phrase: "ファンタジーの世界を舞台にした",
      lines: [
        "独自の法則と建築を持つ、まったく別の世界が舞台です。",
        "街を離れ、想像上の場所へ踏み出した一枚です。",
      ],
    },
  },
  garden: {
    en: {
      phrase: "set in a garden",
      lines: [
        "A tended garden surrounds the figure, orderly and green.",
        "Leaves and paths give the scene a sheltered, cultivated calm.",
      ],
    },
    ja: {
      name: "庭園",
      phrase: "庭園を舞台にした",
      lines: [
        "手入れの行き届いた緑の庭が、人物を囲んでいます。",
        "葉と小径が、守られたような落ち着きを生んでいます。",
      ],
    },
  },
  school: {
    en: {
      phrase: "set at school",
      lines: [
        "Classrooms and corridors set the scene, with all the familiarity that comes with them.",
        "It borrows the everyday setting of school life.",
      ],
    },
    ja: {
      name: "学校",
      phrase: "学校を舞台にした",
      lines: [
        "教室や廊下という、誰もが知っている場所が舞台です。",
        "学校生活の日常を借りた一場面です。",
      ],
    },
  },
};

export const PALETTE_COPY: Record<string, TagCopy> = {
  cold: {
    en: {
      phrase: "in cool blue tones",
      lines: [
        "The palette stays cool, blues and greys that keep the temperature low.",
        "Cold colour runs through the whole image and gives it a clear, crisp air.",
      ],
    },
    ja: {
      name: "寒色",
      phrase: "寒色でまとめた",
      lines: [
        "青とグレーを中心にした、温度の低い配色です。",
        "全体を寒色が貫き、澄んだ空気を感じさせます。",
      ],
    },
  },
  warm: {
    en: {
      phrase: "in warm tones",
      lines: [
        "Oranges, reds and soft yellows give the picture its warmth.",
        "The colour is warm throughout, like late afternoon light.",
      ],
    },
    ja: {
      name: "暖色",
      phrase: "暖色でまとめた",
      lines: [
        "オレンジや赤、やわらかな黄色が、作品に温かみを与えています。",
        "夕方の光のような、暖かい色づかいです。",
      ],
    },
  },
  neon: {
    en: {
      phrase: "in neon colour",
      lines: [
        "Neon pinks, cyans and purples glow against the dark.",
        "The colour is electric, saturated and lit from within.",
      ],
    },
    ja: {
      name: "ネオン",
      phrase: "ネオンカラーが映える",
      lines: [
        "ネオンのピンクやシアン、紫が、暗がりの中で光っています。",
        "内側から発光するような、鮮烈な色づかいです。",
      ],
    },
  },
  muted: {
    en: {
      phrase: "in muted colour",
      lines: [
        "The colours are held back, dusty and soft rather than loud.",
        "A restrained palette lets shape and line carry the image.",
      ],
    },
    ja: {
      name: "ミュート",
      phrase: "くすんだ色調でまとめた",
      lines: [
        "色は抑えめで、派手さよりも落ち着いたやわらかさがあります。",
        "控えめな配色が、形と線を引き立てています。",
      ],
    },
  },
  vivid: {
    en: {
      phrase: "in vivid colour",
      lines: [
        "Saturated colour hits first, bold and unapologetic.",
        "It is bright from edge to edge, with nothing toned down.",
      ],
    },
    ja: {
      name: "ビビッド",
      phrase: "ビビッドな色彩が目を引く",
      lines: [
        "まず目に飛び込むのは、大胆で鮮やかな色です。",
        "隅から隅まで明るく、抑えたところのない色づかいです。",
      ],
    },
  },
  monochrome: {
    en: {
      phrase: "in monochrome",
      lines: [
        "Working in a single tonal range puts the weight on light, shadow and line.",
        "With colour stripped away, the drawing itself is on show.",
      ],
    },
    ja: {
      name: "モノクローム",
      phrase: "モノクロームで仕上げた",
      lines: [
        "色数を絞ることで、光と影、線の強さが際立っています。",
        "色を取り去り、描線そのものを見せる一枚です。",
      ],
    },
  },
  pastel: {
    en: {
      phrase: "in pastel colour",
      lines: [
        "Pale pinks, blues and creams keep everything light and gentle.",
        "The pastel palette gives the image a soft, airy finish.",
      ],
    },
    ja: {
      name: "パステル",
      phrase: "パステルカラーで彩った",
      lines: [
        "淡いピンクやブルー、クリーム色が、全体を軽くやさしくまとめています。",
        "パステルの配色が、ふんわりとした空気感を生んでいます。",
      ],
    },
  },
  "high-contrast": {
    en: {
      phrase: "in high contrast",
      lines: [
        "Hard light against deep black: the contrast is pushed as far as it will go.",
        "Light and dark are set directly against each other, with very little in between.",
      ],
    },
    ja: {
      name: "ハイコントラスト",
      phrase: "強いコントラストが際立つ",
      lines: [
        "硬い光と深い黒。コントラストを限界まで引き上げています。",
        "明と暗を正面からぶつけ、中間をほとんど残していません。",
      ],
    },
  },
};

// Special subjects: a sentence each, added when the tag is present.
export const SPECIAL_COPY: Record<string, { en: string; ja: string; jaName: string }> = {
  animal: {
    en: "An animal shares the frame, as much a character as the person beside it.",
    ja: "動物も登場し、人物と並ぶもうひとりの主役になっています。",
    jaName: "動物",
  },
  surreal: {
    en: "The logic is dreamlike: scale, gravity and sense are all slightly rearranged.",
    ja: "大きさも重力も常識も少しずつずらした、シュールな世界です。",
    jaName: "シュール",
  },
  creature: {
    en: "A creature that belongs to no field guide appears alongside the figure.",
    ja: "どの図鑑にも載っていないクリーチャーが、人物とともに描かれています。",
    jaName: "クリーチャー",
  },
  group: {
    en: "Unusually for the series, this one is a group shot rather than a single figure.",
    ja: "シリーズでは珍しく、ひとりではなく複数の人物を描いた一枚です。",
    jaName: "グループ",
  },
  photoreal: {
    en: "The rendering leans photographic, closer to a still from a film than a drawing.",
    ja: "写実寄りの描写で、イラストというより映画の一コマに近い仕上がりです。",
    jaName: "フォトリアル",
  },
  "robot-machine": {
    en: "A robot takes a leading role in the composition.",
    ja: "ロボットが構図の主役を担っています。",
    jaName: "ロボット",
  },
};

// Named collections (the "general" tags): how to introduce each one.
export const COLLECTION_COPY: Record<string, { en: string; ja: string }> = {
  "she-looks-moody": {
    en: "It belongs to “She Looks Moody”, a run of portraits built around one unimpressed expression.",
    ja: "不機嫌そうな表情を軸にしたポートレート連作「She Looks Moody」のひとつです。",
  },
  "post-apocalyptic-world": {
    en: "It is part of the “Post apocalyptic world” set, scenes from after the end of things.",
    ja: "世界が終わったあとの風景を描く「Post apocalyptic world」のひとつです。",
  },
  berpunk: {
    en: "It is part of “Ψberpunk”, the project's own take on cyberpunk.",
    ja: "WHATIF 流のサイバーパンク連作「Ψberpunk」のひとつです。",
  },
  "wtf-experiments": {
    en: "It comes from WTF Experiments, where the project tries ideas that do not fit the main series.",
    ja: "本編に収まらないアイデアを試す「WTF Experiments」からの一枚です。",
  },
  remix: {
    en: "It is a remix: an earlier episode reworked into something new.",
    ja: "過去のエピソードを再構成した、リミックス作品です。",
  },
  stay: {
    en: "It is part of the “Stay” set, built around amusement-park imagery.",
    ja: "遊園地をモチーフにした連作「Stay」のひとつです。",
  },
  "what-is": {
    en: "It belongs to the “What Is” series.",
    ja: "「What Is」シリーズのひとつです。",
  },
  "wtf-moment": {
    en: "It is a “WTF Moment”, a single odd instant from the experiments.",
    ja: "実験作から生まれた奇妙な一瞬、「WTF Moment」です。",
  },
};
