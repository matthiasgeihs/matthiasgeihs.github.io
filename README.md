# Passkey test site (GitHub Pages)

Hosts the Apple App Site Association (AASA) file that authorizes this local
MetaMask dev build to use passkeys with `rpId = matthiasgeihs.github.io` on a
**real iOS device** (the simulator does not need this).

App ID authorized: `L75E87PJ6F.io.metamask.MetaMask`

## Deploy

1. Create a GitHub repo named exactly **`matthiasgeihs.github.io`** (a user
   site — required so the AASA is served from the domain root).
2. Copy the contents of this folder into that repo:
   ```
   .nojekyll
   .well-known/apple-app-site-association
   .well-known/assetlinks.json
   ```
   The `.nojekyll` file is required — GitHub Pages/Jekyll ignores dot-folders
   like `.well-known` without it.
3. Commit and push. Enable Pages (Settings → Pages → Deploy from branch → `main` / root).
4. Verify it serves over HTTPS with no redirect and valid JSON:
   ```bash
   curl -i https://matthiasgeihs.github.io/.well-known/apple-app-site-association
   ```
   Expect `HTTP/2 200` and the JSON body below.

## AASA contents

```json
{
  "webcredentials": {
    "apps": ["L75E87PJ6F.com.matthiasgeihs.metamask"]
  }
}
```

## Android Digital Asset Links

`assetlinks.json` authorizes the local MetaMask debug build (`io.metamask`,
debug keystore SHA-256) to create passkeys with `rpId = matthiasgeihs.github.io`.

Android passkeys require **both** `get_login_creds` and `handle_all_urls` in
`assetlinks.json` (see [Google codelab](https://codelabs.developers.google.com/seamless-credential-sharing)).
The debug MetaMask app also declares this association via `asset_statements` in
`android/app/src/debug/`.

Verify after deploy:

```bash
curl -i https://matthiasgeihs.github.io/.well-known/assetlinks.json
```

## On the device

- Sign into iCloud with **iCloud Keychain ON** and a passcode + Face/Touch ID.
- Enable **Settings → Developer → Associated Domains Development** (needed because
  the entitlement uses `webcredentials:matthiasgeihs.github.io?mode=developer`,
  which fetches this AASA directly instead of via Apple's CDN cache).
- Build/run from Xcode with your personal signing team (`L75E87PJ6F`).
