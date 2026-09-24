package com.homedashboard.service;

import com.homedashboard.config.CameraProperties;
import com.homedashboard.config.CameraProperties.Camera;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Pulls JPEG frames from RTSP cameras with ffmpeg and serves the latest one.
 *
 * <p>Ported from the Beach dashboard: a refreshing snapshot rather than true video, so no
 * long-running transcodes and no media server. ffmpeg must be on the PATH (the Docker image
 * installs it).
 *
 * <p>Unlike Beach, each camera has at most one grab running at a time and requests are answered
 * from the last good frame while the next one loads. A Wi-Fi doorbell can take half a minute to
 * send a keyframe; grabbing on every 2-second poll just stacked up ffmpeg processes that all timed
 * out. Fast cameras still refresh every couple of seconds.
 */
@Service
public class CameraService {

  private static final Logger log = LoggerFactory.getLogger(CameraService.class);
  private static final long SNAPSHOT_CACHE_TTL_MS = 2000;
  // How long a frame keeps being shown while newer ones fail. Past this the tile reads Offline.
  private static final long STALE_AFTER_MS = 90_000;
  // ffmpeg can't produce a frame until the next keyframe; a doorbell's can be 30+ seconds apart.
  private static final long FFMPEG_TIMEOUT_SECONDS = 45;
  // With no frame yet, how long a request waits for the first one before answering Offline.
  private static final long FIRST_FRAME_WAIT_SECONDS = 20;

  private final List<Camera> cameras;
  private final ConcurrentHashMap<String, CachedSnapshot> cache = new ConcurrentHashMap<>();
  private final Map<String, CompletableFuture<byte[]>> inFlight = new HashMap<>();
  private final ExecutorService executor =
      Executors.newCachedThreadPool(
          runnable -> {
            Thread thread = new Thread(runnable, "camera-snapshot");
            thread.setDaemon(true);
            return thread;
          });

  public CameraService(CameraProperties properties) {
    this.cameras = properties.cameras();
  }

  public List<Camera> cameras() {
    return cameras;
  }

  /** The latest frame for the camera, or null if it is unknown or has been offline a while. */
  public byte[] snapshot(String id) {
    Camera camera = cameras.stream().filter(c -> c.id().equals(id)).findFirst().orElse(null);
    if (camera == null) {
      return null;
    }
    CachedSnapshot cached = cache.get(id);
    long age = cached == null ? Long.MAX_VALUE : System.currentTimeMillis() - cached.fetchedAtMs();
    if (age < SNAPSHOT_CACHE_TTL_MS) {
      return cached.jpegBytes();
    }

    CompletableFuture<byte[]> grab = capture(camera);
    if (age < STALE_AFTER_MS) {
      // The fresher frame lands in the cache for the next poll.
      return cached.jpegBytes();
    }
    try {
      return grab.get(FIRST_FRAME_WAIT_SECONDS, TimeUnit.SECONDS);
    } catch (TimeoutException ex) {
      return null;
    } catch (InterruptedException ex) {
      Thread.currentThread().interrupt();
      return null;
    } catch (ExecutionException ex) {
      return null;
    }
  }

  /** Starts a grab for the camera, or joins the one already running. */
  private synchronized CompletableFuture<byte[]> capture(Camera camera) {
    CompletableFuture<byte[]> running = inFlight.get(camera.id());
    if (running != null) {
      return running;
    }
    CompletableFuture<byte[]> grab =
        CompletableFuture.supplyAsync(
            () -> {
              byte[] frame = captureFrame(camera.rtspUrl());
              if (frame != null) {
                cache.put(camera.id(), new CachedSnapshot(frame, System.currentTimeMillis()));
              }
              return frame;
            },
            executor);
    inFlight.put(camera.id(), grab);
    grab.whenComplete((frame, error) -> finished(camera.id(), grab));
    return grab;
  }

  private synchronized void finished(String id, CompletableFuture<byte[]> grab) {
    inFlight.remove(id, grab);
  }

  private byte[] captureFrame(String rtspUrl) {
    Process process = null;
    try {
      ProcessBuilder pb = new ProcessBuilder(ffmpegCommand(rtspUrl));
      pb.redirectError(ProcessBuilder.Redirect.DISCARD);
      process = pb.start();

      ByteArrayOutputStream buffer = new ByteArrayOutputStream();
      Process running = process;
      Thread reader =
          new Thread(
              () -> {
                try (InputStream in = running.getInputStream()) {
                  in.transferTo(buffer);
                } catch (IOException ignored) {
                  // Process was destroyed; the buffer holds whatever arrived.
                }
              });
      reader.setDaemon(true);
      reader.start();

      if (!process.waitFor(FFMPEG_TIMEOUT_SECONDS, TimeUnit.SECONDS)) {
        process.destroyForcibly();
        log.warn("ffmpeg snapshot timed out for {}", redact(rtspUrl));
        return null;
      }
      reader.join(2000);

      if (process.exitValue() != 0 || buffer.size() == 0) {
        log.warn(
            "ffmpeg snapshot failed for {} (exit {}, {} bytes)",
            redact(rtspUrl), process.exitValue(), buffer.size());
        return null;
      }
      return buffer.toByteArray();
    } catch (IOException | InterruptedException ex) {
      if (ex instanceof InterruptedException) {
        Thread.currentThread().interrupt();
      }
      if (process != null) {
        process.destroyForcibly();
      }
      log.warn("Failed to capture snapshot for {}: {}", redact(rtspUrl), ex.toString());
      return null;
    }
  }

  /** Hides the camera password in log lines. */
  static String redact(String rtspUrl) {
    return rtspUrl.replaceAll("://[^@/]+@", "://***@");
  }

  /** The ffmpeg arguments that grab one frame from the stream. */
  static List<String> ffmpegCommand(String rtspUrl) {
    List<String> command = new ArrayList<>(List.of("ffmpeg", "-y"));
    if (rtspUrl.startsWith("rtsps://")) {
      // Newer Dahua NVR firmware only serves RTSP over TLS, with a self-signed certificate that
      // can't be verified. It's a device on the home LAN, so skip the check.
      command.addAll(List.of("-tls_verify", "0"));
    }
    command.addAll(
        List.of(
            "-rtsp_transport", "tcp",
            "-timeout", "5000000",
            "-i", rtspUrl,
            "-frames:v", "1",
            "-q:v", "4",
            "-update", "1",
            "-f", "image2", "-"));
    return command;
  }

  private record CachedSnapshot(byte[] jpegBytes, long fetchedAtMs) {}
}
