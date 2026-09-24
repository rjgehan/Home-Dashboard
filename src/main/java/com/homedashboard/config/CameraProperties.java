package com.homedashboard.config;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * RTSP cameras for the Cameras page.
 *
 * <p>Bound from {@code dashboard.cameras.*}, which reads {@code DASHBOARD_CAMERAS}: a
 * comma-separated list of {@code Name|rtsp://user:pass@host:554/stream} entries, the same format
 * the Beach dashboard uses. The URLs carry camera passwords, so they stay on the server; the
 * browser only ever sees each camera's name and a slug id.
 */
@ConfigurationProperties(prefix = "dashboard.cameras")
public class CameraProperties {

  private String list = "";

  public String getList() {
    return list;
  }

  public void setList(String list) {
    this.list = list;
  }

  /** The configured cameras, in order. Malformed entries are skipped. */
  public List<Camera> cameras() {
    List<Camera> result = new ArrayList<>();
    if (list == null || list.isBlank()) {
      return result;
    }
    for (String entry : list.split(",")) {
      int sep = entry.indexOf('|');
      if (sep < 0) {
        continue;
      }
      String name = entry.substring(0, sep).trim();
      String url = entry.substring(sep + 1).trim();
      if (!name.isEmpty() && !url.isEmpty()) {
        result.add(new Camera(slug(name), name, url));
      }
    }
    return result;
  }

  private static String slug(String name) {
    String s =
        name.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("^-+|-+$", "");
    return s.isEmpty() ? "camera" : s;
  }

  public record Camera(String id, String name, String rtspUrl) {}
}
