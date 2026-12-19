#!/usr/bin/env python3
"""把公共页头和页脚模板同步进 5 个静态页面。

用法：
  python tools/build.py           # 重新生成 5 个页面里的页头 / 页脚
  python tools/build.py --check   # 只检查是否同步，不同步时退出码为 1

页头模板：partials/header.html（导航当前页由脚本根据页面名自动加 aria-current="page"）
页脚模板：partials/footer.html（含页脚与全站 main.js 引用）

生成的 HTML 仍然是可直接双击打开的纯静态页面，运行时不需要运行本脚本。
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PARTIALS = ROOT / "partials"
PAGES = {
    "index.html": "INDEX",
    "learning.html": "LEARNING",
    "skills.html": "SKILLS",
    "projects.html": "PROJECTS",
    "contact.html": "CONTACT",
}

HEADER_MARK = re.compile(r"(<!-- header:start -->).*?(<!-- header:end -->)", re.S)
FOOTER_MARK = re.compile(r"(<!-- footer:start -->).*?(<!-- footer:end -->)", re.S)


def read_text(path: Path) -> str:
    with open(path, "r", encoding="utf-8", newline="") as handle:
        return handle.read()


def write_text(path: Path, text: str) -> None:
    with open(path, "w", encoding="utf-8", newline="") as handle:
        handle.write(text)


def load_partial(name: str) -> str:
    return read_text(PARTIALS / name).replace("\r\n", "\n").strip("\n")


def render_header(header_template: str, page: str, newline: str) -> str:
    text = header_template.replace("\n", newline)
    for other_page, key in PAGES.items():
        active = ' aria-current="page"' if other_page == page else ""
        text = text.replace("{{ACTIVE_" + key + "}}", active)
    return text


def sync_page(page: str, header_template: str, footer_template: str) -> tuple[str, str]:
    path = ROOT / page
    old = read_text(path)
    newline = "\r\n" if "\r\n" in old else "\n"

    if not HEADER_MARK.search(old):
        raise SystemExit(f"{page}: 找不到 header:start / header:end 标记")
    if not FOOTER_MARK.search(old):
        raise SystemExit(f"{page}: 找不到 footer:start / footer:end 标记")

    header = render_header(header_template, page, newline)
    footer = footer_template.replace("\n", newline)

    new = HEADER_MARK.sub(
        lambda match: match.group(1) + newline + header + newline + match.group(2),
        old,
        count=1,
    )
    new = FOOTER_MARK.sub(
        lambda match: match.group(1) + newline + footer + newline + match.group(2),
        new,
        count=1,
    )
    return old, new


def main() -> int:
    parser = argparse.ArgumentParser(description="同步公共页头/页脚到 5 个 HTML 页面")
    parser.add_argument("--check", action="store_true", help="只检查，不写文件")
    args = parser.parse_args()

    header_template = load_partial("header.html")
    footer_template = load_partial("footer.html")

    changed: list[str] = []
    for page in PAGES:
        old, new = sync_page(page, header_template, footer_template)
        if old == new:
            print(f"[up-to-date] {page}")
        elif args.check:
            changed.append(page)
            print(f"[out-of-date] {page}")
        else:
            write_text(ROOT / page, new)
            changed.append(page)
            print(f"[updated] {page}")

    if args.check:
        if changed:
            print("页面与 partials 不同步，请运行：python tools/build.py")
            return 1
        print("5 个页面与 partials 已同步。")
        return 0

    if changed:
        print(f"完成：更新了 {len(changed)} 个页面。")
    else:
        print("没有页面需要更新。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
