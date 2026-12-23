#!/usr/bin/env python3
"""Collect one author's posts from a Mastodon thread as Markdown source for a blog post.

Usage: python3 scripts/mastodon-thread.py URL [--author ACCT] [--out FILE]

URL is the thread's first post, e.g. https://infosec.exchange/@isotopp/117834613347130488.
Without a login, /context returns at most 60 replies per thread, so walking the
thread misses branches. This script instead pages through the author's own
timeline from the root post's time onwards and keeps every post whose ancestor
chain starts at the root. The author's list is complete; other people's posts
appear only as the parent of an answer.

Output: a header with counts, then the author's posts in time order, each with
its link, a one-line excerpt of the post it answers, and the text as Markdown
with leading @-mentions removed.
"""

import argparse
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "mastodon-thread-export"})
    with urllib.request.urlopen(req) as resp:
        return json.load(resp)


def to_markdown(status):
    h = status["content"]
    h = re.sub(r'<a [^>]*class="[^"]*mention[^"]*"[^>]*>.*?</a>', "", h, flags=re.S)
    h = re.sub(r'<a [^>]*href="([^"]+)"[^>]*>.*?</a>', r"\1", h, flags=re.S)
    h = re.sub(r"<br\s*/?>", "\n", h)
    h = re.sub(r"<li>", "\n- ", h)
    h = re.sub(r"</(ul|ol)>", "\n\n", h)

    def quote(m):
        inner = re.sub(r"<[^>]+>", "\n", m.group(1)).strip().split("\n")
        return "\n\n" + "\n".join("> " + line if line.strip() else ">" for line in inner) + "\n\n"

    h = re.sub(r"<blockquote>(.*?)</blockquote>", quote, h, flags=re.S)
    h = re.sub(r"</p>", "\n\n", h)
    text = html.unescape(re.sub(r"<[^>]+>", "", h))
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"^(\s*@\S+\s*)+", "", text.strip())
    if status.get("spoiler_text"):
        text = f"[CW: {status['spoiler_text']}]\n\n{text}"
    for media in status.get("media_attachments", []):
        text += f"\n\n[{media['type']}: {media.get('description') or ''} {media['url']}]"
    return text.strip()


def excerpt(status, limit=220):
    text = to_markdown(status).replace("\n", " ")
    return text if len(text) < limit else text[: limit - 3].rsplit(" ", 1)[0] + " …"


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("url", help="URL of the thread's first post")
    ap.add_argument("--author", help="account whose posts to collect (default: the root post's author)")
    ap.add_argument("--out", help="write Markdown here instead of stdout")
    args = ap.parse_args()

    parts = urllib.parse.urlparse(args.url)
    api = f"{parts.scheme}://{parts.netloc}/api/v1/"
    root_id = parts.path.rstrip("/").rsplit("/", 1)[-1]
    root = get(api + f"statuses/{root_id}")
    author = args.author or root["account"]["acct"]
    account = get(api + "accounts/lookup?" + urllib.parse.urlencode({"acct": author}))

    timeline, max_id = [], None
    while True:
        query = {"limit": 40, "exclude_reblogs": "true"}
        if max_id:
            query["max_id"] = max_id
        page = get(api + f"accounts/{account['id']}/statuses?" + urllib.parse.urlencode(query))
        time.sleep(0.3)
        if not page:
            break
        timeline += page
        max_id = page[-1]["id"]
        if page[-1]["created_at"] < root["created_at"]:
            break
    candidates = [s for s in timeline if s["created_at"] >= root["created_at"] and s["in_reply_to_id"]]

    known = {root["id"]: root}
    mine = [root] if root["account"]["id"] == account["id"] else []
    for i, status in enumerate(candidates, 1):
        print(f"\rchecking {i}/{len(candidates)}", end="", file=sys.stderr)
        ancestors = get(api + f"statuses/{status['id']}/context")["ancestors"]
        time.sleep(0.3)
        if ancestors and ancestors[0]["id"] == root["id"]:
            mine.append(status)
            known.update({a["id"]: a for a in ancestors})
    print(file=sys.stderr)
    mine.sort(key=lambda s: s["created_at"])
    in_period = [s for s in timeline if s["created_at"] >= root["created_at"] and s["id"] != root["id"]]
    others = len(in_period) - sum(1 for s in mine if s["id"] != root["id"])

    out = [
        f"# Thread {args.url}",
        "",
        f"- {len(mine)} posts by {author} in this thread, from {root['created_at'][:16]} to {mine[-1]['created_at'][:16]} UTC."
        if mine else f"- No posts by {author} in this thread.",
        f"- {others} other posts by {author} in that period are not part of the thread.",
        "- Other people's posts appear only as the excerpt of the post being answered.",
        "",
    ]
    for n, status in enumerate(mine, 1):
        out.append(f"## {n}. {status['created_at'][:10]} {status['created_at'][11:16]} UTC — {status['url']}\n")
        parent = known.get(status["in_reply_to_id"])
        if parent:
            out.append(f"*Antwort an {parent['account']['acct']}:* {excerpt(parent)}\n")
        out.append(to_markdown(status) + "\n")
    text = "\n".join(out)
    if args.out:
        with open(args.out, "w") as f:
            f.write(text)
    else:
        sys.stdout.write(text)


if __name__ == "__main__":
    main()
