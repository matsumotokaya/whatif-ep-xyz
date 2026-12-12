// Title, description and body text for the gallery list pages: one entry per
// series, and a generated entry for each tag landing page (?tag=).

import {
  COLLECTION_COPY,
  MOOD_COPY,
  PALETTE_COPY,
  SCENE_COPY,
  SPECIAL_COPY,
} from "./tag-copy";
import { seriesLabel, tagTitle } from "./tag-titles";

export interface ListCopy {
  /** For <title>; the site name is appended by the root layout. */
  title: string;
  description: string;
  /** Heading of the text block at the foot of the list. */
  headingEn: string;
  headingJa: string;
  bodyEn: string[];
  bodyJa: string[];
}

const SERIES_COPY: Record<string, ListCopy> = {
  recommend: {
    title: "Recommended Works — Anime-Style AI Art Gallery",
    description:
      "A hand-picked selection of anime-style illustrations from WHATIF, an AI-driven art project. Open any work for its variants, wallpapers and the IMAGINE design tool.",
    headingEn: "About the WHATIF gallery",
    headingJa: "WHATIF ギャラリーについて",
    bodyEn: [
      "WHATIF is an AI-driven art project that publishes original anime-style illustrations as numbered episodes. This page is the front door: a hand-picked selection from across the series, where recent episodes sit next to older favourites.",
      "Each work opens to its full set of variants. Many come with wallpaper packs sized for phones and desktops, and most can be opened in IMAGINE, our browser design tool, to add your own text and layout and export a wallpaper, header or icon. To see everything in order, switch to the Episode series; to wander, stay here.",
    ],
    bodyJa: [
      "WHATIF は、オリジナルのアニメ調イラストを番号付きのエピソードとして発表している、AI を用いたアートプロジェクトです。このページはその入口で、最近のエピソードから過去の人気作まで、シリーズを横断して選んだ作品を並べています。",
      "作品を開くと、すべてのバリエーションを見られます。多くの作品にはスマートフォン・PC 用の壁紙パックがあり、ブラウザデザインツール IMAGINE で開けば、文字やレイアウトを加えて自分だけの壁紙やヘッダー、アイコンとして書き出せます。順番にすべて見たいときは Episode シリーズへ、気ままに眺めたいときはこのページをどうぞ。",
    ],
  },
  episode: {
    title: "Episode Gallery — Every Numbered Anime-Style AI Illustration",
    description:
      "The complete WHATIF Episode series: every numbered anime-style AI illustration from #0001 to the latest. Filter by mood, setting and colour, or browse by number.",
    headingEn: "About the Episode series",
    headingJa: "Episode シリーズについて",
    bodyEn: [
      "Episodes are the main line of WHATIF. Every piece gets a number, starting from #0001, and the series has grown one illustration at a time into an archive of several hundred works: portraits, rooftops, neon streets, quiet rooms and the occasional machine or creature.",
      "The list can be sorted newest or oldest first and narrowed by number range or by tag. Tags describe the mood of a piece (mysterious, melancholic, playful), where it takes place (rooftop, neon city, indoors) and how it is coloured (cool, warm, neon, monochrome), so you can follow a feeling as easily as a number. The Wallpaper filter shows only the episodes that have a pack ready for phone and desktop.",
    ],
    bodyJa: [
      "Episode は WHATIF の本編です。#0001 から始まり、一作ごとに番号を振りながら、数百点のアーカイブへと育ってきました。ポートレート、屋上、ネオンの街角、静かな部屋、ときどき機械やクリーチャーも登場します。",
      "一覧は新しい順・古い順に並べ替えられ、番号の範囲やタグで絞り込めます。タグは作品の雰囲気（ミステリアス、メランコリック、プレイフル）、舞台（屋上、ネオンシティ、室内）、色づかい（寒色、暖色、ネオン、モノクローム）を表しているので、番号だけでなく気分からも作品をたどれます。「Wallpaper」で絞り込むと、スマートフォン・PC 用の壁紙パックがあるエピソードだけを表示できます。",
    ],
  },
  experiment: {
    title: "Experiment Gallery — Remixes & Side-Series AI Illustrations",
    description:
      "WHATIF Experiment: illustrations outside the numbered episodes. Remixes of earlier work, the WTF Experiments and What Is side series, and one-off ideas.",
    headingEn: "About the Experiment series",
    headingJa: "Experiment シリーズについて",
    bodyEn: [
      "Experiment is where WHATIF keeps the work that does not belong in the numbered episodes. Some pieces are remixes, an earlier episode taken apart and rebuilt. Others come from side series such as WTF Experiments and What Is, or are single ideas tried once to see what happens.",
      "The style ranges wider here than in the main series, and that is the point: this is the sketchbook next to the finished book. Tags mark which side series or remix a piece belongs to.",
    ],
    bodyJa: [
      "Experiment は、番号付きのエピソードに収まらない作品の置き場所です。過去のエピソードを分解して組み直したリミックス、「WTF Experiments」や「What Is」といったサイドシリーズ、一度だけ試したアイデアなどが並びます。",
      "本編よりも作風の幅が広いのが特徴で、完成した本の隣にあるスケッチブックのような存在です。どのサイドシリーズやリミックスに属するかは、タグで示しています。",
    ],
  },
  mv: {
    title: "Music Videos — Original Songs Set to WHATIF Artwork",
    description:
      "WHATIF music videos: original songs set to anime-style artwork from the Episode series, playable right here or on the WHATIF YouTube channel.",
    headingEn: "About the music videos",
    headingJa: "ミュージックビデオについて",
    bodyEn: [
      "WHATIF makes music too. Each music video takes an illustration from the Episode series as its stage and sets an original song to it, with lyrics by WHATIF and the artwork prepared in IMAGINE. The songs are generated with Suno, and the lyrics run in Japanese with English alongside.",
      "Every card plays the full video in place. Follow the artwork link to see the illustration each video is built on, with its variants and wallpapers, or subscribe on YouTube for new releases and Shorts.",
    ],
    bodyJa: [
      "WHATIF は音楽もつくっています。ミュージックビデオはどれも、Episode シリーズのイラストを舞台に、オリジナル曲を合わせたものです。作詞は WHATIF、アートワークは IMAGINE で仕上げ、曲は Suno で生成しています。歌詞は日本語で、英訳も添えています。",
      "カードを押すと、その場でフルサイズの動画を再生できます。アートワークのリンクからは、それぞれの動画のもとになったイラストを、バリエーションや壁紙とあわせて見られます。新作やショート動画は YouTube チャンネルでも公開しています。",
    ],
  },
  motion: {
    title: "Motion Gallery — Short Animated AI Art Clips",
    description:
      "WHATIF Motion: short animated clips from an AI-driven art project. Anime-style illustrations set in motion, playable right in the gallery.",
    headingEn: "About the Motion series",
    headingJa: "Motion シリーズについて",
    bodyEn: [
      "Motion collects WHATIF's short videos: illustrations set in motion as brief clips, first published as reels and gathered here in one place. Cards play a silent preview in the list, and the work page shows the full clip, with sound where the original had it.",
      "The pieces are short by design, a few seconds of movement that extend a still image rather than replace it.",
    ],
    bodyJa: [
      "Motion は WHATIF のショート動画を集めたシリーズです。リールとして発表してきた、イラストを動かした短いクリップをここにまとめています。一覧では無音のプレビューが再生され、作品ページではフルサイズのクリップを、元の動画に音がある場合は音付きで見られます。",
      "どれも数秒ほどの短い作品で、静止画を置き換えるのではなく、その先を少しだけ見せるためのものです。",
    ],
  },
};

export function seriesListCopy(seriesSlug: string, seriesName: string): ListCopy {
  const known = SERIES_COPY[seriesSlug];
  if (known) return known;
  return {
    title: `${seriesName} Gallery — WHATIF AI Art`,
    description: `Browse the ${seriesName} series from WHATIF, an AI-driven art project of original anime-style illustrations, wallpapers and the IMAGINE design tool.`,
    headingEn: `About the ${seriesName} series`,
    headingJa: `${seriesName} シリーズについて`,
    bodyEn: [
      `${seriesName} is one of the series published by WHATIF, an AI-driven art project. Open any work to see its variants, wallpapers and the IMAGINE design tool.`,
    ],
    bodyJa: [
      `${seriesName} は、AI を用いたアートプロジェクト WHATIF が公開しているシリーズのひとつです。作品を開くと、バリエーションや壁紙、デザインツール IMAGINE を利用できます。`,
    ],
  };
}

interface TagInfo {
  slug: string;
  label: string;
  count: number;
}

// A landing page for one tag within a series, e.g. /works/episode?tag=neon-city.
export function tagListCopy(seriesSlug: string, seriesName: string, tag: TagInfo): ListCopy {
  const series = seriesLabel(seriesSlug, seriesName);
  const mood = MOOD_COPY[tag.slug];
  const scene = SCENE_COPY[tag.slug];
  const palette = PALETTE_COPY[tag.slug];
  const special = SPECIAL_COPY[tag.slug];
  const collection = COLLECTION_COPY[tag.slug];
  const tagType = mood ? "mood" : scene ? "scene" : palette ? "palette" : "other";
  const name = tagTitle({ slug: tag.slug, label: tag.label, tagType });
  const works = tag.count === 1 ? "work" : "works";

  let subjectEn = `works tagged “${tag.label}”`;
  let subjectJa = `「${tag.label}」タグの作品`;
  let exampleEn: string[] = [];
  let exampleJa: string[] = [];
  let jaName = tag.label;

  if (mood) {
    subjectEn = `${mood.en.phrase} anime-style illustrations`;
    subjectJa = `${mood.ja.phrase}アニメ調イラスト`;
    exampleEn = mood.en.lines;
    exampleJa = mood.ja.lines;
    jaName = mood.ja.name;
  } else if (scene) {
    subjectEn = `anime-style illustrations ${scene.en.phrase}`;
    subjectJa = `${scene.ja.phrase}アニメ調イラスト`;
    exampleEn = scene.en.lines;
    exampleJa = scene.ja.lines;
    jaName = scene.ja.name;
  } else if (palette) {
    subjectEn = `anime-style illustrations ${palette.en.phrase}`;
    subjectJa = `${palette.ja.phrase}アニメ調イラスト`;
    exampleEn = palette.en.lines;
    exampleJa = palette.ja.lines;
    jaName = palette.ja.name;
  } else if (special) {
    exampleEn = [special.en];
    exampleJa = [special.ja];
    jaName = special.jaName;
  } else if (collection) {
    exampleEn = [collection.en];
    exampleJa = [collection.ja];
  }

  const typicalEn = exampleEn.length > 0 ? ` A typical piece could be described like this: ${exampleEn.join(" ")}` : "";
  const typicalJa = exampleJa.length > 0 ? `たとえば、こんな一枚です。${exampleJa.join("")}` : "";

  return {
    title: `${name} AI Illustrations — ${series} Gallery`,
    description: `${tag.count} ${subjectEn} from the WHATIF ${series} series. Open any piece for its variants and wallpapers.`,
    headingEn: `${name} in the ${series} series`,
    headingJa: `${series} シリーズの「${jaName}」`,
    bodyEn: [
      `This page gathers the ${tag.count} ${works} in the WHATIF ${series} series tagged “${tag.label}”: ${subjectEn}.${typicalEn}`,
      `Tags on WHATIF describe the mood of a piece, its setting and its colour, and every work carries a few of them. Follow the tags on any work page to move sideways through the archive, or clear the filter to return to the full ${series} series.`,
    ],
    bodyJa: [
      `WHATIF の ${series} シリーズから、「${jaName}」のタグが付いた ${tag.count} 作品を集めたページです。${subjectJa}が並びます。${typicalJa}`,
      `WHATIF のタグは、作品の雰囲気・舞台・色づかいを表していて、どの作品にもいくつか付いています。作品ページのタグをたどればアーカイブを横断でき、絞り込みを解除すれば ${series} シリーズの全作品に戻れます。`,
    ],
  };
}
