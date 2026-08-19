# OUR WORLD ANIME

OUR WORLD ANIME is a test project for a future static anime streaming-style website. It uses only semantic HTML, CSS, and vanilla JavaScript so it can be hosted directly from a GitHub Pages project repository without a backend or build step.

**Current Phase: Phase 2 / Complete Visual Interface**

Phase 2 builds the first complete True Black + Fire Purple interface, responsive navigation, data-driven anime cards, fullscreen menu, search overlay, local media integration, and a dynamic anime details page.

## Project structure

```text
our-world-anime/
├── index.html
├── pages/                 # Static secondary HTML pages
├── css/                   # Shared design, component, page, and responsive styles
├── js/                    # Vanilla JavaScript modules grouped by responsibility
├── data/                  # Anime, genre, and site-setting JSON files
└── assets/
    ├── logo/              # Logo files
    ├── images/
    │   ├── backgrounds/   # Static background artwork
    │   ├── posters/       # Anime poster images
    │   ├── banners/       # Anime and page banners
    │   └── thumbnails/    # Episode and preview thumbnails
    ├── videos/
    │   ├── intro/         # Fullscreen website intro video
    │   ├── background/    # Main cinematic background video
    │   ├── transitions/   # Anime-card transition videos
    │   └── episodes/      # Test episode videos
    ├── audio/             # Future audio assets
    └── icons/             # Future icon assets
```

The `.gitkeep` files preserve empty asset directories in Git. Keep all folder names unchanged so future relative paths remain stable.

The detail route at `pages/anime.html?anime=<slug>` is rendered by `js/anime-page.js`. It loads the shared catalog, resolves the selected slug or ID, renders verified identity fields, episodes, and related anime, and supplies graceful missing-data states.

The KING profile destination is configured once in `js/profile-config.js` through the exported `ownerProfileUrl` value. Leave it empty until the real Telegram profile URL is known.

## Adding assets later

- Add anime posters to `assets/images/posters/`.
- Add the main background video to `assets/videos/background/`.
- Add the website intro video to `assets/videos/intro/`.
- Add anime-card transition videos to `assets/videos/transitions/`.
- Add test episode videos to `assets/videos/episodes/`.

After adding a file, reference it with a repository-relative path. Pages inside `pages/` must go up one level first, for example `../assets/images/posters/example.webp`.

## Local preview

Because the project uses JavaScript modules and will later load JSON with `fetch`, preview it through a small local static server rather than opening the HTML files directly. From the project directory, one option is:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000/` in a browser. No installation or build process is required.

## GitHub Pages

The project is prepared for deployment from a GitHub Pages project subdirectory. It uses relative URLs and static files only. GitHub Pages deployment will be configured in a later phase.
