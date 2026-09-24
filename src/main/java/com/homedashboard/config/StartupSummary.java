package com.homedashboard.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * Logs what is and is not wired up at startup.
 *
 * <p>Both integrations are optional, and the dashboard degrades quietly when they are missing, so
 * without this line a missing environment variable is easy to mistake for a broken dashboard.
 */
@Component
public class StartupSummary {

  private static final Logger log = LoggerFactory.getLogger(StartupSummary.class);

  private final HomeAssistantProperties homeAssistant;
  private final WeatherProperties weather;
  private final CalendarProperties calendar;
  private final CameraProperties cameras;
  private final MealPlannerProperties meals;

  public StartupSummary(
      HomeAssistantProperties homeAssistant,
      WeatherProperties weather,
      CalendarProperties calendar,
      CameraProperties cameras,
      MealPlannerProperties meals) {
    this.homeAssistant = homeAssistant;
    this.weather = weather;
    this.calendar = calendar;
    this.cameras = cameras;
    this.meals = meals;
  }

  @EventListener(ApplicationReadyEvent.class)
  public void logConfiguration() {
    if (homeAssistant.isConfigured()) {
      log.info("Home Assistant: {}", homeAssistant.normalizedBaseUrl());
    } else {
      log.warn(
          "Home Assistant is not configured. Controls will report unavailable until"
              + " HOME_ASSISTANT_BASE_URL and HOME_ASSISTANT_TOKEN are set.");
    }

    if (weather.isConfigured()) {
      log.info("Forecast location: {}, {}", weather.getLatitude(), weather.getLongitude());
    } else {
      log.warn(
          "No forecast location configured. The weather card will stay empty until"
              + " DASHBOARD_LATITUDE and DASHBOARD_LONGITUDE are set.");
    }

    if (calendar.isConfigured()) {
      log.info("Calendar: iCloud CalDAV for {}", calendar.getUsername());
    } else {
      log.info(
          "iCloud calendar not configured (CALDAV_USERNAME, CALDAV_APP_PASSWORD);"
              + " the dashboard uses the Home Assistant calendar entity instead.");
    }

    int cameraCount = cameras.cameras().size();
    if (cameraCount > 0) {
      log.info("Cameras: {}", cameras.cameras().stream().map(CameraProperties.Camera::name).toList());
    } else {
      log.info("No RTSP cameras configured (DASHBOARD_CAMERAS).");
    }

    if (meals.isConfigured()) {
      log.info("Meal Planner: {}", meals.normalizedUrl());
    } else {
      log.info(
          "Meal Planner not configured (MEALS_URL, MEALS_API_KEY); the meal plan, recipes and"
              + " grocery list will say so.");
    }
  }
}
