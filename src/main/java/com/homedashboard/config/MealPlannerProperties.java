package com.homedashboard.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * The Meal Planner server that holds the week's meals, the recipes and the grocery list.
 *
 * <p>Bound from {@code dashboard.meals.*}, which reads {@code MEALS_URL}, {@code MEALS_API_KEY}
 * and {@code MEALS_HOUSEHOLD_ID} - the same values the Beach dashboard uses. The API key is an
 * operator credential that can read every household on that server, so it stays here.
 */
@ConfigurationProperties(prefix = "dashboard.meals")
public class MealPlannerProperties {

  /** Base URL of the Meal Planner, e.g. {@code https://meals.example.com}. */
  private String url = "";

  private String apiKey = "";

  /** Which household to show. Blank uses the first one the planner lists. */
  private String householdId = "";

  public String getUrl() {
    return url;
  }

  public void setUrl(String url) {
    this.url = url;
  }

  public String getApiKey() {
    return apiKey;
  }

  public void setApiKey(String apiKey) {
    this.apiKey = apiKey;
  }

  public String getHouseholdId() {
    return householdId;
  }

  public void setHouseholdId(String householdId) {
    this.householdId = householdId;
  }

  /** URL without trailing slashes, so paths can be appended directly. */
  public String normalizedUrl() {
    return url == null ? "" : url.trim().replaceAll("/+$", "");
  }

  public boolean isConfigured() {
    return !normalizedUrl().isBlank() && apiKey != null && !apiKey.isBlank();
  }
}
