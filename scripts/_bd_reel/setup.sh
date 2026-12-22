#!/bin/bash
# one-time setup for the reel builder (cloud sandbox). Needs python3 + playwright + ffmpeg + Noto CJK.
set -e
npm init -y >/dev/null 2>&1; npm i @fontsource/noto-sans-thai
mkdir -p fonts && cd fonts && curl -sL -o amiri.zip https://github.com/aliftype/amiri/releases/download/1.000/Amiri-1.000.zip
mkdir -p x && unzip -q -o amiri.zip -d x && cp x/Amiri-1.000/AmiriQuran.ttf x/Amiri-1.000/Amiri-Regular.ttf x/Amiri-1.000/Amiri-Bold.ttf .
