import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState, Alert, Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Icon } from "../../src/components/Icon";
import * as Haptics from "expo-haptics";
import { Text } from "../../src/components/Text";
import {
  Screen,
  Heading,
  IconCircle,
  Segmented,
  SectionTitle,
  s,
} from "../../src/components/ui";
import Animated, { FadeIn, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { HomeSearchLog } from "../../src/components/HomeSearchLog";
import { BodyMapFigure } from "../../src/components/BodyMapFigure";
import { bodyMapTurn } from "../../src/components/bodyMapSkin";
import { PressableScale, motion } from "../../src/components/motion";
import { Avatar } from "../../src/components/Avatar";
import { bodyFor, content, coverFor, exercises, label, mediaBackground } from "../../src/content";
import { muscleIds, type Muscle } from "../../src/content/types";
import { MuscleIcon } from "../../src/components/MuscleIcon";
import { maybeShowPaywall, showPaywall, useIsPro } from "../../src/pro/pro";
import { canAddRoutine, routineLimits } from "../../src/storage/routines";
import { useEntries, useRoutines, useSettings } from "../../src/storage/store";
import { doneOn } from "../../src/storage/routines";
import { suggestExercises } from "../../src/recovery/suggest";
import { Image } from "expo-image";
import { dayKey, dayLabel, streaks, weekDays } from "../../src/storage/calendar";
import { plural } from "../../src/storage/format";
import { lastMuscleLog, recovery } from "../../src/recovery/engine";
import { readyIn, stateColors, stateNames } from "../../src/recovery/labels";
import { colors, tabBarSpace, useScheme } from "../../src/theme";
export { ScreenError as ErrorBoundary } from "../../src/components/ErrorScreen";
const counts = Object.fromEntries(
  muscleIds.map((m) => [
    m,
    exercises.filter((e) => [...e.primary, ...e.secondary].includes(m)).length,
  ]),
) as Record<Muscle, number>;
function trainingDayText(timestamp: number, now: number) {
  const date = new Date(timestamp);
  const today = new Date(now);
  const day = dayLabel(date, today);
  if (day === "Today" || day === "Yesterday") return day.toLowerCase();
  if (date.getFullYear() === today.getFullYear()) return `on ${day}`;
  return `on ${date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
}

function WeekStrip({ days, today }: { days: { key: string; initial: string; active: boolean }[]; today: string }) {
  return (
    <View style={[s.row, { gap: 4 }]}>
      {days.map(({ key, initial, active }) => (
        <View key={key} style={{ flex: 1, gap: 3 }}>
          <View
            style={{
              height: 5,
              borderRadius: 3,
              backgroundColor: active ? colors.accentInk : key > today ? colors.surface2 : colors.surface3,
              borderWidth: key === today && !active ? 1 : 0,
              borderColor: colors.accentInk,
            }}
          />
          <Text
            numberOfLines={1}
            style={[
              s.caption,
              { textAlign: "center" },
              key === today && { color: colors.accentInk, fontWeight: "700" },
            ]}
          >
            {initial}
          </Text>
        </View>
      ))}
    </View>
  );
}
export default function Home() {
  useScheme();
  const { model, recoverySpeed, weeklyGoal, favorites, units } = useSettings();
  const routines = useRoutines();
  const isPro = useIsPro();
  const entries = useEntries();
  const [now, setNow] = useState(Date.now());
  const [side, setSide] = useState<"front" | "back">("front");
  const [focused, setFocused] = useState<Muscle>();
  const { height, width, fontScale } = useWindowDimensions();
  const stackProgress = width < 360 || fontScale > 1.25;
  useEffect(() => setNow(Date.now()), [entries]);
  useFocusEffect(
    useCallback(() => {
      setNow(Date.now());
      const timer = setInterval(() => setNow(Date.now()), 60000);
      const subscription = AppState.addEventListener("change", (state) => {
        if (state === "active") setNow(Date.now());
      });
      return () => {
        clearInterval(timer);
        subscription.remove();
      };
    }, []),
  );
  const status = useMemo(() => recovery(entries, now, recoverySpeed), [entries, now, recoverySpeed]);
  // Muscles that need rest first (most fatigued on top), then the rest in body order.
  const muscles = useMemo(
    () =>
      [...muscleIds].sort(
        (a, b) =>
          Number(status[b].state !== "ready") - Number(status[a].state !== "ready") ||
          status[b].fatigue - status[a].fatigue,
      ),
    [status],
  );
  const resting = muscles.filter((m) => status[m].state !== "ready");
  const readyShare = Math.round(((muscleIds.length - resting.length) / muscleIds.length) * 100);
  const stats = streaks(entries, new Date(now));
  // Training days this week (several exercises in one session are one day).
  const today = dayKey(now);
  const trained = new Set(entries.filter((e) => e.timestamp <= now).map((e) => dayKey(e.timestamp)));
  const week = weekDays(new Date(now)).map((d) => ({
    key: dayKey(d),
    name: d.toLocaleDateString(undefined, { weekday: "long" }),
    initial: d.toLocaleDateString(undefined, { weekday: "narrow" }),
    active: trained.has(dayKey(d)),
  }));
  const thisWeek = week.filter((d) => d.active);
  // Now and then, after a few training days, Home offers Pro once the screen has settled.
  const trainingDays = useRef(trained.size);
  trainingDays.current = trained.size;
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => void maybeShowPaywall(trainingDays.current), 1500);
      return () => clearTimeout(timer);
    }, []),
  );
  const goalMet = thisWeek.length >= weeklyGoal;
  // Exercises for fully recovered muscles, rested longest first.
  const suggestions = useMemo(
    () => suggestExercises(exercises, status, entries, favorites),
    [status, entries, favorites],
  );
  const body = bodyFor(model);
  const figure = body?.[side];
  const lastTraining = focused ? lastMuscleLog(entries, focused, now) : undefined;
  const tints = Object.fromEntries(
    muscleIds.filter((m) => status[m].state !== "ready").map((m) => [m, stateColors[status[m].state]]),
  );
  // The body-map hint fades once a muscle is picked and comes back when the selection clears.
  const hintStyle = useAnimatedStyle(
    () => ({ opacity: withTiming(focused ? 0 : 1, { duration: motion.fast }) }),
    [focused],
  );
  function select(muscle: Muscle | undefined) {
    if (!muscle && !focused) return;
    void Haptics.selectionAsync();
    // Tapping the selected muscle again, or outside the body, clears the selection.
    setFocused(muscle === focused ? undefined : muscle);
  }
  function addRoutine() {
    if (canAddRoutine(routines.length, isPro)) {
      router.push("/routine/edit");
      return;
    }
    Alert.alert(
      "Unlimited routines with Pro",
      `The free plan includes ${routineLimits.freeRoutines} routines. Pro removes the limit and ads, and adds the home screen widget and common mistakes for every exercise.`,
      [
        { text: "Not now", style: "cancel" },
        { text: "See Pro", onPress: () => void showPaywall() },
      ],
    );
  }
  const open = (muscle?: Muscle) =>
    router.push({ pathname: "/(tabs)/exercises", params: { muscle: muscle ?? "", at: String(Date.now()) } });
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[{ paddingBottom: tabBarSpace, gap: 14 }, s.column]}
        automaticallyAdjustKeyboardInsets
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        <Heading
          title="Muscle Pal"
          action={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              onPress={() => router.navigate("/(tabs)/profile")}
            >
              <Avatar model={model} size={44} />
            </Pressable>
          }
        />
        <HomeSearchLog model={model} units={units} />
        <View style={{ paddingHorizontal: 20, gap: 14 }}>
          <PressableScale
            testID="home-training-progress"
            accessibilityRole="button"
            accessibilityLabel={[
              "Training progress.",
              `${plural(stats.current, "day")} streak.`,
              stats.longest ? `Best streak ${plural(stats.longest, "day")}.` : "Log today to start a streak.",
              `This week, ${thisWeek.length} of ${weeklyGoal} days.`,
              goalMet ? "Weekly goal reached." : "",
              thisWeek.length ? `Trained ${thisWeek.map((day) => day.name).join(", ")}.` : "",
            ].filter(Boolean).join(" ")}
            accessibilityHint="Opens History"
            onPress={() => router.navigate("/(tabs)/history")}
            style={[s.card, s.row, { padding: 14, gap: 10 }]}
          >
            <View style={[!stackProgress && s.row, { flex: 1, gap: 12 }]}>
              <View style={[s.row, { gap: 8, flexShrink: 0 }]}>
                <IconCircle name="flame" size={32} dim={!stats.current} />
                <View>
                  <Text style={s.caption}>Day streak</Text>
                  <Text style={s.headline}>{plural(stats.current, "day")}</Text>
                </View>
              </View>
              <View style={[
                { minWidth: 0, gap: 4, borderColor: colors.separator },
                stackProgress
                  ? { borderTopWidth: 1, paddingTop: 10 }
                  : { flex: 1, borderLeftWidth: 1, paddingLeft: 12 },
              ]}>
                <View style={[s.row, { justifyContent: "space-between", flexWrap: "wrap", columnGap: 6 }]}>
                  <Text style={s.caption}>This week</Text>
                  <Text style={[s.caption, { color: goalMet ? colors.accentInk : colors.text }]}>
                    {thisWeek.length} of {weeklyGoal} days
                  </Text>
                </View>
                <WeekStrip days={week} today={today} />
              </View>
            </View>
            <Icon name="chevron-forward" size={16} color={colors.tertiary} />
          </PressableScale>
          <SectionTitle
            title="Routines"
            action={routines.length ? "New" : undefined}
            onAction={addRoutine}
          />
          {routines.length ? (
            <View style={[s.card, { padding: 0, overflow: "hidden" }]}>
              {routines.map((r, i) => {
                const total = r.exercises.filter((x) => exercises.some((e) => e.id === x)).length;
                const done = doneOn(r, entries, today).size;
                const complete = total > 0 && done >= total;
                return (
                  <Pressable
                    key={r.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${r.name}, ${plural(total, "exercise")}, ${done} done today`}
                    onPress={() => router.push({ pathname: "/routine/[id]", params: { id: r.id } })}
                    style={({ pressed }) => ({ backgroundColor: pressed ? colors.surface2 : "transparent" })}
                  >
                    {i > 0 && <View style={{ height: 1, backgroundColor: colors.separator, marginLeft: 66 }} />}
                    <View style={[s.row, { minHeight: 64, paddingHorizontal: 16, gap: 14 }]}>
                      <IconCircle name={complete ? "checkmark" : "list"} size={36} dim={!complete} />
                      <View style={{ flex: 1 }}>
                        <Text style={s.headline}>{r.name}</Text>
                        <Text style={s.footnote}>
                          {plural(total, "exercise")}
                          {done ? ` · ${done} done today` : ""}
                        </Text>
                      </View>
                      <Icon name="chevron-forward" size={18} color={colors.tertiary} />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Create a routine"
              onPress={addRoutine}
              style={[s.card, s.row, { minHeight: 54, paddingHorizontal: 14, paddingVertical: 8, gap: 10 }]}
            >
              <IconCircle name="add" size={32} dim />
              <Text style={[s.headline, { flex: 1 }]}>Create a routine</Text>
              <Icon name="chevron-forward" size={16} color={colors.tertiary} />
            </PressableScale>
          )}
          <SectionTitle
            title="Muscle readiness"
            action="About recovery"
            onAction={() => Alert.alert(
              "Recovery estimates",
              "Logs add estimated muscle fatigue. Done-only counts as half a session; 30 total reps reaches the per-entry cap. Primary muscles count fully, secondary muscles half. Fatigue fades over 48–72 hours, depending on the muscle. Weight does not affect this estimate. These are estimates, not medical advice.",
            )}
          />
          {figure && (
            <View style={[s.card, { padding: 14 }]}>
              <View style={{ alignSelf: "center", width: 200 }}>
                <Segmented
                  label="Body side"
                  value={side}
                  onChange={(next) => {
                    setFocused(undefined);
                    setSide(next);
                  }}
                  options={[
                    { value: "front", title: "Front", accessibilityLabel: "Front body map" },
                    { value: "back", title: "Back", accessibilityLabel: "Back body map" },
                  ]}
                />
              </View>
              {/* Keeps its space while hidden, so the body never shifts under the finger that tapped it. */}
              <Animated.View
                style={hintStyle}
                pointerEvents="none"
                accessibilityElementsHidden={!!focused}
                importantForAccessibility={focused ? "no-hide-descendants" : "auto"}
              >
                <Text style={[s.footnote, { textAlign: "center", marginTop: 10 }]}>
                  Tap a muscle to see its exercises
                </Text>
              </Animated.View>
              <BodyMapFigure
                key={model}
                side={side}
                turn={bodyMapTurn(body)}
                view={figure}
                tints={tints}
                focused={focused}
                onPressMuscle={select}
                accessibilityLabel={`${label(side)} body${focused ? `, ${label(focused)} selected` : ""}`}
                style={{ height: Math.min(height * 0.35, 380), marginTop: 6 }}
              />
              <View style={[s.row, { justifyContent: "center", flexWrap: "wrap", gap: 12, marginTop: 6 }]}>
                {(["trained", "recovering", "almost", "ready"] as const).map((state) => (
                  <View key={state} style={[s.row, { gap: 5 }]}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: stateColors[state] }} />
                    <Text style={s.caption}>{stateNames[state]}</Text>
                  </View>
                ))}
              </View>
              {focused ? (
                <Animated.View key={focused} entering={FadeIn.duration(motion.fast)}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => open(focused)}
                    style={({ pressed }) => ({
                      marginTop: 14,
                      padding: 12,
                      gap: 8,
                      borderRadius: 18,
                      backgroundColor: pressed ? colors.surface3 : colors.surface2,
                    })}
                  >
                    <View style={s.row}>
                      <MuscleIcon
                        muscle={focused}
                        size={44}
                        ring={colors.surface2}
                        badge={{ color: stateColors[status[focused].state] }}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={s.headline}>{label(focused)}</Text>
                        <Text style={s.footnote}>
                          {stateNames[status[focused].state]}
                          {status[focused].readyInHours ? ` · ${readyIn(status[focused].readyInHours)}` : ""}
                        </Text>
                      </View>
                      <Text style={[s.subhead, { color: colors.accentInk }]}>{counts[focused]} exercises</Text>
                      <Icon name="chevron-forward" size={18} color={colors.accentInk} />
                    </View>
                    {lastTraining && (
                      <Text style={s.footnote}>
                        Last trained {trainingDayText(lastTraining.timestamp, now)} · {lastTraining.exerciseName}
                      </Text>
                    )}
                  </Pressable>
                </Animated.View>
              ) : null}
            </View>
          )}
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={entries.length ? `${readyShare}% of muscles ready. Open exercises.` : "Muscle readiness. Log a lift to start tracking. Open exercises."}
            onPress={() => open()}
            style={[s.row, { backgroundColor: colors.surface, borderRadius: 16, padding: 14, gap: 12 }]}
          >
            <Icon name="pulse" size={22} color={colors.ready} />
            <View style={{ flex: 1 }}>
              <Text style={s.headline}>Recovery estimate</Text>
              <Text style={s.footnote}>{!entries.length ? "Log a lift to start tracking" : resting.length ? `Resting: ${resting.slice(0, 3).map(label).join(", ")}${resting.length > 3 ? ` +${resting.length - 3}` : ""}` : "All muscle groups ready"}</Text>
            </View>
            {entries.length > 0 && <Text style={[s.headline, { color: colors.ready }]}>{readyShare}%</Text>}
            <Icon name="chevron-forward" size={16} color={colors.secondary} />
          </PressableScale>
          {suggestions.length > 0 && (
            <>
              <SectionTitle title="Ready to train" />
              <View style={[s.card, { padding: 0, overflow: "hidden" }]}>
                {suggestions.map(({ exercise, muscle, lastTrained }, i) => {
                  const rested = lastTrained
                    ? `rested ${plural(Math.max(1, Math.floor((now - lastTrained) / 86_400_000)), "day")}`
                    : "not trained yet";
                  return (
                    <Pressable
                      key={exercise.id}
                      accessibilityRole="button"
                      accessibilityLabel={`${exercise.name}, for ${label(muscle)}, ${rested}`}
                      onPress={() => router.push({ pathname: "/exercise/[id]", params: { id: exercise.id } })}
                      style={({ pressed }) => ({ backgroundColor: pressed ? colors.surface2 : "transparent" })}
                    >
                      {i > 0 && <View style={{ height: 1, backgroundColor: colors.separator, marginLeft: 72 }} />}
                      <View style={[s.row, { minHeight: 72, paddingHorizontal: 12, gap: 12 }]}>
                        <Image
                          source={content.resolve(coverFor(exercise, model).poster)}
                          contentFit="contain"
                          style={{ width: 44, height: 55, borderRadius: 12, backgroundColor: mediaBackground }}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={s.headline}>{exercise.name}</Text>
                          <Text style={s.footnote}>
                            {label(muscle)} · {rested}
                          </Text>
                        </View>
                        <Icon name="chevron-forward" size={18} color={colors.tertiary} />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
          <SectionTitle title="Muscles" action="All exercises" onAction={() => open()} />
          <View style={[s.card, { padding: 0, overflow: "hidden" }]}>
            {muscles.map((item, index) => {
              const { state, readyInHours } = status[item];
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityLabel={`${label(item)}, ${stateNames[state]}, ${counts[item]} exercises`}
                  onPress={() => open(item)}
                  style={({ pressed }) => ({ backgroundColor: pressed ? colors.surface2 : "transparent" })}
                >
                  {index > 0 && <View style={{ height: 1, backgroundColor: colors.separator, marginLeft: 82 }} />}
                  <View style={[s.row, { minHeight: 76, paddingHorizontal: 16, gap: 14 }]}>
                    <MuscleIcon
                      muscle={item}
                      size={52}
                      badge={{
                        color: stateColors[state],
                        icon: state === "ready" ? "checkmark" : state === "trained" ? "flame" : "hourglass-outline",
                      }}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={s.headline}>{label(item)}</Text>
                      <Text style={[s.footnote, state !== "ready" && { color: stateColors[state] }]}>
                        {stateNames[state]}
                        {readyInHours ? ` · ${readyIn(readyInHours)}` : ""}
                      </Text>
                    </View>
                    {counts[item] > 0 && (
                      <View style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, backgroundColor: colors.surface2 }}>
                        <Text style={s.caption}>{counts[item]}</Text>
                      </View>
                    )}
                    <Icon name="chevron-forward" size={18} color={colors.tertiary} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}
