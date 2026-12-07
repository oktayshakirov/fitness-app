import { useEffect, useState } from "react";
import {
  AppState,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useIsFocused } from "expo-router";
import { useEvent } from "expo";
import { useVideoPlayer, VideoView, type VideoPlayer } from "expo-video";
import { Image } from "expo-image";
import { content, mediaBackground } from "../content";
import type { ExerciseView } from "../content/types";
import { colors } from "../theme";
import { Text } from "./Text";
import { s } from "./ui";

let slowMotion = false;
interface Props {
  media: ExerciseView;
  second?: ExerciseView;
  visible: boolean;
  cues?: string[];
  cueTimes?: number[];
  compact?: boolean;
}

function Frame({
  player,
  media,
}: {
  player: VideoPlayer;
  media: ExerciseView;
}) {
  const [shown, setShown] = useState(false);
  return (
    <View style={{ flex: 1, backgroundColor: mediaBackground }}>
      <VideoView
        player={player}
        nativeControls={false}
        contentFit="contain"
        surfaceType="textureView"
        style={StyleSheet.absoluteFill}
        onFirstFrameRender={() => setShown(true)}
      />
      {!shown && (
        <Image
          source={content.resolve(media.poster)}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
        />
      )}
    </View>
  );
}

function Playback({
  media,
  second,
  visible,
  cues,
  cueTimes,
  compact,
  retry,
}: Props & { retry: () => void }) {
  const { width } = useWindowDimensions();
  const focused = useIsFocused();
  const [active, setActive] = useState(AppState.currentState === "active");
  const [paused, setPaused] = useState(false);
  const [slow, setSlow] = useState(slowMotion);
  const [cue, setCue] = useState(cueTimes?.[0] ? -1 : 0);
  const primary = useVideoPlayer(content.resolve(media.video), (p) => {
    p.muted = true;
    p.loop = !second;
    p.timeUpdateEventInterval = second ? 1 / 30 : 0.1;
  });
  const other = useVideoPlayer(
    second ? content.resolve(second.video) : null,
    (p) => {
      p.muted = true;
    },
  );
  const firstStatus = useEvent(primary, "statusChange", {
    status: primary.status,
  }).status;
  const secondStatus = useEvent(other, "statusChange", {
    status: other.status,
  }).status;
  const running =
    visible &&
    active &&
    focused &&
    !paused &&
    firstStatus === "readyToPlay" &&
    (!second || secondStatus === "readyToPlay");
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) =>
      setActive(state === "active"),
    );
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (!running) {
      primary.pause();
      other.pause();
      if (
        second &&
        firstStatus === "readyToPlay" &&
        secondStatus === "readyToPlay"
      )
        other.currentTime = primary.currentTime;
      return;
    }
    const rate = slow ? 0.5 : 1;
    if (second) {
      other.currentTime = primary.currentTime;
      other.playbackRate = rate;
      other.play();
    }
    primary.playbackRate = rate;
    primary.play();
    const end = primary.addListener("playToEnd", () => {
      if (!second) return;
      primary.currentTime = 0;
      other.currentTime = 0;
      other.play();
      primary.play();
    });
    const tick = primary.addListener("timeUpdate", ({ currentTime }) => {
      // Compare native clocks at the same instant, since the event can arrive late.
      if (second) {
        const masterTime = primary.currentTime;
        if (Math.abs(other.currentTime - masterTime) > 1 / 30)
          other.currentTime = masterTime;
      }
      if (!cues?.length || !primary.duration) return;
      const phase = currentTime / primary.duration;
      let index = -1;
      for (let i = 0; i < cues.length; i++) {
        if (phase >= (cueTimes?.[i] ?? i / cues.length)) index = i;
      }
      setCue(index);
    });
    return () => {
      end.remove();
      tick.remove();
      primary.pause();
      other.pause();
    };
  }, [
    primary,
    other,
    running,
    firstStatus,
    secondStatus,
    second,
    slow,
    cues,
    cueTimes,
  ]);
  const stacked = !!second && width < 520;
  const error =
    firstStatus === "error" || (!!second && secondStatus === "error");
  return (
    <View
      style={{
        overflow: "hidden",
        borderRadius: 18,
        backgroundColor: colors.surface2,
      }}
    >
      <View
        style={{
          width: "100%",
          aspectRatio: compact ? 1.65 : second ? (stacked ? 1 : 1.8) : 0.8,
          flexDirection: stacked ? "column" : "row",
          gap: 2,
        }}
      >
        <Frame player={primary} media={media} />
        {second && <Frame player={other} media={second} />}
      </View>
      {!!cues?.length && (
        <View
          style={{
            paddingHorizontal: 14,
            paddingVertical: 6,
            backgroundColor: colors.surface,
          }}
        >
          {/* The horizontal row takes the tallest caption’s natural height at any text size. */}
          <View style={{ overflow: "hidden" }}>
            <View style={{ flexDirection: "row", left: `${-100 * cue}%` }}>
              {cues.map((line, index) => (
                <View key={index} accessibilityElementsHidden={index !== cue}
                  importantForAccessibility={index === cue ? "auto" : "no-hide-descendants"}
                  style={{ width: "100%", flexShrink: 0 }}>
                  <Text style={s.headline}>{line}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "flex-end",
          gap: 16,
          paddingHorizontal: 12,
        }}
      >
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Slow motion"
          accessibilityState={{ checked: slow }}
          onPress={() => {
            slowMotion = !slow;
            setSlow(!slow);
          }}
          style={{ minHeight: 44, justifyContent: "center" }}
        >
          <Text style={{ color: slow ? colors.accentInk : colors.text }}>
            0.5×
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            error ? "Retry video" : paused ? "Play video" : "Pause video"
          }
          onPress={() => (error ? retry() : setPaused(!paused))}
          style={{ minWidth: 48, minHeight: 44, justifyContent: "center" }}
        >
          <Text style={s.headline}>
            {error ? "Retry" : paused ? "Play" : "Pause"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export function ExerciseVideo(props: Props) {
  const [attempt, setAttempt] = useState(0);
  return (
    <Playback
      {...props}
      key={JSON.stringify([
        props.media.video.path,
        props.second?.video.path,
        attempt,
      ])}
      retry={() => setAttempt((n) => n + 1)}
    />
  );
}
