# App Store page

The iPhone app's App Store screenshots, its app preview video and the listing text.

```sh
cd appstore && npm install
node render.mjs          # both, into build/appstore
node render.mjs shots    # build/appstore/screenshots/*.png, 1320 × 2868 (iPhone 6.9"),
                         # and build/appstore/screenshots-duo/*.png, 2007 × 2853 (iPhone Duo)
node render.mjs creative # build/appstore/creative/header.png (3840 × 1646) and search.png (3840 × 2560)
node render.mjs video    # build/appstore/preview.mp4 (886 × 1920, 25 s, 30 fps) and poster.png
```

Render on a Mac: the pages use the system's SF Pro and SF Mono, and `encode.swift` encodes the video with AVFoundation (H.264 High 4.0, about 11 Mbit/s, a silent stereo AAC track, which App Store Connect asks for). The video takes about ten minutes; Playwright's Chromium draws each frame.

- `ui.css`, `ui.js`: the iPhone and the app's screens in dark mode, in iOS points, plus the Lock Screen card, the Mac, the Linux machine and a macOS password dialog. They follow `iOS/ContentView.swift` and `iOSWidgets/Widgets.swift`; update them when those screens change, so the pictures stay true to the app.
- `screenshots.html`: the six boards, then the same six for iPhone Duo: open and held upright, on its inner display (669 × 951 points; the fold runs across the middle, since the Duo opens like a book), with Touch ID instead of Face ID. Open it in a browser to see them side by side. With iPhone Duo screenshots the product page shows a badge that the app is made for iPhone Duo; from April 2027 App Store Connect requires them for apps built with the iOS 27.1 SDK or later.
- `creative.html`: the creative assets the App Store shows from iOS 27 on: the product page header (21:9, no text, since the App Store puts the app's name with it) and the search results asset (3:2, with a headline). They live in the app's Asset Library and are placed on a version's localization; like screenshots, they can only be added while a version is being prepared, or sent in from Asset Library as a submission of their own.
- `preview.html`: the video, drawn from its time alone (`renderAt(t)`); open `preview.html?t=12` to see one moment.

Uploading: App Store Connect › the app › the version being prepared › iPhone 6.9" display, and iPhone Duo for `screenshots-duo`. Screenshots, the preview, the name, subtitle, keywords, description and categories can only change with a new version; the promotional text can change any time. Set the preview's poster frame to about 6 s (the approved sudo request).

App Review guideline 2.3.4 asks previews to use screen captures of the app. This one is drawn after the app's screens rather than recorded, with the Mac and the Linux machine beside the iPhone to show what the app does to them. If App Review objects, record the same flows in the simulator instead.

## Listing

**Name** (30): `GlanceKey: Unlock Mac & Linux`

The name weighs most in App Store search; on the Home Screen the app stays GlanceKey.

**Subtitle** (30): `Face ID for sudo & passwords`

**Keywords** (100): `macbook,imac,remote,login,lock,screen,auto,terminal,admin,biometric,computer,laptop,ubuntu,omarchy`

Words in the name and subtitle count already, so they aren't repeated here. No competitors' or other trademarked names.

**Promotional text** (170, no review needed):

> Unlock your Mac and Linux computers with Face ID or Touch ID, approve sudo from your Lock Screen and let your iPhone fill in Mac password prompts. Free for two computers.

**Description**:

```
GlanceKey unlocks your Mac and your Linux computer with Face ID or Touch ID on your iPhone. It also approves sudo and fills in password prompts, so you stop typing your password all day.

No Touch ID on your Mac mini, Mac Studio or iMac? Your iPhone does the job, with Face ID, or with Touch ID on iPhone Duo and iPhone SE. It works from anywhere, over Wi-Fi or 5G: your iPhone and your computer don't need to be on the same network, and there's no Bluetooth pairing.

UNLOCK
• Tap Unlock in the app or on the Lock Screen, or use Siri, Shortcuts or the Action button.
• Several computers locked? Unlock all of them with one Face ID or Touch ID.

APPROVE SUDO
• When a terminal asks for your password, your iPhone shows the exact command. Tap Approve and confirm with Face ID or Touch ID.
• AI agents or scripts running on several machines? Approve their sudo from wherever you are.
• On Linux, admin dialogs too.

FILL IN MAC PASSWORD PROMPTS
• When System Settings, an installer or another app asks for your Mac password, approve it on your iPhone and GlanceKey types it in.

ON YOUR LOCK SCREEN
• A Live Activity shows which computers are locked and what's waiting for you, with buttons to unlock, lock or approve.

HOW IT STAYS SAFE
• Every unlock and approval is signed with a key in your iPhone's Secure Enclave that only Face ID or Touch ID unlocks. Your passcode can't use it.
• Each request works once and expires after a minute.
• Your computer checks every signature itself. For sudo, a part of GlanceKey that only the system can change does the checking.
• Your password stays on your computer.
• Open source. Run your own relay if you like. No account, no ads, no tracking.

GET STARTED
Install GlanceKey on your Mac (macOS 14 or later) or Linux computer (Omarchy, hyprlock, GNOME or KDE) from glancekey.com; it's free. Then scan the QR code it shows.

GlanceKey is free for 2 computers and 15 unlocks and approvals a day. GlanceKey Unlimited, a monthly or yearly subscription, removes both limits. It renews automatically until you cancel it in your Apple Account settings.
Terms of Use: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Privacy Policy: https://www.glancekey.com/privacy
```

**Categories**: Utilities, and Developer Tools as the second (instead of Productivity): sudo users look there, and it's a smaller chart to show up in.

**What's New** in 1.0.2:

```
Made for iPhone Duo: approve with its Touch ID, folded or open.

The Face ID and Touch ID prompt no longer shows Enter Password, which couldn't approve anything in GlanceKey.
```
