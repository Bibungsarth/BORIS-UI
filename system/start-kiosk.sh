#!/bin/bash
# wait for the DRM device to appear
for i in $(seq 1 20); do
  ls /dev/dri/card* >/dev/null 2>&1 && break
  sleep 1
done

CARD=""
for c in /sys/class/drm/card*-SPI-*; do
  [ -e "$c" ] && CARD=$(basename "$c" | sed 's/-.*//')
done
[ -z "$CARD" ] && CARD=card1

export WLR_DRM_DEVICES=/dev/dri/$CARD
export WLR_RENDERER=pixman
export WLR_NO_HARDWARE_CURSORS=1

echo "Using $CARD" > ~/kiosk.log
export XCURSOR_THEME=blank
export XCURSOR_PATH=$HOME/.icons
exec cage -s -- chromium --kiosk --noerrdialogs --disable-infobars --no-first-run \
  --touch-events=enabled --password-store=basic --force-device-scale-factor=0.96 --disable-gpu --renderer-process-limit=1 --disable-extensions --disable-background-networking --disable-sync --no-pings --js-flags=--max-old-space-size=128 --enable-low-end-device-mode --disable-smooth-scrolling \
  http://localhost:8000 \
