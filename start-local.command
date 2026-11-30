#!/bin/zsh
set -eu
cd "${0:A:h}"

if command -v node >/dev/null 2>&1; then
  aa_node="$(command -v node)"
elif [[ -x "/Applications/ChatGPT.app/Contents/Resources/node" ]]; then
  aa_node="/Applications/ChatGPT.app/Contents/Resources/node"
else
  print "Install Node.js 22.12 or newer, then follow README.md."
  read "?Press Enter to close."
  exit 1
fi

if [[ ! -f node_modules/vite/bin/vite.js ]]; then
  print "Dependencies are missing. Run pnpm install once; see README.md."
  read "?Press Enter to close."
  exit 1
fi

print "Invitation: http://127.0.0.1:5173/"
print "Local couple preview: http://127.0.0.1:5173/private"
print "Leave this window open while testing. Press Ctrl+C to stop."
"$aa_node" node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173
