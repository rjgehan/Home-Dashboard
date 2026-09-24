package com.homedashboard.service;

import com.homedashboard.config.WeatherProperties;
import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

/**
 * Fetches the forecast from Open-Meteo on the server's behalf.
 *
 * <p>The dashboard used to call Open-Meteo straight from the browser, which meant the house
 * coordinates lived in {@code config.js}. Asking Spring for the forecast keeps them in server
 * configuration instead. The response is passed through unchanged, so {@code app.js} still reads
 * the same Open-Meteo payload it always did.
 */
@Service
public class WeatherClient {

  private static final Logger log = LoggerFactory.getLogger(WeatherClient.class);

  private static final String CURRENT_FIELDS =
      "temperature_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation,uv_index";

  private static final String HOURLY_FIELDS =
      "temperature_2m,weather_code,precipitation_probability";

  private static final String DAILY_FIELDS =
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,"
          + "sunrise,sunset";

  /** Rain radar frame index. Same shape as RainViewer's public API. */
  private static final String RADAR_FRAMES_URL = "https://api.librewxr.net/public/weather-maps.json";

  private static final Duration RADAR_CACHE_TTL = Duration.ofMinutes(5);

  private final WeatherProperties properties;
  private final RestClient restClient;

  private volatile String cachedRadarJson;
  private volatile Instant radarCachedAt = Instant.EPOCH;

  public WeatherClient(WeatherProperties properties) {
    this.properties = properties;

    SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
    requestFactory.setConnectTimeout((int) properties.getConnectTimeout().toMillis());
    requestFactory.setReadTimeout((int) properties.getReadTimeout().toMillis());

    this.restClient =
        RestClient.builder()
            .requestFactory(requestFactory)
            .defaultStatusHandler(HttpStatusCode::isError, (request, response) -> {})
            .build();
  }

  public boolean isConfigured() {
    return properties.isConfigured();
  }

  /** Returns the raw Open-Meteo forecast JSON for the configured location. */
  public ResponseEntity<String> forecast() {
    if (!properties.isConfigured()) {
      throw new WeatherUnavailableException(
          "No forecast location configured. Set DASHBOARD_LATITUDE and DASHBOARD_LONGITUDE.");
    }

    URI uri =
        UriComponentsBuilder.fromUriString(properties.getApiUrl())
            .queryParam("latitude", properties.getLatitude())
            .queryParam("longitude", properties.getLongitude())
            .queryParam("timezone", properties.getTimezone())
            .queryParam("temperature_unit", "fahrenheit")
            .queryParam("wind_speed_unit", "mph")
            .queryParam("precipitation_unit", "inch")
            .queryParam("current", CURRENT_FIELDS)
            .queryParam("hourly", HOURLY_FIELDS)
            .queryParam("daily", DAILY_FIELDS)
            .queryParam("forecast_days", properties.getForecastDays())
            .build()
            .encode()
            .toUri();

    try {
      return restClient.get().uri(uri).accept(MediaType.APPLICATION_JSON).retrieve().toEntity(String.class);
    } catch (ResourceAccessException ex) {
      log.warn("Open-Meteo is unreachable: {}", ex.getMessage());
      throw new WeatherUnavailableException("The weather service is unreachable", ex);
    }
  }

  /**
   * Returns the rain radar frame list for the weather page map. Cached for five minutes, and a
   * failed refresh keeps serving the last good list rather than blanking the radar card.
   */
  public synchronized String radarFrames() {
    if (cachedRadarJson != null
        && Duration.between(radarCachedAt, Instant.now()).compareTo(RADAR_CACHE_TTL) < 0) {
      return cachedRadarJson;
    }

    try {
      ResponseEntity<String> response =
          restClient.get().uri(RADAR_FRAMES_URL).accept(MediaType.APPLICATION_JSON).retrieve().toEntity(String.class);
      if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
        cachedRadarJson = response.getBody();
        radarCachedAt = Instant.now();
      }
    } catch (RuntimeException ex) {
      log.warn("Radar frames are unavailable: {}", ex.getMessage());
    }

    return cachedRadarJson == null ? "{}" : cachedRadarJson;
  }
}
