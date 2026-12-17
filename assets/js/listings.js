/* Articles and Videos lists. Only the "items" array in the JSON file is shown. */
(function () {
  var root = document.querySelector("[data-listing]");
  if (!root) return;

  var kind = root.getAttribute("data-listing");
  var src = root.getAttribute("data-src");

  fetch(src, { credentials: "same-origin" })
    .then(function (res) {
      if (!res.ok) throw new Error("status " + res.status);
      return res.json();
    })
    .then(function (data) {
      var items = publishedItems(data);
      if (!items.length) {
        if (entryCount(data) > 0) {
          showProblem(root, "Each entry needs a title. Add one in " + fileFor(kind) + ".");
        }
        return;
      }
      render(root, kind, items);
    })
    .catch(function (err) {
      var file = fileFor(kind);
      var message = err && err.message === "The list needs an items array."
        ? "This list could not be loaded. In " + file + ", keep the entries inside items."
        : "This list could not be loaded. Open " + file + " and check for a missing comma or quote.";
      showProblem(root, message);
    });

  function fileFor(type) {
    return type === "videos" ? "data/videos.json" : "data/articles.json";
  }

  function showProblem(container, message) {
    container.textContent = "";
    var p = document.createElement("p");
    p.className = "empty-state";
    p.textContent = message;
    container.appendChild(p);
  }

  function sourceList(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.items)) return data.items;
    throw new Error("The list needs an items array.");
  }

  function entryCount(data) {
    return sourceList(data).filter(function (item) {
      return item && typeof item === "object";
    }).length;
  }

  function publishedItems(data) {
    var list = sourceList(data);
    return list
      .map(function (item, index) {
        return { item: item, index: index };
      })
      .filter(function (entry) {
        return entry.item && typeof entry.item === "object" && text(entry.item.title);
      })
      .sort(function (a, b) {
        var delta = dateValue(b.item.date) - dateValue(a.item.date);
        return delta || a.index - b.index;
      })
      .map(function (entry) {
        return entry.item;
      });
  }

  function render(container, type, items) {
    container.textContent = "";
    var list = document.createElement("div");
    list.className = "entries";
    items.forEach(function (item) {
      list.appendChild(type === "videos" ? videoEntry(item) : articleEntry(item));
    });
    container.appendChild(list);
  }

  function articleEntry(item) {
    var article = document.createElement("article");
    article.className = "entry";
    var image = text(item.image);
    if (image) {
      article.classList.add("has-image");
      article.appendChild(media(image, text(item.title), text(item.link)));
    }
    var body = document.createElement("div");
    appendDate(body, item.date);
    var heading = document.createElement("h2");
    var link = text(item.link);
    if (link) heading.appendChild(anchor(link, text(item.title)));
    else heading.textContent = text(item.title);
    body.appendChild(heading);
    var summary = text(item.summary);
    if (summary) {
      var p = document.createElement("p");
      p.textContent = summary;
      body.appendChild(p);
    }
    article.appendChild(body);
    return article;
  }

  function videoEntry(item) {
    var article = document.createElement("article");
    article.className = "entry entry-video";
    var body = document.createElement("div");
    appendDate(body, item.date);
    var heading = document.createElement("h2");
    heading.textContent = text(item.title);
    body.appendChild(heading);
    var description = text(item.description);
    if (description) {
      var p = document.createElement("p");
      p.textContent = description;
      body.appendChild(p);
    }
    var url = text(item.url);
    var embed = url ? embedUrl(url) : "";
    if (embed) {
      var frame = document.createElement("div");
      frame.className = "video-frame";
      var iframe = document.createElement("iframe");
      iframe.src = embed;
      iframe.title = text(item.title);
      iframe.loading = "lazy";
      iframe.setAttribute("allowfullscreen", "");
      iframe.allow = "fullscreen; picture-in-picture";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      frame.appendChild(iframe);
      body.appendChild(frame);
    } else if (url) {
      var watch = document.createElement("p");
      watch.className = "entry-link";
      watch.appendChild(anchor(url, "Watch"));
      body.appendChild(watch);
    }
    article.appendChild(body);
    return article;
  }

  function media(src, title, link) {
    var img = document.createElement("img");
    img.src = src;
    img.alt = title || "";
    img.loading = "lazy";
    img.decoding = "async";
    var holder = document.createElement(link ? "a" : "div");
    holder.className = "entry-media";
    if (link) {
      var parsed = parseUrl(link);
      holder.href = link;
      if (parsed && opensNewTab(parsed)) {
        holder.target = "_blank";
        holder.rel = "noopener";
      }
    }
    holder.appendChild(img);
    img.addEventListener("error", function () {
      var card = holder.closest(".entry");
      holder.remove();
      if (card) card.classList.remove("has-image");
    });
    return holder;
  }

  function appendDate(parent, value) {
    var label = formatDate(value);
    if (!label) return;
    var time = document.createElement("time");
    var iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value));
    if (iso) time.dateTime = iso[0];
    time.textContent = label;
    parent.appendChild(time);
  }

  function anchor(href, label) {
    var a = document.createElement("a");
    a.href = href;
    a.textContent = label;
    var parsed = parseUrl(href);
    if (parsed && opensNewTab(parsed)) {
      a.target = "_blank";
      a.rel = "noopener";
      var note = document.createElement("span");
      note.className = "visually-hidden";
      note.textContent = " (opens in a new tab)";
      var arrow = document.createElement("span");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = " ↗";
      a.appendChild(note);
      a.appendChild(arrow);
    }
    return a;
  }

  function embedUrl(raw) {
    var url = parseUrl(raw);
    if (!url) return "";
    var host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host === "youtu.be" || host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com" || host === "youtube-nocookie.com") {
      return youtubeEmbed(url, host);
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") return vimeoEmbed(url);
    return "";
  }

  function youtubeEmbed(url, host) {
    var id = "";
    if (host === "youtu.be") id = segment(url.pathname, 0);
    else if (url.pathname.indexOf("/embed/") === 0 || url.pathname.indexOf("/shorts/") === 0 || url.pathname.indexOf("/live/") === 0 || url.pathname.indexOf("/v/") === 0) {
      id = segment(url.pathname, 1);
    } else id = url.searchParams.get("v") || "";
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return "";
    var embed = "https://www.youtube-nocookie.com/embed/" + id;
    var start = startSeconds(url.searchParams.get("start") || url.searchParams.get("t"));
    if (start) embed += "?start=" + start;
    return embed;
  }

  function vimeoEmbed(url) {
    var ids = url.pathname.match(/\d{6,12}/g);
    if (!ids) return "";
    var id = ids[ids.length - 1];
    var parts = url.pathname.split("/").filter(Boolean);
    var hash = url.searchParams.get("h") || "";
    var at = parts.indexOf(id);
    if (!hash && at >= 0 && parts[at + 1] && /^[A-Za-z0-9]+$/.test(parts[at + 1])) hash = parts[at + 1];
    var embed = "https://player.vimeo.com/video/" + id;
    if (hash) embed += "?h=" + encodeURIComponent(hash);
    return embed;
  }

  function startSeconds(value) {
    var raw = text(value).toLowerCase();
    if (!raw) return "";
    if (/^\d+$/.test(raw)) return String(Number(raw));
    var match = /^(?:(\d+)m)?(?:(\d+)s)?$/.exec(raw);
    if (!match || (!match[1] && !match[2])) return "";
    return String((Number(match[1] || 0) * 60) + Number(match[2] || 0));
  }

  function segment(pathname, index) {
    var parts = pathname.split("/").filter(Boolean);
    return parts[index] || "";
  }

  function parseUrl(raw) {
    try {
      return new URL(raw, window.location.origin);
    } catch (err) {
      return null;
    }
  }

  function opensNewTab(url) {
    return (url.protocol === "http:" || url.protocol === "https:") && url.origin !== window.location.origin;
  }

  function formatDate(value) {
    var raw = text(value);
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (!match) return raw;
    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);
    var date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return raw;
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  }

  function dateValue(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value));
    if (!match) return 0;
    return Number(match[1] + match[2] + match[3]);
  }

  function text(value) {
    return value == null ? "" : String(value).trim();
  }
})();
