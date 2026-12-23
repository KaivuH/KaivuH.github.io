# kaivu.org

GitHub Pages serves the checked-in HTML from the root of `master`. To update the site, edit the source files, run `node build.mjs` with Node 18 or newer, and commit the regenerated HTML alongside the changes. No packages are required. Preview the site with `python3 -m http.server 8000 --bind 127.0.0.1` at [localhost](http://127.0.0.1:8000/).

## Editing the site

- The bio and profiles live in `content/about.txt` and `content/links.json`.
- Add research to `content/research.json`. The `highlight` flag controls the default selection. A post or project page takes precedence when a paper is also available. To link a discussion on X, set `thread` to the URL of its first post.
- The first line of each file in `writing/` is its title. Blank lines divide paragraphs or stanzas. Register new pieces in `content/writing.json`, along with the corresponding Substack link. Its `highlights` array lists story slugs, essay URLs or tweet IDs in display order.
- Edit animal captions and quote sources in `content/animals.json`. The homepage uses the small WebP files and loads the larger version when a reader opens the illustration.
- Run the build after editing `styles.css` or `script.js` to update their cache keys.

## Assets

The site hosts Crimson Pro locally under the [SIL Open Font License](assets/fonts/crimson-pro.txt).

The profile links use the [X logo](https://about.x.com/en/who-we-are/brand-toolkit), [Google Scholar site icon](https://scholar.google.com/favicon.ico), [GitHub Invertocat](https://brand.github.com/foundations/logo), [LessWrong site icon](https://res.cloudinary.com/lesswrong-2-0/image/upload/v1497915096/favicon_lncumn.ico) and [Substack logo](https://substack.com/brand).
