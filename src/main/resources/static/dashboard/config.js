// Public dashboard configuration. This file is served to the browser and committed
// to the repository, so it holds nothing secret and nothing that identifies a house:
// the same-origin API routes, Home Assistant entity ids, and the card layout.
//
// The Home Assistant token, the house coordinates, the iCloud login and the camera
// stream URLs live in server configuration (.env). See the README.
//
// Entity ids come from Home Assistant: Developer Tools > States lists every one.

window.HA_CONFIG = {
  // Spring proxies Home Assistant through this same-origin API.
  apiBaseUrl: "/api/dashboard/home-assistant",

  // Spring fetches the forecast, so the browser never learns where the house is.
  weatherApiUrl: "/api/dashboard/weather",

  // Rain radar frames for the Weather page map, also fetched by Spring.
  radarApiUrl: "/api/dashboard/radar",

  // iCloud family calendar (CalDAV), read by Spring. When it isn't configured the dashboard falls
  // back to the Home Assistant calendar entity below.
  calendarApiUrl: "/api/dashboard/calendar",

  // RTSP cameras, snapshotted by Spring. The names and stream URLs live in DASHBOARD_CAMERAS on the
  // server; the Home Assistant cameras in dashboard.cameras are shown alongside them.
  camerasApiUrl: "/api/dashboard/cameras",

  // Meal Planner (week plan, recipes, grocery list), proxied by Spring so its API key stays there.
  kitchenApiUrl: "/api/dashboard/kitchen",

  entities: {
    bigCouchLights: "switch.big_couch_lights",
    tableLights: "switch.table_lights",
    xmasTree: "switch.tree_socket_1",
    // Hubspace; "Porch Lights" in the Hubspace app, "Front lights" in Home Assistant.
    porchLights: "switch.front_lights_switch",
    doorbellCamera: "camera.front_door",

    familyRoomFan: "fan.family_room_fan",
    familyRoomLight: "light.family_room_fan",
    familyRoomLight2: "light.family_room_fan_light_2",
    mainBedroomFan: "fan.main_bedroom_fan",
    mainBedroomLight: "light.main_bedroom_fan",
    mainBedroomLight2: "light.main_bedroom_fan_light_2",

    // Only used if the iCloud calendar isn't configured on the server.
    calendar: "calendar.the_squad",
  },

  dashboard: {
    // Label shown above the temperature on the Weather page. Just a name, not a location.
    locationName: "Home",

    // Colour for calendar events from the Home Assistant fallback calendar.
    calendarColor: "#75d4f2",

    // On/off cards on the Lights page, next to the ceiling fans.
    lightToggles: [
      { key: "porchLights", name: "Porch Lights" },
      { key: "bigCouchLights", name: "Big Couch" },
      { key: "tableLights", name: "Table Lights" },
      { key: "xmasTree", name: "Christmas Tree" },
    ],

    // Home Assistant cameras on the Cameras page, shown after the RTSP ones, e.g.
    // [{ key: "doorbellCamera", name: "Front Door" }]. The Ring doorbell can't give stills, so none.
    cameras: [],

    fanGroups: [
      {
        fanKey: "familyRoomFan",
        name: "Family Room Fan",
        // Card chips: fan speed, then each light (warm and cool colouring).
        lights: [
          { key: "familyRoomLight", name: "Light 1" },
          { key: "familyRoomLight2", name: "Light 2" },
        ],
      },
      {
        fanKey: "mainBedroomFan",
        name: "Main Bedroom Fan",
        lights: [
          { key: "mainBedroomLight", name: "Light 1" },
          { key: "mainBedroomLight2", name: "Light 2" },
        ],
      },
    ],
  },
};
