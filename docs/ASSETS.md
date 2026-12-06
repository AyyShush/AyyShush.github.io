# Asset map

Every file of the original site (master `08fc1d0`) and where it lives now. Aayush approved
restoring all original assets on 6 December 2026, including third-party art (Mario-style sprites,
Sans, the Bliss photo, Windows-style icons and cursors). Rights for those remain his decision and
are listed here so they can be reviewed before release.

Status: **restored** (same image or sound, possibly resized or recompressed), **replaced**
(behaviour kept with different code), **not used** (was not user-facing in the original either).

## Audio

| Original                              | Now                                   | Status                                             |
| ------------------------------------- | ------------------------------------- | -------------------------------------------------- |
| `Audio/startup.mp3`                   | `public/audio/startup.mp3`            | restored                                           |
| `Audio/DialUpAmbience.mp3`            | `public/audio/dialup.mp3`             | restored                                           |
| `Audio/KeyStrokes/1.mp3` to `10.mp3`  | `public/audio/keys/1.mp3` to `10.mp3` | restored (the original loader only used these ten) |
| `Audio/KeyStrokes/11.mp3` to `22.mp3` | none                                  | not used by the original loader                    |

## Wallpapers (Themes window)

| Theme                                                                                                              | Original                                    | Now                                 | Status                          |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- | ----------------------------------- | ------------------------------- |
| Moon Flower (default)                                                                                              | `Images/MandelaImages/Moon Flower.jpg`      | `public/wallpapers/moonflower.jpg`  | restored, max 2560 px           |
| Bliss                                                                                                              | `Images/MandelaImages/Bliss.jpg`            | `public/wallpapers/bliss.jpg`       | restored, max 2560 px           |
| Bliss Retro                                                                                                        | `Images/Retro/Bliss.jpg`                    | `public/wallpapers/bliss-retro.jpg` | restored                        |
| Radiance                                                                                                           | `Images/MandelaImages/Radiance.jpg`         | `public/wallpapers/radiance.jpg`    | restored                        |
| Crescent                                                                                                           | `Images/Retro/Crescent.jpg`                 | `public/wallpapers/crescent.jpg`    | restored                        |
| Follow                                                                                                             | `Images/MandelaImages/Follow.jpg`           | `public/wallpapers/follow.jpg`      | restored                        |
| Tulips                                                                                                             | `Images/MandelaImages/Tulips.jpg`           | `public/wallpapers/tulips.jpg`      | restored                        |
| (theme previews)                                                                                                   | none (the monitor image was a missing file) | `public/wallpapers/*-thumb.jpg`     | new, drawn inside a CSS monitor |
| Autumn, Dune, Red moon desert, Stonehenge, Fuji, Oasis, `another one.jpg`, `wp3210870.jpg`, `Retro/background.png` | none                                        | not used by any theme               |

## Icons and cursors

| Original                                                         | Now                                       | Status                          |
| ---------------------------------------------------------------- | ----------------------------------------- | ------------------------------- |
| `Images/Icons/MSN.png`                                           | `public/icons/msn.png`                    | restored, 128 px                |
| `Images/Icons/Internet Explorer.png`                             | `public/icons/ie.png`                     | restored, 128 px                |
| `Images/Icons/itch.png`                                          | `public/icons/itch.png`                   | restored, 128 px                |
| `Images/Icons/file.png`                                          | `public/icons/txt.png`                    | restored, 128 px                |
| `Images/Icons/Folder.png`                                        | `public/icons/xp-folder.png`              | restored, 128 px                |
| `Images/Icons/Instable Icon.png`, `Escape.png`                   | `public/icons/instable.png`, `escape.png` | restored, 128 px                |
| `Images/Icons/mariojump.png`                                     | `public/icons/mariojump.png`              | restored                        |
| `Images/Retro/Microsoft_Logo_Wingdings_Font.png`                 | `public/icons/start-logo.png`             | restored, 64 px                 |
| `Images/Retro/loudspeaker_muted-1.png`, `loudspeaker_rays-1.png` | `public/icons/speaker-*.png`              | restored                        |
| Cursors embedded in `CSS/retro.css`                              | `public/cursors/pointer.cur`, `move.cur`  | restored                        |
| `online_icon.png`, `offline_icon.png` (missing in the original)  | CSS presence dots                         | replaced                        |
| Font Awesome toolbar glyphs (external kit)                       | Unicode glyphs                            | replaced, no third-party script |

## OldPortfolio.exe

| Original                                                                                                                                                           | Now                                             | Status                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- | ----------------------------------------------------- |
| `indexold.html`, `scripts/functionalities.js`, `CSS/style.css`, `carousel.css`, `typewriter.css`                                                                   | `oldportfolio/index.html`, `src/oldportfolio/*` | replaced (same scenes and mechanics in React and CSS) |
| `indexcontent.html` (unfinished earlier draft)                                                                                                                     | redirect to `/oldportfolio/`                    | replaced                                              |
| `Images/*.png` tiles, clouds, castle, pipes, flag, coins, `Sans.png`, `CSS/mariosprite96x102.png`                                                                  | `public/legacy/img/`                            | restored                                              |
| `Images/Block*.png`, `UBlockBorder.png`, `PipeVertSmol.png`, `coinEmpty.png`, `Goal Flag.png`, `mariosprite.png`, `overworld_bg.png`, `background.png`, `Itch.png` | none                                            | not used by the original page                         |
| `Slides/slide-1` to `slide-10`                                                                                                                                     | `public/legacy/slides/slide-*.jpg`              | restored, max 1280 px                                 |
| `Slides/*.pdf`, `Slides/unix-architecture.png`, `Slides/SlideList.txt`, `WorkImages/img1.png`                                                                      | none (captions kept in `src/content/legacy.ts`) | not shown in the original                             |
| `CSS/nes.css` and unpkg NES.css                                                                                                                                    | small subset in `oldportfolio.css`              | replaced                                              |
| `scripts/mariocoin.js`, `CSS/mariocoin.css` (hotlinked images and sounds)                                                                                          | none                                            | not used by the original page                         |
| Press Start 2P (Google Fonts)                                                                                                                                      | `public/fonts/press-start-2p.woff2` (OFL)       | restored, self-hosted                                 |

## Other

| Original                                                | Now                                                                | Status                                    |
| ------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------- |
| `fonts/w95fa.woff2`                                     | `public/fonts/w95fa.woff2` (OFL)                                   | restored                                  |
| `fonts/w95fa.woff`, `W95FA.otf`                         | none                                                               | duplicates of the woff2                   |
| `js/youtube_videos.json`                                | `src/content/videos.ts`                                            | restored (all 15 videos, original titles) |
| `js/comments.json`                                      | `src/content/videos.ts` (`youtoobComments`)                        | restored, labelled simulated              |
| `youtoobhome.html`, `youtoobvideo.html`                 | Youtoob inside Internet Explorer; redirects to `/desktop/#youtoob` | replaced                                  |
| `CSS/classic.css`, `CSS/layout.css`, `lib/OS/` (os-gui) | none                                                               | not linked by any original page           |
| `CNAME`                                                 | `public/CNAME`                                                     | restored                                  |
