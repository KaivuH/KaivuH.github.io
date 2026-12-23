// Render the site with Node's standard library. GitHub Pages serves the checked-in HTML.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const read = (file) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n').trim()
const json = (name) => JSON.parse(read('content/' + name + '.json'))
const version = (file) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10)
const links = json('links')
const research = json('research')
const writing = json('writing')
const artUrl = (name) => {
  const file = `assets/art/${name}.webp`
  return `/${file}?v=${version(file)}`
}
const animals = json('animals').map((animal) => ({
  ...animal,
  drawing: artUrl(`${animal.id}-small`),
  painting: artUrl(animal.id),
}))
const [lead, researchArt] = animals
const [opening, education, interests, previous] = read('content/about.txt').split(/\n\n+/)
const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const stories = writing.stories.map(({ slug, type, url }) => {
  assert.match(slug, /^[a-z0-9-]+$/)
  const [heading, ...lines] = read(`writing/${slug}.md`).split('\n')
  assert(heading.startsWith('# '))
  const body = lines.join('\n').trim()
  const summary =
    type === 'Fiction'
      ? body.split('. ')[0] + '.'
      : body
          .split('\n')
          .slice(0, slug === 'post-memoriam' ? 1 : 2)
          .join('\n')
  return { slug, type, url, body, summary, title: heading.slice(2).trim() }
})
const featured = writing.highlights
const ids = [
  ...stories.map((s) => s.slug),
  ...writing.tweets.map((t) => t.id),
  ...writing.essays.map((e) => e.post),
]
assert.equal(new Set(featured).size, featured.length)
for (const id of featured) assert(ids.includes(id), 'Unknown writing highlight ' + id)

const up =
  '<svg viewBox="0 0 24 24" class="up" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg>'
const external = 'target="_blank" rel="noopener"'
const out = (url, text) => `<a href="${escape(url)}" ${external}>${text}</a>`
const summaryLinks = [
  ['X', 'twitter', 'x.png'],
  ['Google Scholar', 'scholar', 'scholar.ico'],
  ['GitHub', 'github', 'github.svg'],
  ['LessWrong', 'lesswrong', 'lesswrong.ico'],
  ['Substack', 'substack', 'substack.png'],
]

function plate(id) {
  const a = animals.find((item) => item.id === id)
  const first = a === lead
  return `<a class="plate ${first ? '' : 'side '}${id}-art" data-animal="${id}" href="${a.painting}" aria-label="View ${a.name}">
     <img src="${a.drawing}" alt="${escape(a.short)}" width="${a.width}" height="${a.height}" ${first ? 'fetchpriority="high"' : 'loading="lazy"'}>
    </a>`
}
function sidebar(home) {
  const nameTag = home ? 'h1' : 'div'
  return `<aside>
   <div class="brand">
    ${plate(lead.id)}
    <${nameTag} class="name"><a href="/">Kaivu Hariharan</a></${nameTag}>
   </div>
   <nav aria-label="Main">
    <a href="/#research">Research</a>
    <a href="/#writing">Writing</a>
    <hr>
    <div class="profiles">
     ${summaryLinks.map(([label, key, file]) => `<a title="${label}" href="${links[key]}" ${external}><img class="profile-icon ${key}" src="/assets/profiles/${file}" width="22" height="22" alt="${label}"></a>`).join('\n     ')}
    </div>
   </nav>
  </aside>`
}
function intro() {
  const first = escape(opening)
    .replace('METR', out(links.metr, 'METR'))
    .replace('Fulcrum', out(links.fulcrum, 'Fulcrum'))
    .replace('co-founded', '<span class="nowrap">co-founded</span>')
  const second = escape(education).replace('Jacob Andreas', out(links.jacobAndreas, 'Jacob Andreas'))
  return `<div class="intro">
    <p><span class="greeting">Hi, I’m Kaivu<span>!</span></span> ${first}</p>
    <p>${second}</p>
    <p>${escape(interests)}</p>
   </div>
   <details class="previous">
    <summary>Previously</summary>
    <ul>${previous
      .split('\n')
      .slice(1)
      .map((line) => '<li>' + escape(line.replace(/^- /, '')) + '</li>')
      .join('')}</ul>
   </details>`
}
function filters(section, list, views, more = '') {
  return `<div class="filters" role="group" aria-label="${section} selection" hidden>
     ${Object.entries(views)
       .map(
         ([key, label], index) =>
           `<button type="button" data-view="${key}" aria-controls="${list}" aria-pressed="${index === 0}">${label}</button>`,
       )
       .join('\n     ')}
     ${more}
    </div>`
}
function publication({ title, org, date, post, site, paper, format, highlight, thread }) {
  const primary = post || site || paper
  const label = format || (post ? 'Research post' : site ? 'Project site' : 'Paper')
  if (thread) assert.match(thread, /^https:\/\/x\.com\/\w+\/status\/\d+$/, 'Invalid thread for ' + title)
  const byline = thread && 'Thread on X by @' + new URL(thread).pathname.split('/')[1]
  const views = [highlight && 'research', post && 'research-posts', paper && 'research-papers'].filter(
    Boolean,
  )
  return `<div class="publication study" data-views="${views.join(' ')}">
      <a class="study-main" href="${escape(primary)}" ${external} aria-label="${escape(title)}, ${label}">
       <span class="study-title">${escape(title)}</span><b aria-hidden="true"></b>
       <span class="format">${label}${up}</span>
      </a>
      ${paper && paper !== primary ? `<a class="format" href="${escape(paper)}" ${external} aria-label="${escape(title)}, Paper (${org})">Paper${up}</a>` : ''}
      ${thread ? `<a class="format thread" href="${escape(thread)}" ${external} title="${byline}" aria-label="${escape(title)}, ${byline}">Thread${up}</a>` : ''}
      <small>${escape(org)} · ${date}</small>
     </div>`
}
function studies() {
  return `<section id="research" class="shelf" aria-labelledby="research-title">
    <div class="heading"><h2 id="research-title">Research</h2>${plate(researchArt.id)}</div>
    ${filters('Research', 'papers', { research: 'Highlights', 'research-all': 'All research', 'research-posts': 'Research posts', 'research-papers': 'Papers' }, out(links.scholar, 'Google Scholar' + up))}
    <div id="papers">
     ${research.map(publication).join('\n     ')}
    </div>
   </section>`
}

function entryAttrs(id, genre) {
  const rank = featured.indexOf(id)
  return `data-views="${genre}${rank >= 0 ? ' writing' : ''}"${rank >= 0 ? ' data-rank="' + rank + '"' : ''}`
}
function storyEntry({ slug, type, title, summary }) {
  return `<a class="entry" ${entryAttrs(slug, type === 'Poem' ? 'poems' : 'fiction')} href="/writing/${slug}/">
      <div>
       <div class="storyname"><span>${escape(title)}</span><b aria-hidden="true"></b><small>${type}</small></div>
       <p>${escape(summary).replaceAll('\n', '<br>')}</p>
      </div>
     </a>`
}
function essayEntry({ title, org, date, post }) {
  const linkedTitle = escape(title).replace(
    /\S+$/,
    (word) => '<span class="tail">' + word + up + '</span>',
  )
  return `<a class="publication" ${entryAttrs(post, 'essays')} href="${escape(post)}" ${external}>
      <span>${linkedTitle}</span><b aria-hidden="true"></b><small>${org} · ${date}</small>
     </a>`
}
function tweetEntry({ id, text, date }) {
  return `<a class="tweet" ${entryAttrs(id, 'short-form')} href="https://x.com/KaivuHariharan/status/${id}" ${external}>
      <span>${escape(text)}</span><small>Twitter · ${date}${up}</small>
     </a>`
}
function writingShelf() {
  const entries = [
    ...stories.map(storyEntry),
    ...writing.essays.map(essayEntry),
    ...writing.tweets.map(tweetEntry),
  ]
  return `<section class="shelf" id="writing" aria-labelledby="writing-title">
    <div class="heading"><h2 id="writing-title">Writing</h2>${plate('archaeopteryx')}</div>
    ${filters('Writing', 'pieces', { writing: 'Highlights', 'writing-all': 'All<span> writing</span>', poems: 'Poems', fiction: 'Fiction', essays: 'Essays', 'short-form': 'Short form' })}
    <div id="pieces">
     ${entries.join('\n     ')}
    </div>
    <div class="more">
     <div class="more-links">
      <a data-views="writing writing-all essays" href="${links.lesswrong}" ${external}>More on LessWrong${up}</a>
      <a data-views="writing writing-all poems fiction" href="${links.substack}" ${external}>Immortal Coils on Substack${up}</a>
      <a data-views="short-form" href="${links.twitter}" ${external} hidden>More on Twitter${up}</a>
     </div>
     ${plate('auk')}
    </div>
   </section>`
}
function footer() {
  const separator = '<i aria-hidden="true">·</i>'
  return `<footer>
    ${plate('thylacine')}
    <div class="contact-links">
     ${[links.email, links.workEmail].map((address) => `<a href="mailto:${address}">${address}</a>`).join(separator)}
     ${separator}<a href="#top">Back to top ↑</a>
    </div>
   </footer>`
}
const spider =
  '<svg class="lace" viewBox="0 0 26 57" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M13 0v35" stroke-width=".6"/><g stroke-width="1.2"><path d="M12 39 6 33 1 25m11 16-7-4-4-5m11 10-7 1-4 6m11-6-5 6-1 6M14 39l6-6 5-8M14 41l7-4 4-5M14 43l5 1 4 6M14 43l5 6 1 6"/><ellipse cx="13" cy="37" rx="3.4" ry="5.4" fill="currentColor"/><circle cx="13" cy="43" r="2.2" fill="currentColor"/></g></svg>'
function storyPage(story, next) {
  const { type, slug, title, url, body } = story
  const paragraphs = body.split(/\n\n+/).map((paragraph) => {
    const lines = escape(paragraph).split('\n')
    const text =
      type === 'Poem'
        ? lines.map((line) => `<span class="line-of-verse">${line}</span>`).join('')
        : lines.join('\n')
    return `<p>${text}</p>`
  })
  return `<article class="${type.toLowerCase()}">
    <div class="storynav"><a href="/#writing">← Writing</a>${out(url, 'Read on Substack' + up)}</div>
    <h1>${escape(title)}</h1>
    ${slug === 'black-lace-weaver' ? spider : ''}
    <div class="piece">${paragraphs.join('')}</div>
    <div class="fleur" aria-hidden="true">❧</div>
    <div class="storynav"><a class="return" href="/">← Home</a><a href="/writing/${next.slug}/">${escape(next.title)} →</a></div>
   </article>`
}
function gallery() {
  const figures = animals.map(
    ({ id, name, quote, author, work, source, alt, painting }) => `<figure data-id="${id}" hidden>
    <img data-src="${painting}" alt="${escape(alt)}" width="1536" height="1024">
    <figcaption>
     <h2 id="${id}-name">${name}</h2>
     <blockquote id="${id}-quote" cite="${escape(source)}">“${escape(quote)}”</blockquote>
     <div class="specieslinks">
      <button class="prev-animal" aria-label="Previous illustration">←</button>
      <a href="${escape(source)}" ${external} aria-label="${escape(author)}, ${escape(work)}">${escape(author)}</a>
      <button class="next-animal" aria-label="Next illustration">→</button>
     </div>
    </figcaption>
   </figure>`,
  )
  return `<dialog id="animals" aria-label="Illustrations">
   <button class="exit" aria-label="Close" autofocus>×</button>
   ${figures.join('\n   ')}
  </dialog>`
}
function page(content, story) {
  const title = story ? escape(story.title) + ' · Kaivu Hariharan' : 'Kaivu Hariharan'
  const url = 'https://kaivu.org/' + (story ? 'writing/' + story.slug + '/' : '')
  const description = escape(story ? story.summary.replaceAll('\n', ' ') : opening)
  return `<!doctype html>
<html lang="en">
 <head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="author" content="Kaivu Hariharan">
  <meta name="theme-color" content="#faf6e9">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="${story ? 'article' : 'website'}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="https://kaivu.org${lead.painting}">
  <meta property="og:image:alt" content="${escape(lead.alt)}">
  <link rel="icon" href="${lead.drawing}" type="image/webp">
  <link rel="preload" href="/assets/fonts/crimson-pro-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css?v=${version('styles.css')}">
  <script src="/script.js?v=${version('script.js')}" defer></script>
 </head>
 <body class="field-notes" id="top">
  <a class="skip" href="#main">Skip to content</a>
  <div class="site${story ? ' reading' : ''}">
  ${sidebar(!story)}
  <main id="main">
   ${content}
  </main>
  </div>
  ${gallery()}
 </body>
</html>
`.replace(/^[ \t]+$/gm, '')
}
writeFileSync('index.html', page([intro(), studies(), writingShelf(), footer()].join('\n   ')))
for (const [index, story] of stories.entries()) {
  const dir = 'writing/' + story.slug
  mkdirSync(dir, { recursive: true })
  const next = stories[(index + 1) % stories.length]
  writeFileSync(dir + '/index.html', page(storyPage(story, next), story))
}
