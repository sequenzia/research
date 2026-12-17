# Synapse

Run `node concepts/preview.mjs` from the repository root after installing the site's dependencies. Open [Synapse](http://127.0.0.1:3030/) to read the current public library. The preview uses the same paths as the main site, including [About](http://127.0.0.1:3030/about) and [Saved](http://127.0.0.1:3030/saved).

The cover starts with the featured piece, then follows the catalog without repeating it. Swipe, use the arrows or select a progress bar. The two Save buttons for a piece share one bookmark in this browser.

## Synapse Studio

Open [Compare artwork](http://127.0.0.1:3030/studio?gallery=1) to see both pieces together. Choose a pair to try it on the cover, library, Saved page and article headers. The **Compare** button reopens the gallery.

| Artwork | AI Agent Software Factories | Mapping the Codex ecosystem |
| --- | --- | --- |
| [Miniature](http://127.0.0.1:3030/studio?form=miniature) | A code tile passes an inspection gate. | A cable connects a terminal to a cloud server. |
| [Screen print](http://127.0.0.1:3030/studio?form=print) | A view inside the assembly line. | A protected processor inside a computer. |
| [Route map](http://127.0.0.1:3030/studio?form=map) | One issue leads to three merges, including a conflict fix. | An issue investigator divides work among the app, hosted loop and container. |

[Studio](http://127.0.0.1:3030/studio) starts with Miniature. Try Classic, Lagoon, Ember or Pearl without changing the illustration. The maps follow the palette. The miniatures and screen prints keep their own colors.

Choose **Sculpture** for the original animated covers. Open a label for details and press Escape to close it. **Mix & match** lets you choose the palette and sculpture independently. With Cubes, use the structure controls to try variations such as [Ember with Layers](http://127.0.0.1:3030/studio?palette=ember&form=cubes&structure=layers).

Copy the URL to return to the same settings. They follow you through articles and the library. **Exit Studio** restores the standard Synapse view. Earlier links starting with `/synapse` or `/studio` still open the corresponding page.

### Screen prints

[Compare the screen prints](http://127.0.0.1:3030/studio?form=print&gallery=prints) or choose **Screen print → All prints**. Select **Preview pair** to try a matching set. To mix styles, choose one image for each study and select **Apply prints**. For example, combine [Night shift for Factories and Wayfinding for Codex](http://127.0.0.1:3030/studio?form=print&factoryPrint=night&codexPrint=wayfinding).

| Pair | Software Factories | Codex |
| --- | --- | --- |
| [Cutaway](http://127.0.0.1:3030/studio?form=print&print=cutaway) | An industrial arm and inspection gate | A processor in a transparent enclosure |
| [Night shift](http://127.0.0.1:3030/studio?form=print&print=night) | An engineer watching an automated line | A programmer surrounded by server racks |
| [Wayfinding](http://127.0.0.1:3030/studio?form=print&print=wayfinding) | Three rail lines for one change | A folded map from terminal to server towers |
| [Original](http://127.0.0.1:3030/studio?form=print&print=original) | A stamped code review | A choice of sockets |

## Refresh and verify

The script rebuilds a local copy in `.local/design-review/`. Restart it after source changes. It refreshes the site layout, components, catalog, approved MDX, diagrams and styles, then applies the Synapse covers and Studio controls. Keep edits here in `concepts/`. Generated files are replaced on the next run.

- Use `PORT=3031 node concepts/preview.mjs` to select another port, or add `--dev` for a development build.
- Run `npx playwright test -c concepts/playwright.config.ts` to check Synapse against the site's reading tests and the concept's own tests. Playwright reuses the preview if it is running and starts one otherwise.
- The public app has no dependency on this preview. Sign-in and private discussions remain disconnected. The articles and their diagrams are readable without JavaScript.

## Artwork

The [illustration prompts](ARTWORK.md) accompany the transparent WebP files in [assets/illustrations](assets/illustrations/). The SVG maps in [illustrations.tsx](illustrations.tsx) draw on the opening examples in the two articles. Their line highlights play once and respect reduced motion. The explanatory figures inside the articles still come from the site's SVG plates.

The animated sculptures use WebGL 2 and respect reduced motion. Their library thumbnails and browsers without WebGL use static WebP images.

After changing [sculptures.ts](sculptures.ts) or [cube-layouts.mjs](cube-layouts.mjs), run `node --experimental-strip-types concepts/posters.mjs` to rebuild Studio's poster sheets. To update just a few models, append their names, for example `frame layers`.
