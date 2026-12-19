# Writing Style

Style target for drafting and editing posts in `content/posts`.
Derived from the 2023–2025 posts by `author: isotopp` (about 34 German, 70 English).

## Scope
- Every rule here, corrections included, applies to posts with `author: isotopp`.
- Guest posts (any other `author:`, for example `oliof`) are edited only when the user names that post directly.
  Before writing, show the intended changes and wait for the user's confirmation. Their style stays theirs.

## Both Languages

### Front Matter
- `author: isotopp`, `title`, `date`, `feature-img`, `toc`, `tags`, `aliases`.
- `date`: early morning UTC on the publication day, so same-day deploys do not treat the post as future content.
  First post of a day `01:02:03`, the next `02:03:04`, then `03:04:05`, and so on.
- `tags`: exactly one of `lang_de` / `lang_en`, then topic tags (`energy`, `mysql`, `computer`, `work`, ...).
  `erklaerbaer` marks explainers in either language.
- `aliases`: `/YYYY/MM/DD/<slug>.html`.
- `feature-img`: `assets/img/background/rijksmuseum.jpg` unless the topic has its own (`mysql.jpg`, `schloss.jpg`).
- `toc: true` for posts with sections, `false` for short ones.

### Source Layout
- One sentence per line. Break long sentences again at clause boundaries (comma, colon, conjunction).
  Paragraphs are separated by blank lines; there is no fixed-width wrapping.
- Short paragraphs, one idea each. A one-line paragraph is the tool for emphasis or a turn ("Anyway.", "Daheim fährt das Auto also gratis.").
- `---` separates an addendum or the next part of a thread.

### Structure
- The first line states the trigger: a quoted reply, a news headline, an error message, a measurement, or a plain claim.
  Quote the source as link plus `>` blockquote, then react.
- Many posts are edited Mastodon threads. Say so in one line ("Aus meinem Mastodon-Thread:", "based on a series of posts on Mastodon").
  Replies appear as `Name:` plus blockquote, followed by the answer; collect them under `# Fragen und Antworten` / `# Questions` with one `##` per reply.
- Order: problem or claim, then mechanics and numbers, then consequence or recommendation.
- Headings: mostly `#`, `##` only below. Terse noun phrases (`# Kosten`, `# Ladeleistung`, `# Unblocking`), questions only in Q&A sections.
- End on the conclusion, a recommendation, or a dry one-liner ("This is how process and civilization work.").
  Long English technical posts may close with `# TL;DR` or `# Summary`; essays may end with a question to the reader or `# See also`.

### Evidence
- Concrete numbers with units and a space: `42 kWh`, `0.483 Euro/kWh`, `11 kW`, `200l`, `15ºC`.
- Calculations go into a `console` fence: formula, result, optional `#` comment.
- Own experience is primary evidence: the house, the cars, the solar array, the (ex-)employer, product names and prices.
- History gets dates, bug numbers, worklog IDs, commit hashes, versions.
- Technical walkthroughs: error message as quote, the command, its output, then a short interpretation after each snippet.

### Links, Images, Code
- External sources linked inline on the claim they support. Internal links: `[text]({{< relref "YYYY-MM-DD-slug.md" >}})`.
- Posts with a version in the other language link it in the first line ("This text also has a version in [english language](...)").
- Images live in the page bundle as `<slug>-01.jpg`, `<slug>-02.png`, ...: `![YYYY/MM/<slug>-01.jpg](<slug>-01.jpg)`.
  Directly below, an italic caption paragraph says what to see in the image, usually with numbers.
- Program listings go into a code fence named for their language.
  Use a language name or alias from Hugo's Chroma highlighter list: <https://gohugo.io/content-management/syntax-highlighting/#languages>.
  Program languages: `python`, `c`, `php`, `perl`, `ruby`, `rust`, `go`, `js`, `ts`; look up anything else in that list.
  Shell and SQL: `console` (interactive session with prompts and output, calculations), `bash` (scripts), `sql`, `mysql`; `text` for output or data with no language.
  Unknown or misspelled names render without highlighting; fix them while editing.
- Line numbers, when used, are inline (`linenos=inline`).

## German (`lang_de`)
- Register: plain-spoken technical German, opinionated, with claims stated as facts ("Die kann es nicht geben.") followed by bulleted reasons.
- Colloquial spikes, a few per post: "fett Guthaben", "nicht kaspern, sondern klotzen", "dann brennt alles nieder", "Schnarchlader". Sharp verdicts on vendors and ideas are fine when the facts carry them.
- `man` for general statements; `Du` (capitalized) when addressing the reader or a person replying.
- Connectives that carry the argument: "Das heißt, ...", "Die Folge ist:", "Will sagen, ...", "Für die Akten:". Use each at most once or twice per post.
- English technical terms stay English (`Blast-Radius`, `Understaffing`, `Home Assistant`, `Capex`); mixed compounds take hyphens (`Key-Distribution-Problem`, `Brauchwasser-Wärmepumpe`).
  Quotes from English sources stay in English.
- Orthography: new German spelling (Rechtschreibreform), with umlauts and `ß`.
  The author learned the old spelling, so his texts contain it; correct it in every isotopp text you edit:
  `daß` → `dass`, `muß` → `muss`, `sodaß` → `sodass`, `Überschuß` → `Überschuss`, `Meßtag` → `Messtag`;
  after a long vowel or diphthong it stays or becomes `ß`: `heisst` → `heißt`, `weiss` → `weiß`, `aussen` → `außen`.
  Quotes from other people stay verbatim.
- Dashes: spaced en dash ` – `. Common abbreviations: `z.B.`, `ca.`, `bzw.`, `ggf.`.

## English (`lang_en`)
- Voice: first person, explanatory and assertive, conversational ("I am playing a bit with `__slots__`, and I am trying to understand if I am holding them wrongly.").
- Humor is deadpan: an extended metaphor carried through the post (the Great Old Ones of the support channel), or a flat sentence after the facts ("A bunch of MBAs has been promoted on this.").
- Setup by questions: list what the post will answer as bullets ("what counts as a connection error?"), then answer each under its own heading.
- Name people and cite their posts with link and blockquote, then add the own take.
- Precise terminology and concrete examples carry every claim.
