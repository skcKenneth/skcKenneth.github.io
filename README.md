# Kenneth Cheng · hub

[English](https://skckenneth.github.io/) · [繁體中文](https://skckenneth.github.io/zh/) · [Directory](https://skckenneth.github.io/)

Directory, legacy page routing and combined feeds. The [bilingual modelling class](https://skckenneth.github.io/modeling-class/) now owns its lessons. Both hub languages link there. Keep the 92 original HTML addresses in `scripts/modeling-routes.json` for bookmarks and existing classroom links. The hub retains frozen copies of the original public downloads under `/resources/` because an HTML redirect would break direct PDF, ZIP and code downloads. Keep new content in the course repository. The original renderer is archived under `editorial/`. The shared storage helper and students’ local records are unchanged.

建模班入口已移往[獨立教材站](https://skckenneth.github.io/modeling-class/)。原有 92 條教材網址會轉往相應語言及頁面，保留章節錨點與已允許的課堂參數。直接下載連結繼續提供舊版本。首次切換前，先在教材站的原始碼目錄執行 `python scripts/legacy-check.py --live`，檢查公開版本。回復時先復原主站舊版，確認兩語教材及下載可用，再處理獨立教材站。

The activity resolver stores no student responses. Run the Refresh combined RSS workflow for an immediate two-language update. The scheduled check runs every six hours and only commits a validated pair if it changed.

## ManimGX Gallery · 動畫作品

The header and section 06 open [ManimGX Gallery](https://skckenneth.github.io/gallery/). The search chooser forwards the current language and query to the Gallery. Keep film metadata and playback pages in the independent [Gallery repository](https://github.com/skcKenneth/gallery). Verify its home pages, search and sitemap before publishing directory changes.

頁首「動畫作品」及目錄第六欄直達 [ManimGX Gallery 繁中版](https://skckenneth.github.io/gallery/zh/)。選站搜尋會保留語言和關鍵字。影片目錄及播放頁由分站維護。更新主站前，先確認分站兩個語言版本的首頁、搜尋及網站地圖可用。

## Python Lab · Python 互動練習室

Section 04 links to [Python Lab](https://skckenneth.github.io/python-lab/) alongside the modelling class. Before publishing the hub, check both languages of the independent lab, including `search/`, `search/preview.json`, and the shared `/python-lab/sitemap.xml`. The search picker passes the query to the selected language. The existing `/teaching/python-labs/` classroom bookmark still belongs to the modelling class.

第 04 欄保留建模班，另加 [Python 互動練習室](https://skckenneth.github.io/python-lab/zh/)。發布主站前，請先確認分站兩個語言版本的首頁、搜尋結果、搜尋摘要及網站地圖可用。舊教材書籤繼續轉往建模班。

## Maintenance · 維護

Use Node 22.19+ or 24, pnpm 11.7.0 and Python 3.10+. Run `pnpm install --frozen-lockfile`, `pnpm audit --audit-level low`, `pnpm run build`, then `pnpm preview`. Open `/`. The Pages workflow checks the output on `master` before deployment and verifies the published revision. Each repository builds in isolation.

The editable, published page source is in `public/`, including its site-local HTML, JavaScript, styles and media. It originated in the [pre-migration Astro release](https://github.com/skcKenneth/skcKenneth.github.io/tree/2919653d5dd35fe60b695adf69715eeb31ee5f50). Retained source materials under `editorial/` where supplied are for editing and provenance. Changing a reference file alone does not regenerate its HTML. Astro copies the approved tree, emits the local crawler policy and runs the independent index and validation scripts. The validator rebuilds the sitemap, bilingual search where applicable and `release.json`. Keep private material out of the entire public repository.

以 `public/` 內中英文頁面為發佈版本。改動後同步檢查語言切換、站內搜尋、跨站回鏈、手機和桌機。替換圖檔、影片或教材時，核對來源後更新 `checksums.json` 內相應 SHA-256。提交前確認 `dist/` 只含本站公開資料。修改目錄或檔名時，同步更新舊頁轉址。保留使用中的活動編號及本機資料名稱。

For a rollback, check out a known good revision in a separate directory, rebuild it and verify its media checksums. Restore that version through a reviewed revert or a forward commit on `master`. Keep the current revision in history. Restore the destination before switching directory links. Never overwrite learners' local data.
