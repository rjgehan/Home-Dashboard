<p align="center">
  <img src="docs/media/icon.svg" width="96" alt="Home Dashboard icon">
</p>

<h1 align="center">Home Dashboard</h1>

<p align="center">
  <b>The wall tablet that runs our house: weather, the family calendar, lights and fans, cameras and tonight's dinner on one screen.</b><br>
  A plain HTML, CSS and JavaScript front end and one Spring Boot service, self-hosted on a home server.
</p>

<p align="center">
  <a href="docs/media/home-dashboard-demo.mp4">
    <img src="docs/media/home-dashboard-demo.gif" width="720" alt="Home Dashboard in 22 seconds: the home screen with calendar and rain forecast, ceiling fan controls, the week's meals and grocery list, and the server behind it">
  </a><br>
  <sub>22-second tour. Click it for the full video with sound.</sub>
</p>

<p align="center">
  <img alt="Java 21" src="https://img.shields.io/badge/Java-21-b07219">
  <img alt="Spring Boot 3.5" src="https://img.shields.io/badge/Spring%20Boot-3.5-6db33f">
  <img alt="Vanilla JS, no build step" src="https://img.shields.io/badge/JavaScript-no%20build%20step-f1e05a">
  <img alt="Home Assistant" src="https://img.shields.io/badge/Home%20Assistant-REST-18bcf2">
  <img alt="Docker multi-arch" src="https://img.shields.io/badge/Docker-amd64%20%2B%20arm64-2496ed">
  <img alt="GitHub Actions" src="https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088ff">
  <img alt="JUnit tests" src="https://img.shields.io/badge/tests-JUnit%20%2B%20MockMvc-2ead33">
</p>

---

## At a glance

| | |
| --- | --- |
| **What** | A dashboard for a wall-mounted tablet: clock and forecast, rain radar, the family's iCloud calendar, ceiling fans and lights, four security cameras, kitchen timers, and the week's meals and grocery list |
| **Status** | Runs on a wall tablet in our house, served from my home server under CasaOS. Every push to `main` is tested and published as a multi-arch Docker image for the server to pull |
| **Why** | The weather, the calendar, the lights and what's for dinner each lived in a different app. Now they're one glance at the wall on the way out the door |
| **Size** | ~9.9k lines (Java 2.8k including tests, JavaScript 2.9k, CSS 3.8k), 19 HTTP routes, 9 pages, 5 outside systems, 34 tests |

## What it does

- **Home** shows the clock, a sun arc tracking the day from sunrise to sunset, and a trash or recycling reminder on bin nights.
  - The next two weeks of the family calendar, in a card you swipe to scroll.
  - A 12-hour temperature chart with the chance of rain drawn in as raindrops, and a "Rain likely around 2 PM" pill when it matters.
- **Weather:** a 7-day forecast (tap a day for its hourly chart), UV, wind and an animated rain radar on a Leaflet map.
- **Lights:** each ceiling fan gets a speed slider and two dimmable lights, next to on/off cards for the plugs, all through Home Assistant.
- **Cameras:** four live-refreshing tiles from a Dahua recorder and a doorbell; tap one for full screen.
- **Calendar:** month, year and decade views of the family's iCloud calendar.
- **Kitchen and Grocery:** timers, a unit converter, this week's meals with their recipes, and the shared grocery list. Those come from [Breadbox](https://github.com/rjgehan/Waxwing), the family recipe app I also built.
- **Made for a wall:**
  - Colour themes, including one that drifts with the time of day.
  - A night dim from midnight to 6am whose waking tap is swallowed, so a 3am touch doesn't switch a light.
  - A return to Home after five idle minutes, except from the Kitchen, where someone may be cooking.

## Architecture

```mermaid
flowchart LR
    Tablet["Wall tablet<br/>HTML + CSS + JS, no build step"]
    subgraph Home["Home server · Docker on CasaOS"]
        API["Spring Boot 3.5 · Java 21<br/>same-origin API, holds every secret"]
    end
    HA["Home Assistant<br/>lights, fans, plugs"]
    ICL["iCloud<br/>family calendar"]
    NVR["Dahua NVR + doorbell<br/>RTSP over TLS"]
    WX["Open-Meteo + LibreWXR<br/>forecast, rain radar"]
    BB["Breadbox<br/>meals, recipes, groceries"]
    GH["GitHub Actions → GHCR<br/>multi-arch image"]

    Tablet -- "/api/dashboard/*" --> API
    API -- "REST + long-lived token" --> HA
    API -- "CalDAV + app password" --> ICL
    API -- "ffmpeg stills" --> NVR
    API -- HTTPS --> WX
    API -- "integration API key" --> BB
    GH -. "pulled by Watchtower" .-> Home
```

- **One origin for the browser.** The tablet only ever calls `/api/dashboard/*` on its own server. Spring holds the Home Assistant token, the iCloud app password, the camera logins, the Breadbox API key and the house's coordinates. None of them are in the page, in `config.js` or in this repository.
- **No build step.** The front end is four static files: `index.html`, `styles.css`, `app.js` and `config.js`. They're served with `max-age=0`, so a pushed change reaches the tablet on its next reload. The stylesheet and layout are shared with my [Beach dashboard](https://github.com/rjgehan/Beach-Dashboard).
- **It degrades instead of breaking.** Every integration is optional:
  - a missing setting answers `503` and its card says "not connected";
  - an integration that's down answers `502` and its card says "can't reach";
  - startup logs one line per integration, so a missing variable looks like a missing variable.
- **Delivery.** GitHub Actions runs the tests, builds an amd64 + arm64 image and pushes it to GHCR, and [Watchtower](casaos/watchtower-compose.yml) on the home server pulls it within five minutes. A failing test run never produces an image.

## Engineering highlights

**1. A proxy that can't be turned against the house.** [`HomeAssistantProxyController`](src/main/java/com/homedashboard/web/HomeAssistantProxyController.java) mirrors Home Assistant's REST paths one level down, so [`app.js`](src/main/resources/static/dashboard/app.js) can use Home Assistant style paths with no token in sight. It is deliberately narrow:
- entity ids must look like `light.family_room_fan`;
- service calls are limited to an allow-list of domains in [`HomeAssistantProperties`](src/main/java/com/homedashboard/config/HomeAssistantProperties.java), so a stray page on the tablet can only do what the dashboard was built to do;
- status codes and bodies pass through untouched, because the UI relies on them: an unplugged outdoor plug reporting `unavailable` is how its card greys itself out.

**2. Cameras behind a recorder that only speaks TLS.** The cameras feed a Dahua NVR whose 2026 firmware accepts RTSP only over TLS, with a self-signed certificate. Plain `rtsp://` requests were dropped without a reply, and asking the one directly reachable camera for channels 2-4 got `403`. A raw RTSP `OPTIONS` sent over a TLS socket found the cause, and [`CameraService`](src/main/java/com/homedashboard/service/CameraService.java) now:
- uses `rtsps://` and skips certificate checks only for those LAN streams;
- runs at most one ffmpeg grab per camera at a time, and answers from the last good frame while the next one loads. The Wi-Fi doorbell sends a keyframe only every 8-33 seconds, and a two-second poll used to stack up ffmpeg processes that all timed out;
- keeps camera passwords out of the logs.

**3. The family calendar over raw CalDAV.** There's no SDK: [`CalendarService`](src/main/java/com/homedashboard/service/CalendarService.java) walks CalDAV discovery itself (current-user principal → calendar home → calendar list, cached for a day), filters calendars by name and runs a `REPORT` time-range query.
- ical4j expands recurring events.
- Multi-day events appear on every day they cover, with iCal's exclusive end dates handled.
- Everything is computed in the house's time zone, not the container's UTC, so "today" rolls over at local midnight.

[`CalendarServiceTest`](src/test/java/com/homedashboard/service/CalendarServiceTest.java) pins timed, all-day, multi-day and weekly-recurring events.

**4. A screen that lives on a wall.** A dashboard that's on 24 hours a day has different problems from a web page you visit:
- pages that talk to devices poll only while they're showing: the Lights page refreshes every 5 seconds while it's open, the cameras every 2, the kitchen every 30;
- the temperature chart is SVG drawn at its measured size, and redrawn by a `ResizeObserver`;
- the calendar card uses CSS size containment, so a busy fortnight scrolls inside the card instead of pushing the chart off the screen;
- page changes, the night dim and the idle return are all plain JavaScript in [`app.js`](src/main/resources/static/dashboard/app.js), with no framework to keep current.

## Testing and delivery

- **Tests:** 34 JUnit tests in 6 classes.
  - MockMvc tests pin the adapter contract `app.js` depends on: pass-through, the entity-id and allow-list guards, and an unreachable Home Assistant.
  - Every integration's "not configured" answer is covered, plus CalDAV parsing, the camera list format and the ffmpeg command line.
  - [`HomeDashboardApplicationTests`](src/test/java/com/homedashboard/HomeDashboardApplicationTests.java) boots the whole app and asserts the served `config.js` carries no coordinates.
- **CI/CD:**
  - [`ci.yml`](.github/workflows/ci.yml) tests every branch and pull request.
  - [`deploy.yml`](.github/workflows/deploy.yml) tests `main`, then builds the multi-arch image and tags it `latest` and with the commit sha, so a rollback is pinning a sha.
- **Running:** a multi-stage [`Dockerfile`](Dockerfile) (JRE plus ffmpeg, non-root user, healthcheck), with [`docker-compose.yml`](docker-compose.yml) for a plain Docker host and [`casaos/`](casaos/) for CasaOS. See [docs/deploying.md](docs/deploying.md).

## Tech stack

| Layer | Tech |
| --- | --- |
| Backend | Java 21, Spring Boot 3.5 (Web MVC, Validation, Actuator, configuration properties), RestClient and the JDK HttpClient, ical4j, Maven |
| Front end | HTML, CSS and JavaScript with no framework and no build step; SVG charts; Leaflet for the radar map |
| Integrations | Home Assistant REST API, iCloud CalDAV, RTSP and RTSPS cameras through ffmpeg, Open-Meteo, LibreWXR radar, the Breadbox integration API |
| Testing | JUnit 5, Spring Boot Test, MockMvc, Mockito |
| Infra | Docker (multi-stage, multi-arch, non-root), GitHub Actions, GHCR, CasaOS, Watchtower |

## How I built it

I own the product, the architecture and the quality:
- I decided what goes on the wall, from what my family actually checks on the way out the door.
- I chose the shape: a thin same-origin server that keeps every secret, in front of a page with no build step.
- I test every change on the real tablet against the real devices: Home Assistant, the recorder, the doorbell and the calendar.

The code was written with [Claude Code](https://claude.com/claude-code) as an AI pair programmer, working to my direction. The video above was made the same way: it's the real dashboard code running in a frame, fed invented data and animated frame by frame. That's why there's no camera footage and no real family events in it.

## Repository layout

| Path | What |
| --- | --- |
| [`src/main/java/com/homedashboard/web/`](src/main/java/com/homedashboard/web/) | The same-origin API: Home Assistant proxy, weather and radar, calendar, cameras, kitchen |
| [`src/main/java/com/homedashboard/service/`](src/main/java/com/homedashboard/service/) | Clients for Home Assistant, Open-Meteo, CalDAV, the cameras and Breadbox |
| [`src/main/java/com/homedashboard/config/`](src/main/java/com/homedashboard/config/) | Settings binding and the startup integration summary |
| [`src/main/resources/static/dashboard/`](src/main/resources/static/dashboard/) | The whole front end: `index.html`, `styles.css`, `app.js`, `config.js` |
| [`src/test/java/com/homedashboard/`](src/test/java/com/homedashboard/) | Route, parsing and command-line tests |
| [`casaos/`](casaos/) | CasaOS install files for the dashboard and Watchtower |
| [`run-local.ps1`](run-local.ps1) | Run from source on Windows using `.env` |

## Running it

You need a Home Assistant instance and a
[long-lived access token](https://www.home-assistant.io/docs/authentication/#your-account-profile).
Everything else is optional; a missing integration just shows as unavailable.

```bash
cp .env.example .env      # then fill it in
docker compose up -d      # then open http://localhost:8080/
```

On CasaOS, import [`casaos/docker-compose.yml`](casaos/docker-compose.yml) through **Custom Install**.
From source on Windows, fill in `.env` and run `.\run-local.ps1`: it loads `.env`, finds a JDK 21,
warns about blank settings or a missing ffmpeg, and starts the app.

`config.js` maps the dashboard's cards to Home Assistant entity ids (**Developer Tools → States**
lists them). It's served to the browser, so it holds no token, no coordinates and no passwords.
The trash and recycling schedule is `binSchedule` near the top of `app.js`.

<details>
<summary><b>Configuration</b></summary>

Everything sensitive is an environment variable, normally set in `.env` (gitignored).

| Environment variable | What it's for |
| --- | --- |
| `HOME_ASSISTANT_BASE_URL` | Home Assistant on the LAN, by IP (`.local` names don't resolve inside a container) |
| `HOME_ASSISTANT_TOKEN` | Long-lived access token |
| `DASHBOARD_LATITUDE`, `DASHBOARD_LONGITUDE` | Forecast and radar location |
| `DASHBOARD_TIMEZONE` | IANA zone such as `America/New_York`, or `auto` |
| `CALDAV_USERNAME`, `CALDAV_APP_PASSWORD` | iCloud calendar: Apple ID and an [app-specific password](https://support.apple.com/102654). Blank falls back to the Home Assistant calendar entity |
| `CALDAV_CALENDARS` | Comma-separated calendar names to show; blank shows all |
| `DASHBOARD_CAMERAS` | `Name\|rtsp://user:pass@host:554/path` pairs, comma-separated on one line. Use `rtsps://` for recorders that require TLS |
| `MEALS_URL`, `MEALS_API_KEY` | The Breadbox server and its integration API key |
| `MEALS_HOUSEHOLD_ID` | Which household's meals and list to show; blank uses the first one |
| `SERVER_PORT` | Defaults to `8080` |

`/actuator/health` is exposed for the container healthcheck.

</details>

<details>
<summary><b>Server routes</b></summary>

All under `/api/dashboard`.

| Route | Does |
| --- | --- |
| `GET /home-assistant/states/{entityId}` | Home Assistant entity state |
| `GET /home-assistant/calendars/{entityId}?start=&end=` | Home Assistant calendar events |
| `POST /home-assistant/services/{domain}/{service}` | Home Assistant service call, allow-listed domains only |
| `GET /home-assistant/camera/{entityId}` | Home Assistant camera still |
| `GET /home-assistant/status` | Whether Home Assistant is configured and answering |
| `GET /weather` | The Open-Meteo forecast, passed through |
| `GET /radar` | Rain radar frame list, cached five minutes |
| `GET /calendar` | iCloud events expanded per day; `503` when CalDAV isn't configured |
| `GET /cameras`, `GET /cameras/{id}/snapshot` | Camera names and their latest JPEG |
| `GET /kitchen/plan`, `/kitchen/today`, `/kitchen/recipes[/{id}]`, `/kitchen/households` | Breadbox reads |
| `GET` and `POST /kitchen/grocery`, `PATCH` and `DELETE /kitchen/grocery/{id}` | The grocery list |

</details>

## License

MIT. See [LICENSE](LICENSE).
