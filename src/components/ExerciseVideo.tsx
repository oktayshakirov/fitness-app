import { useCallback, useEffect, useMemo, useState } from "react";
import { AppState, Pressable, StyleSheet, View, useWindowDimensions, type ViewStyle } from "react-native";
import { useIsFocused } from "expo-router";
import { useEvent } from "expo";
import { useVideoPlayer, VideoView, type VideoPlayer } from "expo-video";
import { Image } from "expo-image";
import { content, mediaBackground } from "../content";
import { twoAngleFraming } from "../content/compare-framing";
import type { ExerciseView } from "../content/types";
import { palettes } from "../palettes";
import { colors } from "../theme";
import { Text } from "./Text";
import { IconButton, s } from "./ui";
import { PressableScale } from "./motion";

let slowMotion = false;
const angleBorder = 1.5;
type Framing = NonNullable<ReturnType<typeof twoAngleFraming>>["frames"][number];
type Clip = { media: ExerciseView; label?: string; onPress?: () => void };

interface Props {
  media: ExerciseView;
  angles?: Clip[];
  visible: boolean;
  compact?: boolean;
  title?: string;
  onCompare?: () => void;
}

function Frame({
  media,
  label,
  framing,
  labelHeight,
  register,
}: {
  media: ExerciseView;
  label?: string;
  framing?: Framing;
  labelHeight: number;
  register: (
    path: string,
    player: VideoPlayer | null,
    status?: VideoPlayer["status"],
  ) => void;
}) {
  const [shown, setShown] = useState(false);
  const player = useVideoPlayer(content.resolve(media.video), (p) => {
    p.muted = true;
  });
  const { status } = useEvent(player, "statusChange", {
    status: player.status,
  });
  useEffect(() => {
    register(media.video.path, player, status);
  }, [media.video.path, player, status, register]);
  useEffect(
    () => () => register(media.video.path, null),
    [media.video.path, register],
  );

  const mediaStyle = framing ? { position: "absolute" as const, ...framing } : StyleSheet.absoluteFill;
  return (
    <>
      {label && framing && (
        <View style={{ height: labelHeight, justifyContent: "center", paddingHorizontal: 10, backgroundColor: colors.surface2 }}>
          <Text numberOfLines={1} maxFontSizeMultiplier={1.6} style={s.footnote}>{label}</Text>
        </View>
      )}
      <View style={{ flex: 1, overflow: "hidden", backgroundColor: mediaBackground }}>
        <VideoView
          player={player}
          nativeControls={false}
          contentFit="contain"
          surfaceType="textureView"
          style={mediaStyle}
          onFirstFrameRender={() => setShown(true)}
        />
        {!shown && (
          <Image
            source={content.resolve(media.poster)}
            style={mediaStyle}
            contentFit="contain"
          />
        )}
      </View>
      {label && !framing && (
        <Text numberOfLines={1} style={[s.footnote, styles.angleLabel]}>
          {label}
        </Text>
      )}
    </>
  );
}

function tilePosition(index: number, count: number, stacked?: boolean): ViewStyle {
  if (count === 1) return StyleSheet.absoluteFill;
  if (stacked) return { left: 0, right: 0, top: index === 0 ? 0 : "50%", height: "50%" };
  if (count === 3)
    return index === 0
      ? { left: 0, top: 0, bottom: 0, width: "63%" }
      : { left: "63%", right: 0, top: index === 1 ? 0 : "50%", height: "50%" };
  const columns = count <= 4 ? 2 : 3;
  const rows = Math.ceil(count / columns);
  return {
    left: `${100 * (index % columns) / columns}%`,
    top: `${100 * Math.floor(index / columns) / rows}%`,
    width: `${100 / columns}%`,
    height: `${100 / rows}%`,
  };
}

type Registration = { player: VideoPlayer; status: VideoPlayer["status"] };

function Playback({
  media,
  angles,
  visible,
  compact,
  title,
  onCompare,
  retry,
}: Props & { retry: () => void }) {
  const focused = useIsFocused();
  const { fontScale } = useWindowDimensions();
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const [active, setActive] = useState(AppState.currentState === "active");
  const [paused, setPaused] = useState(false);
  const [slow, setSlow] = useState(slowMotion);
  const [registrations, setRegistrations] = useState<
    Record<string, Registration>
  >({});
  const register = useCallback(
    (
      path: string,
      player: VideoPlayer | null,
      status?: VideoPlayer["status"],
    ) => {
      setRegistrations((previous) => {
        if (player && status)
          return { ...previous, [path]: { player, status } };
        const next = { ...previous };
        delete next[path];
        return next;
      });
    },
    [],
  );
  const clips: Clip[] = angles?.length ? angles : [{ media }];
  const count = clips.length;
  const labelHeight = Math.max(26, Math.ceil(16 * Math.min(fontScale, 1.6)) + 8);
  const framing = twoAngleFraming(clips.map((clip) => clip.media), stage.width, stage.height, labelHeight, angleBorder);
  const players = useMemo(() => Object.values(registrations), [registrations]);
  const error = players.some(({ status }) => status === "error");
  const ready = players.length === count && players.every(({ status }) => status === "readyToPlay");
  const running = visible && active && focused && !paused && ready;
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) =>
      setActive(state === "active"),
    );
    return () => sub.remove();
  }, []);
  useEffect(() => {
    const [leader, ...followers] = players.map(({ player }) => player);
    if (!ready || !leader) return;
    const start = leader.currentTime;
    for (const follower of followers) follower.currentTime = start;
    if (!running) return;
    const rate = slow ? 0.5 : 1;
    for (const player of [leader, ...followers]) {
      player.loop = count === 1;
      player.playbackRate = rate;
      player.play();
    }
    const end = leader.addListener("playToEnd", () => {
      if (count === 1) return;
      for (const { player } of players) {
        player.currentTime = 0;
        player.play();
      }
    });
    const timer =
      count > 1
        ? setInterval(() => {
            const current = leader.currentTime;
            for (const follower of followers) {
              if (Math.abs(follower.currentTime - current) > 0.08)
                follower.currentTime = current;
            }
          }, 140)
        : undefined;
    return () => {
      end.remove();
      clearInterval(timer);
      for (const { player } of players) {
        try {
          player.pause();
        } catch {
          /* The native view was already released. */
        }
      }
    };
  }, [count, players, ready, running, slow]);

  return (
    <View
      style={{
        overflow: "hidden",
        borderRadius: 18,
        backgroundColor: colors.surface2,
      }}
    >
      <View
        style={{ aspectRatio: compact ? 1.65 : 0.8 }}
        onLayout={({ nativeEvent: { layout } }) => setStage(layout)}
      >
        {clips.map((clip, index) => (
          <Pressable
            key={clip.media.video.path}
            accessible={!!clip.onPress}
            accessibilityRole={clip.onPress ? "button" : undefined}
            accessibilityLabel={clip.onPress ? `${clip.label} view` : undefined}
            accessibilityHint={clip.onPress ? "Show this angle on its own" : undefined}
            disabled={!clip.onPress}
            onPress={clip.onPress}
            style={[
              styles.tile,
              tilePosition(index, count, framing?.stacked),
              count > 1 && { borderWidth: angleBorder, borderColor: colors.surface2 },
            ]}
          >
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <Frame
                media={clip.media}
                label={clip.label}
                framing={framing?.frames[index]}
                labelHeight={labelHeight}
                register={register}
              />
            </View>
          </Pressable>
        ))}
      </View>
      <View style={[s.row, { paddingHorizontal: 6, minHeight: 48 }]}>
        {onCompare && (
          <IconButton
            plain
            name={angles ? "square-outline" : "grid-outline"}
            label={angles ? "Show single angle" : "Compare angles"}
            selected={!!angles}
            color={angles ? colors.accentInk : colors.text}
            onPress={onCompare}
          />
        )}
        <View style={{ flex: 1, paddingLeft: 8 }}>
          {title && <Text style={s.headline}>{title}</Text>}
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Playback speed"
          accessibilityValue={{ text: slow ? "0.5x" : "1x" }}
          accessibilityHint={slow ? "Play at normal speed" : "Play at half speed"}
          hitSlop={4}
          scaleTo={0.88}
          style={[s.icon, { width: 48, backgroundColor: "transparent" }]}
          onPress={() => {
            slowMotion = !slow;
            setSlow(!slow);
          }}
        >
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.6}
            style={[s.subhead, { color: slow ? colors.accentInk : colors.text, fontVariant: ["tabular-nums"] }]}
          >
            {slow ? "0.5x" : "1x"}
          </Text>
        </PressableScale>
        <IconButton
          plain
          name={error ? "refresh" : paused ? "play" : "pause"}
          label={error ? "Retry video" : paused ? "Play video" : "Pause video"}
          onPress={() => (error ? retry() : setPaused(!paused))}
        />
      </View>
    </View>
  );
}

export function ExerciseVideo(props: Props) {
  const [attempt, setAttempt] = useState(0);
  // Opening the comparison keeps the current clip's player and pause state.
  const path = props.media.video.path;
  return (
    <Playback
      {...props}
      key={JSON.stringify([path, attempt])}
      retry={() => setAttempt((n) => n + 1)}
    />
  );
}

const styles = StyleSheet.create({
  tile: { position: "absolute", overflow: "hidden" },
  angleLabel: {
    position: "absolute",
    top: 8,
    left: 8,
    maxWidth: "90%",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: palettes.dark.surface,
    color: palettes.dark.text,
  },
});
