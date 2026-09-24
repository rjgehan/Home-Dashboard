package com.homedashboard.web;

import com.homedashboard.service.CalendarService;
import java.util.List;
import java.util.Map;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The family calendar from iCloud. Answers 503 when CalDAV isn't configured, which tells
 * {@code app.js} to fall back to the Home Assistant calendar entity instead.
 */
@RestController
@RequestMapping("/api/dashboard")
public class CalendarController {

  private final CalendarService calendarService;

  public CalendarController(CalendarService calendarService) {
    this.calendarService = calendarService;
  }

  @GetMapping("/calendar")
  public ResponseEntity<?> events() {
    if (!calendarService.isConfigured()) {
      return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
          .body(Map.of("error", "calendar_not_configured",
              "message", "Set CALDAV_USERNAME and CALDAV_APP_PASSWORD."));
    }
    List<CalendarService.CalEvent> events = calendarService.events();
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(events);
  }
}
