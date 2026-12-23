# From Mastodon Thread to Post

The steps for turning one of the author's Mastodon threads into a post in `content/posts`.
`WRITING-STYLE.md` governs the copy itself.

## 1. Collect

```bash
python3 scripts/mastodon-thread.py https://infosec.exchange/@isotopp/<id> --out <scratchpad>/thread.md
```

The script needs no login and no cookies.
Done when the last post in the output is the author's last answer in the thread; if the thread ran over several days, check that the output spans them.

The script walks the author's timeline, because without a login `/context` stops at 60 replies and silently drops branches.
Other people's posts appear only as one-line excerpts above the author's answers.
Fetch the post that started the thread (the `RE:` link in post 1) through its own instance's API, so the article can state the trigger.

## 2. Source file

Keep the source file outside the repository, in the scratchpad.
It has two parts:

- **Arguments by theme**, each point stated once even if the thread repeats it, with `(#n)` pointing at the posts.
  Close it with the strongest objections from other people, paraphrased, and a list of facts to verify before publishing.
- **The author's posts verbatim**, the script's output.

Done when every post in the verbatim part feeds at least one theme or is consciously left out.

## 3. Draft

The thread supplies the points, not the structure.
The post is an argument: each section derives its claim from the previous one, from the author's own evidence, and from earlier posts.
A post that only lists the thread's points in order reads as a summary and gets rejected.

- Read the author's posts on the same topic from the current year and link them where they carry part of the argument.
  These posts already contain the reasoning the thread only alludes to.
- Name the dilemma, the options, and why each fails, before the verdict.
- Other people in the thread stay unnamed; their objections appear paraphrased, in the body or under `# Fragen und Antworten`.
- Stay close to the length of the author's essays on the topic (2026: about 1500–2500 words).

Done when every section answers a "why" that the section before it raised.

## 4. Check and land

1. Run the `orwell` skill on the draft.
2. Run `hugo` and confirm the page and its internal links render.
3. Commit the page bundle on the work branch and fast-forward `main` to it, so the author can read it in the running `hugo serve` and still amend the commit.
   Push to `origin` and `codeberg` only when the author says so.
