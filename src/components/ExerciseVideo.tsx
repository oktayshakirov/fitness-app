import { useCallback, useEffect, useMemo, useState } from "react";
import { AppState, StyleSheet, View, useWindowDimensions } from "react-native";
import { useIsFocused } from "expo-router";
import { useEvent } from "expo";
import { useVideoPlayer, VideoView, type VideoPlayer } from "expo-video";
import { Image } from "expo-image";
import { content, mediaBackground } from "../content";
import type { ExerciseView } from "../content/types";
import { colors } from "../theme";
import { Text } from "./Text";
import { IconButton, s } from "./ui";

let slowMotion = false;
interface Props {
  media: ExerciseView;
  angles?: { label: string; media: ExerciseView }[];
  visible: boolean;
  compact?: boolean;
  title?: string;
  onCompare?: () => void;
}

function Frame({
  media,
  label,
  register,
}: {
  media: ExerciseView;
  label?: string;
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

  return (
    <>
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
      {label && (
        <Text
          style={[s.footnote, { paddingHorizontal: 8, paddingVertical: 4 }]}
        >
          {label}
        </Text>
      )}
    </>
  );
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
  const { width } = useWindowDimensions();
  const focused = useIsFocused();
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
  const clips = angles?.length ? angles : [{ media, label: undefined }];
  const count = clips.length;
  const players = useMemo(() => Object.values(registrations), [registrations]);
  const error = players.some(({ status }) => status === "error");
  const running =
    visible &&
    active &&
    focused &&
    !paused &&
    players.length === count &&
    players.every(({ status }) => status === "readyToPlay");
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) =>
      setActive(state === "active"),
    );
    return () => sub.remove();
  }, []);
  useEffect(() => {
    const [leader, ...followers] = players.map(({ player }) => player);
    if (!running || !leader) return;
    const rate = slow ? 0.5 : 1;
    const start = leader.currentTime;
    for (const player of [leader, ...followers]) {
      player.loop = count === 1;
      player.currentTime = start;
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
  }, [count, players, running, slow]);

  const columns = count === 3 ? 3 : count > 4 ? (width >= 520 ? 4 : 3) : 2;
  return (
    <View
      style={{
        overflow: "hidden",
        borderRadius: 18,
        backgroundColor: colors.surface2,
      }}
    >
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {clips.map((clip) => (
          <View
            key={clip.media.video.path}
            style={{
              width: count === 1 ? "100%" : `${100 / columns}%`,
              aspectRatio: compact ? 1.65 : count === 1 ? 0.8 : 0.72,
              borderWidth: count > 1 ? 1 : 0,
              borderColor: colors.surface2,
            }}
          >
            <Frame {...clip} register={register} />
          </View>
        ))}
      </View>
      <View style={[s.row, { paddingHorizontal: 6, minHeight: 48 }]}>
        <View style={{ flex: 1, paddingLeft: 8 }}>
          {title && <Text style={s.headline}>{title}</Text>}
        </View>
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
        <IconButton
          plain
          name="speedometer-outline"
          label="Slow motion"
          selected={slow}
          color={slow ? colors.accentInk : colors.text}
          onPress={() => {
            slowMotion = !slow;
            setSlow(!slow);
          }}
        />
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
  const paths = props.angles?.map((angle) => angle.media.video.path) ?? [
    props.media.video.path,
  ];
  return (
    <Playback
      {...props}
      key={JSON.stringify([paths, attempt])}
      retry={() => setAttempt((n) => n + 1)}
    />
  );
}
