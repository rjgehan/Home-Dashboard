package com.homedashboard.config;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * The family calendar, read straight from iCloud over CalDAV.
 *
 * <p>Bound from {@code dashboard.calendar.*}, which reads {@code CALDAV_USERNAME},
 * {@code CALDAV_APP_PASSWORD} and {@code CALDAV_CALENDARS}. The password is an Apple
 * app-specific password, not the Apple ID password, and it stays on the server.
 */
@ConfigurationProperties(prefix = "dashboard.calendar")
public class CalendarProperties {

  /** Apple ID email. */
  private String username = "";

  /** App-specific password from account.apple.com > Sign-In and Security. */
  private String appPassword = "";

  /** Comma-separated calendar names to show. Blank shows every calendar on the account. */
  private String calendars = "";

  /** CalDAV server to start discovery from. */
  private String host = "caldav.icloud.com";

  public String getUsername() {
    return username;
  }

  public void setUsername(String username) {
    this.username = username;
  }

  public String getAppPassword() {
    return appPassword;
  }

  public void setAppPassword(String appPassword) {
    this.appPassword = appPassword;
  }

  public String getCalendars() {
    return calendars;
  }

  public void setCalendars(String calendars) {
    this.calendars = calendars;
  }

  public String getHost() {
    return host;
  }

  public void setHost(String host) {
    this.host = host;
  }

  /** The calendar names to keep, or an empty set for all of them. */
  public Set<String> calendarNames() {
    if (calendars == null || calendars.isBlank()) {
      return Set.of();
    }
    return Arrays.stream(calendars.split(","))
        .map(String::trim)
        .filter(name -> !name.isBlank())
        .collect(Collectors.toSet());
  }

  /** True when both the Apple ID and its app-specific password are set. */
  public boolean isConfigured() {
    return username != null && !username.isBlank() && appPassword != null && !appPassword.isBlank();
  }
}
