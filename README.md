# artofcycling.enalmar.uk

The website for Art of Cycling, the cycling game on iPhone and iPad. Static HTML, CSS and JavaScript served by GitHub Pages.

`index.html` is the one main page. `site.js` does the menu, the two opening films and the picture viewer. `site.css` is the
main page, `page.css` the text pages (`support.html`, `privacy.html`). When a stylesheet or script changes, raise its `?v=`
on every page. `indoor-cycling-game.html` only sends old links on to the front page.

The pictures in `assets/v2` come from the game itself. Most are cut by `Marketing/website/pictures.py` in the game's repo;
`thumbs`, `finlay`, `dash`, `race` and `shop` are the raw frames of the App Store pictures for 1.0.6, at 1000 and 2000 pixels wide.
The opening's films and the pictures under them come from `films.py` beside it, which still calls them `cruise` and `power`:
here they are `wander` and `road`. With Reduce Motion or data saving only the pictures show.

Not used by any page: in `assets/v2` the files `cruise-*`, `flag-*`, `friends-*`, `power-*`, `power-desert-*` and `climb-*` (they show
1.0.5), and everything else in `assets` except the logo, the App Store badge, the icon and `assets/map/ring.jpg`.
