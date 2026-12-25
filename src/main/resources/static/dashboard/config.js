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
    livingRoomTree: "switch.third_reality_inc_3rsp02064z_2",
    bathroomTree: "switch.third_reality_inc_3rsp02064z",
    outsideTrees: "switch.third_reality_inc_3rsp02064z_3",
    denTree: "switch.third_reality_inc_3rdp01072z_left",
    theClauses: "switch.third_reality_inc_3rdp01072z_right",
    // Zigbee soil moisture sensor ("Kitchen plant"), shown beside the clock on Home.
    plantMoisture: "sensor.kitchen_plant_soil_moisture",
    plantBattery: "sensor.kitchen_plant_battery",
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
      { key: "livingRoomTree", name: "Living Room Tree" },
      { name: "Den", buttons: [{ key: "denTree", name: "Tree" }, { key: "theClauses", name: "Clauses" }] },
      { key: "bathroomTree", name: "Bathroom Tree" },
      { key: "outsideTrees", name: "Outside Trees" },
    ],

    // What the "Automatic" theme shows, by date (month-day, inclusive, repeating every year; the first
    // match wins, and a range that runs past 12-31 wraps into January). Anything not listed gets
    // defaultTheme.
    themeSchedule: [
      { theme: "christmas", from: "12-01", to: "12-26" },
      { theme: "newyear", from: "12-27", to: "01-03" },
      { theme: "valentine", from: "02-07", to: "02-15" },
      { theme: "spring", from: "03-20", to: "06-27" },
      { theme: "fireworks", from: "06-28", to: "07-06" },
      { theme: "summer", from: "07-07", to: "09-22" },
      { theme: "autumn", from: "09-23", to: "10-14" },
      { theme: "halloween", from: "10-15", to: "11-01" },
      { theme: "autumn", from: "11-02", to: "11-30" },
    ],
    defaultTheme: "dusk",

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
