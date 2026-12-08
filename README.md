# Greaux

Website for Greaux — Dylan and Charlotte, two social-first, AI-forward creatives.

Live website: https://greaux.vercel.app

Editing repository: https://github.com/cbarbrick/greaux-site

Dylan: accept your collaborator invitation at https://github.com/cbarbrick/greaux-site/invitations, then sign in as `dylangarcai` to edit.

## Edit and publish

Authorized GitHub collaborators can edit the website in this repository. This repository is connected to the existing Greaux Vercel project. Committing to `main` publishes the change automatically. Other branches create previews.

- Home: `dist/index.html`
- Other pages: `dist/<page>/index.html`
- Shared appearance: CSS files in `dist`
- Images and video: `dist/assets`

Open a file on GitHub, click its pencil icon, make the edit, and commit it. The website changes after Vercel finishes the deployment.

## Local preview

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Visit http://localhost:4173. No dependency installation is required.

## Access

This public repository allows anyone to read the website source. Only the owner and invited collaborators can change the source or publish from `main`. Collaborators do not need access to the owner’s other repositories or Vercel projects.

## Publishing configuration

This repository is connected to the existing `greaux` Vercel project. Framework: Other; output directory: `dist`; no build or install command.

Keep private notes, credentials, and environment files out of this repository.
