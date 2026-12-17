# Adding an article or a video

Articles and videos are listed from two files. The pages show only the objects inside `items`. Anything under `_examples` stays off the site, as a sample you can copy.

Edit the file, save it, and publish the site the same way you publish any other change.

## Add an article

1. Open `data/articles.json`.
2. Copy one object from `_examples`.
3. Paste it inside the square brackets of `items`. Leave `_examples` as it is.
4. Replace the sample title, date, summary, and link.
   - `date` is the calendar date, written `2026-03-01`.
   - `link` is a full web address, or a page on this site such as `/notes/my-piece.html`.
5. A picture is optional. To show one, set `image` to a path such as `/assets/img/my-picture.jpg` and put the picture file in `assets/img/`. Delete the `image` line when there is no picture.
6. Put a comma between objects. Do not put a comma after the last object.

The newest date is listed first.

## Add a video

1. Open `data/videos.json`.
2. Copy one object from `_examples` into `items`, as with articles.
3. Replace the sample title, date, description, and `url`.
4. `url` is the address in the browser bar on the video’s own page. Use the same shape as the samples. A normal watch-page address plays in the page. Any other address is shown as a link.

The newest date is listed first.

If a page says the list could not be loaded, the file has a formatting slip, usually a missing comma or a missing quote. Fix that and publish again.
