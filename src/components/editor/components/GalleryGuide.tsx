import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

export const guideCopy = {
  ja: {
    name: "名前や短い言葉",
    add: "文字を追加",
    hint: "文字をドラッグで移動。PNGで画像を保存できます。",
    guest: "下書きはこのブラウザに1件だけ保存されます。",
    pack: "元の絵柄の壁紙を見る（文字入れなし） · $1",
    back: "作品に戻る",
    close: "閉じる",
  },
  en: {
    name: "Name or short message",
    add: "Add text",
    hint: "Drag the text to move it. Use PNG to save an image.",
    guest: "One draft is stored in this browser.",
    pack: "Original wallpaper without your text · $1",
    back: "Back to artwork",
    close: "Close",
  },
  "zh-CN": {
    name: "名字或短句",
    add: "添加文字",
    hint: "拖动文字调整位置，点击 PNG 保存图片。",
    guest: "此浏览器仅保存一份草稿。",
    pack: "查看原版壁纸（不含添加的文字） · $1",
    back: "返回作品",
    close: "关闭",
  },
  "zh-TW": {
    name: "名字或短句",
    add: "加入文字",
    hint: "拖曳文字調整位置，點選 PNG 儲存圖片。",
    guest: "此瀏覽器僅儲存一份草稿。",
    pack: "查看原版桌布（不含加入的文字） · $1",
    back: "返回作品",
    close: "關閉",
  },
  ko: {
    name: "이름이나 짧은 문구",
    add: "텍스트 추가",
    hint: "글자를 드래그하고 PNG로 이미지를 저장하세요.",
    guest: "이 브라우저에 초안 한 개만 저장됩니다.",
    pack: "원본 배경화면 보기 (추가한 글자 제외) · $1",
    back: "작품으로",
    close: "닫기",
  },
};
export function GalleryGuide({
  onAdd,
  guest,
  onPack,
}: {
  onAdd: (text: string) => void;
  guest: boolean;
  onPack?: () => void;
}) {
  const { lang } = useLanguage();
  const t = guideCopy[lang];
  const [value, setValue] = useState("");
  const [added, setAdded] = useState(false);
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  return (
    <div className="shrink-0 bg-zinc-800 text-white px-3 py-2">
      <div className="mx-auto flex items-center gap-2 max-w-xl">
        <div className="min-w-0 flex-1">
          {onPack ? (
            <button
              className="rounded-lg bg-amber-300 text-black font-semibold text-sm px-3 py-2"
              onClick={onPack}
            >
              {t.pack}
            </button>
          ) : added ? (
            <p role="status" className="text-sm">
              {t.hint}
            </p>
          ) : (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (value.trim()) {
                  onAdd(value.trim());
                  setAdded(true);
                  setValue("");
                }
              }}
            >
              <input
                aria-label={t.name}
                autoComplete="off"
                maxLength={32}
                className="min-w-0 flex-1 rounded-lg bg-white px-3 text-base text-black"
                placeholder={t.name}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
              <button
                disabled={!value.trim()}
                className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold disabled:bg-zinc-600"
              >
                {t.add}
              </button>
            </form>
          )}
          {guest && !onPack && <p className="mt-1 text-xs text-zinc-300">{t.guest}</p>}
        </div>
        <button
          type="button"
          aria-label={t.close}
          className="size-10 text-xl"
          onClick={() => setClosed(true)}
        >
          ×
        </button>
      </div>
    </div>
  );
}
