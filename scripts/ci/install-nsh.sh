#!/usr/bin/env bash
# 装本仓库固定的 NSH：官方正式版 v0.10.1 的 macOS arm64 包，外加 web 运行时组件，都从官方 release 下载。
# 版本跟上游应用仓库 CI 的 NSH_VERSION 一致；上游升级 NSH 时这里一起改。
# 两个包都按 sha256 校验；装好后把 bin 写进 GITHUB_PATH。
set -euo pipefail
NSH_TAG="${NSH_TAG:-v0.10.1}"
NSH_SHA256="${NSH_SHA256:-cc5d47a2b914517ccf87d1077562daf8c4f1849ae2bd5a885290642f1aa50678}"
NSH_WEB_URL="${NSH_WEB_URL:-https://github.com/longbridge/nsh/releases/download/$NSH_TAG/nsh-web.tar.gz}"
NSH_WEB_SHA256="${NSH_WEB_SHA256:-e116f1238110b28cc9418fbd09a467998222819ac1ed259925b755b9c8b9c79f}"
dir="${RUNNER_TOOL_CACHE:-$HOME/.cache}/nsh-$NSH_TAG"
if [ ! -x "$dir/bin/nsh" ]; then
  mkdir -p "$dir"
  curl -fsSL "https://github.com/longbridge/nsh/releases/download/$NSH_TAG/nsh-macos-arm64.tar.gz" -o /tmp/nsh.tar.gz
  echo "$NSH_SHA256  /tmp/nsh.tar.gz" | shasum -a 256 -c -
  tar xzf /tmp/nsh.tar.gz -C "$dir" --strip-components 1
fi
if [ "${WITH_WEB:-0}" = "1" ] && [ ! -f "$dir/components/web.json" ]; then
  curl -fsSL "$NSH_WEB_URL" -o /tmp/nsh-web.tar.gz
  echo "$NSH_WEB_SHA256  /tmp/nsh-web.tar.gz" | shasum -a 256 -c -
  tar xzf /tmp/nsh-web.tar.gz -C "$dir" --strip-components 1
fi
"$dir/bin/nsh" --version
[ -n "${GITHUB_PATH:-}" ] && echo "$dir/bin" >> "$GITHUB_PATH" || true
