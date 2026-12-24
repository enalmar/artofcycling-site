# artofcycling.enalmar.uk

The website for Art of Cycling, the cycling game on iPhone and iPad. Static HTML, CSS and JavaScript served by GitHub Pages.

The page gives its two halves equal room: Chill Cruise (`#cruise`, with your thumbs) and Power Ride (`#power`, on a smart
trainer). Everything is visible to everyone; `site.js` only does the menu, the FTP zones and the picture viewer. `site.css` is
the main page, `page.css` the text pages. When a stylesheet or script changes, raise its `?v=`.

The pictures in `assets/v2` come from the game itself. They are cut by `Marketing/website/pictures.py` in the game's repo:
`python3 pictures.py <this folder>`. The two films of the opening (`film-cruise`, `film-power`, 1080 for large screens, 720 for
phones) and the pictures under them come from `films.py` beside it. With Reduce Motion or data saving only the pictures show.
The other pictures and films in `assets` show versions before 1.0.5 and are not used,
except the logo, the App Store badge, the icons and `assets/map/ring.jpg`.

The Power Ride photo slot (`data-photo-slot="zwift-ride-ipad"` in index.html) waits for the owner's own photo of the
game on their iPad on their Zwift Ride: never a manufacturer's product photo or a made-up mock-up.
