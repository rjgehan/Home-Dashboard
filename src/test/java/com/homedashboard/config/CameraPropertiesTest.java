package com.homedashboard.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.homedashboard.config.CameraProperties.Camera;
import java.util.List;
import org.junit.jupiter.api.Test;

/** The DASHBOARD_CAMERAS format, shared with the Beach dashboard's APP_CAMERAS. */
class CameraPropertiesTest {

  private static List<Camera> parse(String list) {
    CameraProperties properties = new CameraProperties();
    properties.setList(list);
    return properties.cameras();
  }

  @Test
  void parsesFourCamerasInOrder() {
    List<Camera> cameras =
        parse("Front Door|rtsp://u:p@10.0.0.1/s1, Driveway|rtsp://u:p@10.0.0.2/s1,"
            + "Back Yard|rtsp://u:p@10.0.0.3/s1,Garage|rtsp://u:p@10.0.0.4/s1");

    assertThat(cameras).extracting(Camera::name)
        .containsExactly("Front Door", "Driveway", "Back Yard", "Garage");
    assertThat(cameras).extracting(Camera::id)
        .containsExactly("front-door", "driveway", "back-yard", "garage");
    assertThat(cameras.get(1).rtspUrl()).isEqualTo("rtsp://u:p@10.0.0.2/s1");
  }

  @Test
  void blankOrMalformedEntriesAreSkipped() {
    assertThat(parse("")).isEmpty();
    assertThat(parse(null)).isEmpty();
    assertThat(parse("No separator here,|rtsp://missing-name,Porch|rtsp://u:p@10.0.0.5/s1"))
        .extracting(Camera::name)
        .containsExactly("Porch");
  }
}
