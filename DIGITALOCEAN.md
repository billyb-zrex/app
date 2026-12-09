# DigitalOcean App Platform deployment

Deploy this repository as a **Static Site** component.

## Component settings

- Branch: `codex/digitalocean-core` (change to `develop` after merging)
- Source directory: `/workspace`
- Build command: `yarn workspace @fable/client build-prod`
- Output directory: `packages/client/build` (relative to the source directory)
- Catch-all document: `index.html`
- Custom domain: `demo.zrexsolutions.com`

## Build-time environment variables

The production build now reads Create React App variables from the App Platform
build environment. These values are public and are compiled into the browser
bundle.

```text
GENERATE_SOURCEMAP=false
DISABLE_ESLINT_PLUGIN=true
REACT_APP_ENVIRONMENT=prod
REACT_APP_API_ENDPOINT=https://api.demo.zrexsolutions.com
REACT_APP_LOG_ENDPOINT=https://api.demo.zrexsolutions.com
REACT_APP_JOB_ENDPOINT=https://api.demo.zrexsolutions.com
REACT_APP_CLIENT_ENDPOINT=https://demo.zrexsolutions.com
REACT_APP_AUTH0_DOMAIN=zrexsolutions-demo.us.auth0.com
REACT_APP_AUTH0_CLIENT_ID=c1Lr8sy6HTwFkdko0EpSkuW4l0MPpVyy
REACT_APP_AUTH0_AUD=https://api.demo.zrexsolutions.com
REACT_APP_DATA_CDN=<space-name>.<region>.digitaloceanspaces.com
REACT_APP_DATA_CDN_QUALIFIER=root
REACT_APP_CHARGEBEE_SITE=
REACT_APP_AMPLITUDE_KEY=
REACT_APP_POSTHOG_KEY=
REACT_APP_EXTENSION_ID=
```

`REACT_APP_JOB_ENDPOINT` intentionally points to the API during the core launch.
Features that require the jobs service remain unavailable until that service and
its AWS dependencies are deployed.

The Chrome capture extension must be built and distributed separately before
recording from the browser will work. Set `REACT_APP_EXTENSION_ID` to that
extension's ID when it is available.

The `build-prod` script builds `@fable/common` before the client. Optional product analytics stay disabled when their keys are empty. Public Spaces uploads send `x-amz-acl` only when requested by the signed upload URL; private upload URLs do not request it.

## Optional brand stylesheet for captured pages

A demo can restyle its captured app pages without re-recording them. Set `opts.screenCssUrl` in the
demo's tour data file to an https stylesheet URL and republish the demo. The player then adds that
stylesheet last in `<head>` of every captured page of that demo, in the editor and the published
player alike. Demos without `screenCssUrl` are unchanged, and that includes every new demo.

- Z Rex brand override: `https://demo.zrexsolutions.com/brand/zrex-stained-v1.css`. It is built from
  `packages/client/brand/zrex-stained-v1.scss` with `npx sass --no-source-map --style=expanded`.
- To turn it off for a demo, remove `screenCssUrl` (or set it to null) and republish.
- To change the look later, add a new versioned file (v2) and point demos at it. Don't edit v1 in
  place, so demos already on v1 don't change without a republish.
