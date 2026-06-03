"""Capture Play Store phone screenshots (1080x1920) from the live preview."""
from playwright.sync_api import sync_playwright
import os

URL = "https://86131be1-c6fe-4ad1-9365-f7b757fe015d.preview.emergentagent.com"
OUT = "/app/store_assets"
os.makedirs(OUT, exist_ok=True)

PHONE = {"width": 1080, "height": 1920}

with sync_playwright() as p:
    # Chromium is at /root/bin/chromium based on the system
    browser = p.chromium.launch(
        headless=True,
        executable_path="/root/bin/chromium",
        args=["--no-sandbox", "--disable-dev-shm-usage"],
    )

    # --- Screenshot 1: Welcome popup ---
    ctx = browser.new_context(viewport=PHONE, device_scale_factor=1)
    page = ctx.new_page()
    page.goto(f"{URL}/?popup=1", wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(2500)
    page.screenshot(path=f"{OUT}/screenshot-1-popup.png", full_page=False)
    print("SS1 popup captured")
    ctx.close()

    # --- Screenshot 2: Menu (popup dismissed) ---
    ctx = browser.new_context(viewport=PHONE, device_scale_factor=1)
    page = ctx.new_page()
    page.goto(URL, wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(2500)
    # Dismiss popup if visible
    try:
        page.locator('[data-testid="popup-dismiss-btn"]').click(timeout=3000)
        page.wait_for_timeout(800)
    except Exception:
        pass
    page.screenshot(path=f"{OUT}/screenshot-2-menu.png", full_page=False)
    print("SS2 menu captured")
    ctx.close()

    # --- Screenshot 3: Game Over ---
    ctx = browser.new_context(viewport=PHONE, device_scale_factor=1)
    page = ctx.new_page()
    page.goto(URL, wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(2500)
    try:
        page.locator('[data-testid="popup-dismiss-btn"]').click(timeout=3000)
        page.wait_for_timeout(600)
    except Exception:
        pass
    # Tap to start
    page.locator('[data-testid="game-area"]').click()
    # Wait long enough for player to crash into floor (gravity ~0.55, will hit floor in ~3-4s)
    page.wait_for_timeout(5500)
    page.screenshot(path=f"{OUT}/screenshot-3-gameover.png", full_page=False)
    print("SS3 gameover captured")
    ctx.close()

    browser.close()

print("---")
for f in sorted(os.listdir(OUT)):
    print(f"  {f}: {os.path.getsize(f'{OUT}/{f}')//1024} KB")
