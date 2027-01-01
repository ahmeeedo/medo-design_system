#!/usr/bin/env bash
# Installs one browser of Playwright with the system libraries it needs, for CI:
#   bash scripts/install-browser.sh chromium | webkit | firefox
# It takes about half a minute. Now and then a download or the package server hangs and never ends: the job then stood
# still for 20 minutes and was cancelled, a red check without a test. So every try has four minutes, and there are three.
set -u
browser=${1:?Name a browser: chromium, webkit or firefox}
for try in 1 2 3; do
  if timeout --kill-after=10s "${INSTALL_TIMEOUT:-4m}" npx playwright install --with-deps "$browser"; then exit 0; fi
  echo "::warning title=Browser not installed::Try $try for $browser did not finish."
  # A stopped try can leave the package manager running and locked.
  sudo pkill -9 -x 'apt-get|apt|dpkg' || true
  sudo dpkg --configure -a || true
done
echo "::error title=Browser not installed::$browser could not be installed in three tries."
exit 1
