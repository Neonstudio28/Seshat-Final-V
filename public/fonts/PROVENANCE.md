# FaceTypes font selection and provenance

Source inspected: <https://facetypes.xyz/> on 2026-12-09. FaceTypes states that every listed typeface is licence-checked for commercial use, credited, and linked to its designer or official source.

Selected pairing for the hoplite-inspired Sheshat marketing site:

1. **Host Grotesk** — primary UI and marketing sans. FaceTypes classifies it as Sans serif · Grotesque, “Contemporary grotesk with open, even forms,” Essential/Strong-quality open type, SIL Open Font License.
2. **Source Serif 4** — editorial/display serif for worksheet, classroom, and print-oriented moments. FaceTypes classifies it as Serif · Transitional, “Transitional serif with optical sizes,” SIL Open Font License. It is more sober and professional than a game-like display face.
3. **JetBrains Mono** — technical/instrument monospace for WebMCP tool names, constraint metadata, and product UI labels. SIL Open Font License.

No pixel/game font was selected: FaceTypes does include game-adjacent display/pixel fonts, but they would fight the restrained hoplite-style product direction. This pairing keeps the page technical, editorial, and education-oriented.

## Downloaded files

The exact files below were downloaded from FaceTypes' local Google Fonts preview file endpoints. They were inspected with `fontTools` and are complete variable fonts, not invented or redrawn assets.

| File | Typeface / family name for CSS | Source file inspected | Variable axes present | Embedded version | SHA-256 |
| --- | --- | --- | --- | --- | --- |
| `host-grotesk-variable.woff` | `Host Grotesk` | `https://facetypes.xyz/gfonts/host-grotesk-1.woff` | `wght` 300–800 | 1.003 | `5f671111f29463d0d2e92515259c2542af90674a110cc07d53b9ae1737d29035` |
| `source-serif-4-variable.woff` | `Source Serif 4` | `https://facetypes.xyz/gfonts/source-serif-4-1.woff` | `wght` 200–900, `opsz` 8–60 | 4.004 | `256dd7d2d0c070cf2971b9c424a59217e4f7ce9cb249bc90bc4f73e8caf75bf2` |
| `jetbrains-mono-variable.woff` | `JetBrains Mono` | `https://facetypes.xyz/gfonts/jetbrains-mono-1.woff` | `wght` 100–800 | 2.211 | `42036850c8a28276739d6a72ba58394120ea5e57a9044701ab9932f38c6b9be0` |

## FaceTypes/source pages

- Host Grotesk: <https://facetypes.xyz/host-grotesk/> — designer credit: Element Type, Doğukan Karapınar, İbrahim Kaçtıoğlu; licence: SIL Open Font License.
- Source Serif 4: <https://facetypes.xyz/source-serif-4/> — designer credit: Frank Grießhammer; licence: SIL Open Font License.
- JetBrains Mono: <https://facetypes.xyz/jetbrains-mono/> — designer credit: JetBrains, Philipp Nurullin, Konstantin Bulenkov; licence: SIL Open Font License.

Licence files copied next to the fonts:

- `LICENSE-host-grotesk.txt` from <https://raw.githubusercontent.com/google/fonts/main/ofl/hostgrotesk/OFL.txt>
- `LICENSE-source-serif-4.txt` from <https://raw.githubusercontent.com/google/fonts/main/ofl/sourceserif4/OFL.txt>
- `LICENSE-jetbrains-mono.txt` from <https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/OFL.txt>

The font metadata itself also names the SIL Open Font License, Version 1.1. Source Serif uses the Reserved Font Name “Source”; do not rename the font family or sell the font files on their own.

## Recommended `@font-face` CSS

Do not paste this blindly into shared CSS while the parent lane is being edited; integrate it in the parent branch when ready.

```css
@font-face {
  font-family: "Host Grotesk";
  src: url("/fonts/host-grotesk-variable.woff") format("woff");
  font-weight: 300 800;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "Source Serif 4";
  src: url("/fonts/source-serif-4-variable.woff") format("woff");
  font-weight: 200 900;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "JetBrains Mono";
  src: url("/fonts/jetbrains-mono-variable.woff") format("woff");
  font-weight: 100 800;
  font-style: normal;
  font-display: swap;
}
```

Recommended use:

```css
--mk-font: "Host Grotesk", system-ui, sans-serif;
--mk-serif: "Source Serif 4", Georgia, serif;
--mk-mono: "JetBrains Mono", ui-monospace, monospace;
```

For editorial headlines, use Source Serif 4 at weight 560–680 with `font-variation-settings: "opsz" 44;` where supported. For compact product/UI copy, use Host Grotesk at 400–650. For WebMCP/tool/instrument labels, use JetBrains Mono at 450–600.
