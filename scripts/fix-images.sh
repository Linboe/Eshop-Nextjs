#!/bin/bash
# Checks every image in public/images (and public/images/home) and turns it into a normal JPEG, at most 1600 px wide.
cd "$(dirname "$0")/.." || exit 1
for f in public/images/*.* public/images/home/*.*; do
  [ -f "$f" ] || continue
  size_before=$(stat -f%z "$f")
  type=$(file -b "$f" | cut -d, -f1)
  width=$(sips -g pixelWidth "$f" 2>/dev/null | awk '/pixelWidth/{print $2}')
  tmp="${f%.*}.tmp.jpg"
  args=(-s format jpeg -s formatOptions 82)
  if [ -n "$width" ] && [ "$width" -gt 1600 ]; then args+=(-Z 1600); fi
  if sips "${args[@]}" "$f" --out "$tmp" >/dev/null 2>&1 && [ -s "$tmp" ]; then
    final="${f%.*}.jpg"
    mv "$tmp" "$final"
    if [ "$final" != "$f" ]; then rm "$f"; fi
    echo "OK    $(basename "$final")  ($type, ${width:-?} px, $((size_before / 1024)) KB -> $(($(stat -f%z "$final") / 1024)) KB)"
  else
    rm -f "$tmp"
    echo "FAIL  $(basename "$f")  ($type): could not convert it, replace this image"
  fi
done
