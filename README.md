# styles

This repository holds my own styling scripts that establish a translucent,
glassy continuity across different websites.

## Get everything at once

[**Install the styles hub**](https://raw.githubusercontent.com/Acrellux/styles/main/scripts/styles.user.js),
a hub that lists every script here so you can install or update several
in one pass.

1. Install it, then open the Tampermonkey menu on any page and choose **Open styles**.
2. Tick the scripts you want. Press `/` to search.
3. Click **Install**. Confirm in the tab that opens, come back, and click **Next**.

Tampermonkey asks you to confirm each script. The hub can't see what you have
installed: **Sent** means it opened the installer for the file as it is now.

If an install link shows plain code instead of the installer, use **Copy URLs**
and paste them one at a time into Tampermonkey's **Utilities → Import from URL**.

## Isolated Scripts

| Site | Features | Install |
|---|---|---|
| SoundCloud | Glass panels, now-playing artwork glow that reacts to audio | [Install](https://raw.githubusercontent.com/Acrellux/styles/main/scripts/soundcloud.user.js) |
| YouTube | Glass menus and player controls, softened ambient mode | [Install](https://raw.githubusercontent.com/Acrellux/styles/main/scripts/youtube.user.js) |
| YouTube Studio | Glass cards, menus, dialogs and headers | [Install](https://raw.githubusercontent.com/Acrellux/styles/main/scripts/youtube-studio.user.js) |
| Google | Glass search bar, menus, and cards; hides the footer, location, AI promo, and feedback popup | [Install](https://raw.githubusercontent.com/Acrellux/styles/main/scripts/google.user.js) |
| GitHub | Glass cards, menus and sticky headers on repos, files, issues and profiles | [Install](https://raw.githubusercontent.com/Acrellux/styles/main/scripts/github.user.js) |
| Instagram | Glass cards, dialogs and bars on a see-through page | [Install](https://raw.githubusercontent.com/Acrellux/styles/main/scripts/instagram.user.js) |

This was built for [Zen Browser](https://zen-browser.app). Most styling infers on dark theme.

## Install

1. Add the [Tampermonkey](https://www.tampermonkey.net) extension to your browser.
2. Click **Install** next to a script above.
3. Confirm in the Tampermonkey tab that opens.
4. Reload the site.

For see-through backgrounds, window transparency must also be enabled in Zen.

## Updates

With the hub installed, updates follow this repository. While you browse, it
checks the latest commit at most every five minutes and shows a notice when a
script you installed through it has changed, including the hub itself. It
compares file contents, so a change is caught even if `@version` wasn't bumped.
Click **Update**, then confirm in the Tampermonkey tab.

Without the hub, Tampermonkey updates scripts on its own schedule.

### Committing

Enable the version bump once per clone:

```sh
git config core.hooksPath .githooks
```

## Discord

Join the official [Discord](https://discord.gg/quCkBpXD39) to:

- Get notified about updates
- Request changes to specific elements
- Request styles for new websites

## Requesting an element change

1. Press `Alt+C` on the page.
2. Hover over the element. Use the up and down arrows to adjust the selection.
3. Press `X` to copy its details.
4. Paste them in the Discord and describe the change you want.

Press `Esc` to exit. The copied details can include text from the page, so
remove anything personal before posting.

## Privacy

The scripts don't collect or send any data about you. The **styles** hub runs on
every page, and contacts GitHub while you browse (at most every five minutes)
and when you open or refresh it, only to read this repository.
