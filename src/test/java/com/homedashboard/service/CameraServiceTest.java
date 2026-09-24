package com.homedashboard.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

/** The ffmpeg command and log redaction for camera snapshots. */
class CameraServiceTest {

  @Test
  void plainRtspStreamsKeepCertificateChecksOutOfTheCommand() {
    assertThat(CameraService.ffmpegCommand("rtsp://u:p@10.0.0.1:554/cam/realmonitor?channel=1&subtype=1"))
        .doesNotContain("-tls_verify")
        .contains("-i", "rtsp://u:p@10.0.0.1:554/cam/realmonitor?channel=1&subtype=1");
  }

  @Test
  void rtspsStreamsFromTheNvrSkipTheSelfSignedCertificateCheck() {
    assertThat(CameraService.ffmpegCommand("rtsps://u:p@10.0.0.2:554/cam/realmonitor?channel=2&subtype=1"))
        .containsSubsequence("-tls_verify", "0", "-i");
  }

  @Test
  void passwordsAreHiddenInLogs() {
    assertThat(CameraService.redact("rtsps://admin:secret@10.0.0.2:554/x")).isEqualTo("rtsps://***@10.0.0.2:554/x");
  }
}
