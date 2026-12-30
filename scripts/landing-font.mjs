// 소개 페이지의 앱 화면과 한국어 글에 쓰는 글꼴(landing/fonts/docent-ui*.woff2)을 만든다. Pretendard(OFL)에서 그 페이지에 나오는 글자만 남긴다.
// 글이나 앱 화면이 바뀌어 build-demo 가 "글꼴에 없는 글자" 로 멈추면 node scripts/landing-font.mjs 를 돌린다. uv(https://docs.astral.sh/uv/)가 있어야 한다.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TEXT } from "../landing/text.mjs";

const root = join(import.meta.dirname, "..");
/** 그 언어의 페이지에서 이 글꼴로 그리는 글자. 영어 글은 DM Sans 라 앱 화면과 언어 이름만 센다. */
export const landingChars = (lang) => {
  const windows = Object.values(JSON.parse(readFileSync(join(root, "landing/windows.json"), "utf8"))[lang]).map((w) => w.html.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt);/g, "")).join("");
  return (windows + (lang === "en" ? TEXT.en.other : JSON.stringify(TEXT[lang]))).replace(/\s/g, "");
};

if (process.argv[1] === import.meta.filename) for (const lang of Object.keys(TEXT)) {
  // 영문, 숫자, 문장 부호는 쓰지 않아도 모두 넣는다
  const basic = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("") + "\u00a0–‘’“”•…›●";
  const chars = [...new Set(basic + landingChars(lang))].sort().join(""), name = `landing/fonts/docent-ui${lang === "en" ? "" : `-${lang}`}`;
  writeFileSync(join(root, `${name}.txt`), chars);
  // Pretendard 는 예약된 이름이라 줄인 글꼴에는 다른 이름을 붙인다(OFL 3항)
  execFileSync("uv", ["run", "--no-project", "--with", "fonttools[woff]", "python", "-c", `
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
src, text, out = sys.argv[1:]
o = subset.Options(); o.layout_features = ["kern", "liga", "calt", "ccmp", "locl", "tnum"]; o.name_IDs = ["*"]
f = TTFont(src); s = subset.Subsetter(o); s.populate(text=open(text, encoding="utf-8").read()); s.subset(f)
for n in f["name"].names:
    if n.nameID in (1, 3, 4, 16): n.string = "Docent UI"
    if n.nameID in (6, 25): n.string = "DocentUI"
f.flavor = "woff2"; f.save(out)
`, join(root, "app/assets/PretendardVariable.woff2"), join(root, `${name}.txt`), join(root, `${name}.woff2`)], { stdio: "inherit" });
  console.log(`${name}.woff2`, chars.length, "글자", Math.round(readFileSync(join(root, `${name}.woff2`)).length / 1024), "KB");
}
