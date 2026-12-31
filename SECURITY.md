# Security policy

## Report a problem privately

Use [GitHub private vulnerability reporting](https://github.com/kaf10n/Asciium/security/advisories/new) for this repository. If that option is unavailable, open a public issue asking the maintainer to enable private reporting. Leave the details out of the issue.

Include the extension version, browser version, the feature involved, the expected behaviour and what happened. Use made-up values in examples. Never include real cookies, passwords, session links, private files or personal settings exports.

The current preview on main receives fixes. Unpacked copies need to be updated manually.

## Security boundaries

- Asciium replaces the new tab page. Its only permission is **search** for explicit searches through the browser’s default provider. It requests no host access, content scripts or background worker. See [PRIVACY.md](PRIVACY.md).
- Scripts and styles come from the installed package. The extension page blocks network connections through the Fetch API and similar interfaces. User-initiated search and web navigation still leave the page.
- Submitting an HTTP or HTTPS URL containing a username or password is blocked. A rejected HTTP(S) link embedded in a query is blocked, including links inside Markdown or quotes. Ordinary search text goes to your browser’s default provider. Asciium cannot recognise every secret in free text or in a URL.
- Settings backups are limited to 64 KB. Only known fields, options and theme IDs are accepted. Backups can include your greeting, shortcut addresses and preferences. Share them carefully.
- A personal scene is stored locally in the browser, including any original audio. The 20 MB upload limit, pre-decode checks of declared image and video track dimensions, and browser-reported dimension checks reduce resource use. Container metadata cannot guarantee the size of every encoded frame. These checks do not replace browser decoder security updates. Use trusted media.
- Bundled themes contain executable JavaScript. They share the page's access to searches and local settings. Review changes to vendor code as carefully as application changes. The current app has no remote theme loader. Any future downloadable theme format should contain only validated data and media.
- Keep your browser up to date and install from the [official repository](https://github.com/kaf10n/Asciium). A modified package can change both the code and these protections.

## Maintainers

Run the tests in [tests](tests) before publication. Review changes to the manifest, search handling, import validation, workflows and bundled third-party files. Keep upstream notices with their sources. Use two-factor authentication for GitHub and any extension store account.
