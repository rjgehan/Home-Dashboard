# Home Dashboard

A wall-tablet dashboard for a Home Assistant house: the clock and weather, the family calendar,
lights and ceiling fans, the security cameras, and the kitchen's meal plan, recipes and grocery
list, on one glanceable screen. It shares its look (layout, stylesheet, themes) with the Beach
dashboard.

The front end is deliberately plain HTML, CSS and JavaScript. No npm, no bundler, no build step:
edit `index.html`, `styles.css` or `app.js` and reload the tablet. Spring Boot sits behind it and
keeps every secret on the server:

- **Serves the dashboard.** Static files, with `max-age=0` so the tablet picks up edits without a
  hard refresh.
- **Fronts Home Assistant.** The long-lived access token stays on the server; the browser only ever
  talks to its own origin.
- **Fetches the forecast and rain radar.** Open-Meteo is called server-side, so the house
  coordinates live in configuration rather than in a committed file.
- **Reads the iCloud calendar** over CalDAV with an app-specific password.
- **Snapshots the RTSP cameras** with ffmpeg, so camera passwords never reach the browser.
- **Proxies the Meal Planner** (week plan, recipes, grocery list), whose API key can read every
  household on that server.

## Pages

| Page | What's on it |
| --- | --- |
| Home | Clock, sun arc with today's temperature, trash/recycling reminder on bin nights, the next two weeks of calendar events, and a 12-hour temperature chart with rain chances |
| Weather | 7-day forecast (tap a day for its hourly chart), UV, wind, rain chance, and an animated rain radar |
| Lights | Ceiling fans (speed plus two lights each) and on/off cards for plugs and switches |
| Cameras | Live-refreshing stills from the RTSP cameras; tap one for a full-size view |
| Music | Placeholder, not yet connected |
| Calendar | Month, year and decade views of the family calendar |
| Kitchen | Timers, this week's meals, recipe browser with a pin, and a unit converter |
| Grocery | The shared grocery list: add, tick, clear |
| Theme | Colour themes, including "Live", which drifts with the time of day |

The screen dims between midnight and 6am after a minute of no touches, and returns to Home after
five idle minutes (except from the Kitchen, where you might be cooking).

## Quick start

You need a Home Assistant instance and a
[long-lived access token](https://www.home-assistant.io/docs/authentication/#your-account-profile).
Everything else is optional; a missing integration just shows as unavailable.

### With Docker

```bash
cp .env.example .env      # then fill it in
docker compose up -d
```

Open <http://localhost:8080/>. On CasaOS, import
[`casaos/docker-compose.yml`](casaos/docker-compose.yml) through **Custom Install** instead.

See [docs/deploying.md](docs/deploying.md) for how pushes to `main` deploy themselves.

### From source on Windows

```powershell
Copy-Item .env.example .env   # then fill it in
.\run-local.ps1
```

`run-local.ps1` loads `.env` into the process, finds a JDK 21, warns about blank settings or a
missing ffmpeg, and runs `mvnw spring-boot:run`. Elsewhere, export the same variables and run
`./mvnw spring-boot:run`.

The server binds `0.0.0.0:8080`, so the tablet can point at `http://<server-ip>:8080/`. A block of
lines at startup says which integrations are configured, so a missing variable looks like a missing
variable rather than a broken dashboard.

## Pointing it at your house

`src/main/resources/static/dashboard/config.js` maps dashboard cards to Home Assistant entity ids:
which plugs appear on the Lights page, which fan and lights make up each fan card, and so on.
**Developer Tools → States** in Home Assistant lists every id.

This file is served to the browser and committed to git, so it holds no token, no coordinates, and
no passwords. Keep it that way.

The trash and recycling schedule lives near the top of `app.js` (`binSchedule`).

## Configuration

Everything sensitive is an environment variable, normally set in `.env` (gitignored).

| Environment variable | What it's for |
| --- | --- |
| `HOME_ASSISTANT_BASE_URL` | Home Assistant on the LAN, e.g. `http://192.168.1.23:8123` |
| `HOME_ASSISTANT_TOKEN` | Long-lived access token |
| `DASHBOARD_LATITUDE`, `DASHBOARD_LONGITUDE` | Forecast and radar location |
| `DASHBOARD_TIMEZONE` | IANA zone such as `America/New_York`, or `auto` |
| `CALDAV_USERNAME`, `CALDAV_APP_PASSWORD` | iCloud calendar: Apple ID and an [app-specific password](https://support.apple.com/102654). Blank falls back to the Home Assistant calendar entity |
| `CALDAV_CALENDARS` | Comma-separated calendar names to show; blank shows all |
| `DASHBOARD_CAMERAS` | `Name\|rtsp://user:pass@host:554/path` pairs, comma-separated on one line. `rtsps://` works for NVRs that require TLS |
| `MEALS_URL`, `MEALS_API_KEY` | The Meal Planner and its integration API key |
| `MEALS_HOUSEHOLD_ID` | Which household's plan and lists to show; blank uses the first one |
| `SERVER_PORT` | Defaults to `8080` |

`/actuator/health` is exposed for a quick "is it up" check, and is what the container healthcheck
uses.

### Cameras

Stills are taken with ffmpeg (installed in the Docker image; `winget install Gyan.FFmpeg` on
Windows). Each camera has at most one grab running at a time, and the last good frame keeps showing
while the next one loads, so a slow Wi-Fi doorbell that only sends a keyframe every 30 seconds
doesn't pile up ffmpeg processes.

Newer Dahua NVR firmware only serves RTSP over TLS with a self-signed certificate. Use `rtsps://` for
those streams; certificate checking is skipped for them, which is fine for a device on the home LAN.

## Server routes

Everything is under `/api/dashboard`.

| Route | Does |
| --- | --- |
| `GET /home-assistant/states/{entityId}` | Home Assistant `GET /api/states/{entityId}` |
| `GET /home-assistant/calendars/{entityId}?start=&end=` | Home Assistant calendar events |
| `POST /home-assistant/services/{domain}/{service}` | Home Assistant service call, limited to the allowed domains |
| `GET /home-assistant/camera/{entityId}` | Home Assistant camera still |
| `GET /home-assistant/status` | Whether Home Assistant is configured and answering |
| `GET /weather` | The Open-Meteo forecast, passed through |
| `GET /radar` | Rain radar frame list (LibreWXR), cached five minutes |
| `GET /calendar` | iCloud events, expanded per day; `503` when CalDAV isn't configured |
| `GET /cameras`, `GET /cameras/{id}/snapshot` | Camera names and their latest JPEG |
| `GET /kitchen/plan`, `/kitchen/today`, `/kitchen/recipes[/{id}]`, `/kitchen/households` | Meal Planner reads |
| `GET/POST /kitchen/grocery`, `PATCH/DELETE /kitchen/grocery/{id}` | The grocery list |

Home Assistant status codes and bodies pass through untouched, because the dashboard relies on
them: an unplugged plug's `404` or `unavailable` state is how its card knows to grey itself out.

Two guards sit in front of the Home Assistant proxy:

- entity ids must look like `light.family_room_fan`, and domains and services must be plain
  lowercase names;
- service calls are limited to `home-assistant.allowed-service-domains` in `application.yml`
  (`switch`, `light`, `fan`, `media_player`, `automation`, `scene`, `script`, `cover`, `climate`,
  `input_boolean`, `button`). Add to that list when the dashboard grows a new control.

The kitchen routes answer `503` when the Meal Planner isn't configured and `502` when it is but
didn't answer, so the page can say which.

## Layout

```
Dockerfile                               multi-stage build, JRE + ffmpeg runtime, non-root
docker-compose.yml                       what runs on a plain Docker host
casaos/                                  the same, for CasaOS Custom Install, plus Watchtower
run-local.ps1                            run from source on Windows using .env
.github/workflows/                       tests on every push, image published from main
src/main/java/com/homedashboard/
  config/                                settings binding and the startup summary
  service/                               Home Assistant, Open-Meteo, CalDAV, camera and Meal Planner clients
  web/                                   the proxy and API controllers
src/main/resources/
  application.yml
  static/dashboard/                      index.html, styles.css, app.js, config.js
src/test/java/com/homedashboard/         route, parsing and command-building tests
```

## Tests

```bash
./mvnw test
```

`HomeAssistantProxyControllerTest` covers the adapter contract `app.js` depends on.
`CalendarServiceTest` covers iCalendar parsing: timed, all-day, multi-day and recurring events.
`CameraPropertiesTest` and `CameraServiceTest` cover the camera list format and the ffmpeg command.
`HomeDashboardApplicationTests` boots the whole app, checks every route answers sensibly with nothing
configured, and asserts the served `config.js` carries no coordinates.

The front end has no test suite. The useful check is:

```bash
node --check src/main/resources/static/dashboard/app.js
```

## License

MIT - see [LICENSE](LICENSE).
