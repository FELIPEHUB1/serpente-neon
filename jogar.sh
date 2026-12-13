#!/data/data/com.termux/files/usr/bin/bash
cd "$(dirname "$0")"
command -v termux-wake-lock >/dev/null && termux-wake-lock
node server.js
