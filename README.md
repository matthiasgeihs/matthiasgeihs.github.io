# Passkey test site (GitHub Pages)

Hosts the platform association files that authorize local MetaMask dev builds to
use passkeys with `rpId = matthiasgeihs.github.io` across **mobile**, **browser**,
and **extension** dev testing.

## Files

| Path | Purpose |
| --- | --- |
| `.well-known/apple-app-site-association` | iOS Associated Domains (`webcredentials`) |
| `.well-known/assetlinks.json` | Android Digital Asset Links (`get_login_creds`) |
| `.well-known/webauthn` | Related Origin Requests for extension/browser origins |
| `dev/chrome-extension-passkey-dev.json` | Stable unpacked Chrome extension ID + manifest `key` |

App ID authorized (iOS): `L75E87PJ6F.com.matthiasgeihs.metamask`

## Deploy

1. Create a GitHub repo named exactly **`matthiasgeihs.github.io`** (a user
   site — required so the well-known files are served from the domain root).
2. Copy the contents of this folder into that repo:
   ```
   .nojekyll
   .well-known/apple-app-site-association
   .well-known/assetlinks.json
   .well-known/webauthn
   dev/chrome-extension-passkey-dev.json
   scripts/add-webauthn-origin.mjs
   ```
   The `.nojekyll` file is required — GitHub Pages/Jekyll ignores dot-folders
   like `.well-known` without it.
3. Commit and push. Enable Pages (Settings → Pages → Deploy from branch → `main` / root).
4. Verify all three well-known endpoints serve over HTTPS with `200`:
   ```bash
   curl -i https://matthiasgeihs.github.io/.well-known/apple-app-site-association
   curl -i https://matthiasgeihs.github.io/.well-known/assetlinks.json
   curl -i https://matthiasgeihs.github.io/.well-known/webauthn
   ```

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

## Related Origin Requests (extension ↔ domain)

Chrome blocks WebAuthn in extensions when the calling origin
(`chrome-extension://…`) does not match the `rpId` (`matthiasgeihs.github.io`).
Related Origin Requests (ROR) fix that by allowlisting trusted origins in
`/.well-known/webauthn`.

Current allowlist:

```json
{
  "origins": [
    "https://matthiasgeihs.github.io",
    "chrome-extension://kjdilmpdmndjoaooipodmbiphjopmija"
  ]
}
```

### Stable unpacked MetaMask extension ID

Unpacked Chrome extensions normally get a random ID per install path. For dev
passkey testing we pin a stable ID by adding a manifest `key`.

In `metamask-extension`, create `.manifest-overrides.json` (dev builds only):

```json
{
  "key": "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAnSrbPhWTrtqlkaHYBMys+pLUI7Evv5ZuVCgIfZyy7HeQ++Y6oH+u12k28YsIuVGhhU9aIIJ7dLlC8glGmiBvJ+07vPx1P5Ci+12KMVJ8KqjUB/ogpwK0se4o7R7GXPyXs10woK4RKft6A8nr+1xxIdcHjqlADFcEhxFkBDJSBLnqT904J2ycxjDAJrPQh2N0q4CsWfKkzHoa8sTuNM8pSANCTPVkJJ/3g4Pk5kUVY17Hlb9EwQxpY8qcYo0cuuk2ZceUXNkLBDZaydO2BcIQEcPivzlkDmP3Z53sFfsxnkU/EnBOFZOyrvwSFzXADiUv3B/y/stl4T3PxUfhshxfdQIDAQAB"
}
```

Then rebuild/reload the extension. The unpacked ID should be
`kjdilmpdmndjoaooipodmbiphjopmija`, matching the ROR entry above.

Reference copy: `dev/chrome-extension-passkey-dev.json`.

### If your extension ID differs

If you already loaded the extension without the manifest `key`, Chrome assigned
a different ID. Either:

1. Remove the extension, add `.manifest-overrides.json`, rebuild, and load
   again; or
2. Add your actual origin to the allowlist:
   ```bash
   node scripts/add-webauthn-origin.mjs chrome-extension://YOUR_EXTENSION_ID
   git add .well-known/webauthn && git commit && git push
   ```

The MetaMask extension dev buttons also print the extension origin in their
success/error alerts.

## On the device (iOS)

- Sign into iCloud with **iCloud Keychain ON** and a passcode + Face/Touch ID.
- Enable **Settings → Developer → Associated Domains Development** (needed because
  the entitlement uses `webcredentials:matthiasgeihs.github.io?mode=developer`,
  which fetches this AASA directly instead of via Apple's CDN cache).
- Build/run from Xcode with your personal signing team (`L75E87PJ6F`).

## Cross-surface passkey sync

Passkeys created on mobile or in the browser for `matthiasgeihs.github.io` can
be discovered on desktop **Verify Passkey** flows when:

- Both surfaces use the same `rpId` (`matthiasgeihs.github.io`)
- The credential is discoverable (`residentKey: required`)
- The passkey has synced via iCloud Keychain or Google Password Manager
- The extension origin is listed in `/.well-known/webauthn`
