import { useState } from "react";
import { Keyboard, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { content, coverFor, equipmentSummary, filterCatalog, mediaBackground } from "../content";
import type { Exercise, Model } from "../content/types";
import type { Units } from "../storage/preferences";
import { parseHomeInput } from "../storage/quick-log";
import { weightText } from "../storage/units";
import { colors } from "../theme";
import { Icon } from "./Icon";
import { Text, TextInput } from "./Text";
import { Button, IconButton, PillButton, SectionTitle, s } from "./ui";

const pageSize = 4;

export function HomeSearchLog({ model, units }: { model: Model; units: Units }) {
  const [input, setInput] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const { query, draft, invalid } = parseHomeInput(input, units);
  const matches = query ? filterCatalog({ query }) : [];
  const exactMatch = matches.find((exercise) => exercise.name.toLowerCase() === query.toLowerCase());
  const results = exactMatch ? [exactMatch, ...matches.filter((exercise) => exercise !== exactMatch)] : matches;
  const example = units === "kg" ? "60 kg" : "135 lb";

  function updateInput(text: string) {
    setInput(text);
    setLimit(pageSize);
  }

  function log(exercise: Exercise) {
    Keyboard.dismiss();
    router.push({
      pathname: "/log",
      params: {
        exerciseId: exercise.id,
        mode: "sets",
        ...(draft && {
          setCount: String(draft.count),
          reps: String(draft.reps),
          ...(draft.weightKg !== undefined && { weightKg: String(draft.weightKg) }),
        }),
      },
    });
  }

  return (
    <View style={{ paddingHorizontal: 20, gap: 8 }}>
      <SectionTitle title="Find or log an exercise" />
      <View style={[
        s.row,
        {
          gap: 10,
          paddingHorizontal: 12,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: colors.accentDim,
          backgroundColor: colors.surface,
        },
      ]}>
        <Icon name="search-outline" size={21} color={colors.accentInk} />
        <TextInput
          testID="home-exercise-input"
          accessibilityLabel="Search exercises or type a set"
          placeholder="Exercise name or set"
          placeholderTextColor={colors.secondary}
          value={input}
          onChangeText={updateInput}
          autoCorrect={false}
          autoCapitalize="none"
          maxLength={140}
          submitBehavior="blurAndSubmit"
          returnKeyType="search"
          style={[s.text, { flex: 1, minHeight: 52 }]}
        />
        {!!input && <IconButton name="close" label="Clear Home search" plain onPress={() => updateInput("")} />}
      </View>
      {!input.trim() && <Text style={s.footnote}>Try “bench press, 3 × 8 at {example}”.</Text>}
      {!!invalid && <Text style={s.footnote}>Use sets × reps, such as 3 × 8 at {example}.</Text>}
      {draft && (
        <Text style={[s.footnote, { color: colors.accentInk }]}>
          {draft.count} {draft.count === 1 ? "set" : "sets"} × {draft.reps} reps
          {draft.weightKg === undefined ? " · Enter weight in the log" : ` · ${weightText(draft.weightKg, units)} ${units}`}
        </Text>
      )}
      {!!query && !results.length && <Text style={s.footnote}>No exercises found.</Text>}
      {results.slice(0, limit).map((exercise) => (
        <View key={exercise.id} style={[s.card, { padding: 12, gap: 10 }]}>
          <View style={[s.row, { gap: 12 }]}>
            <Image
              source={content.resolve(coverFor(exercise, model).poster)}
              contentFit="contain"
              accessible={false}
              style={{ width: 44, height: 55, borderRadius: 10, backgroundColor: mediaBackground }}
            />
            <View style={{ flex: 1 }}>
              <Text style={s.headline}>{exercise.name}</Text>
              <Text style={s.footnote}>{equipmentSummary(exercise)}</Text>
            </View>
          </View>
          <View style={[s.row, { flexWrap: "wrap", gap: 8 }]}>
            <PillButton title="View form" label={`View form for ${exercise.name}`} onPress={() => {
              Keyboard.dismiss();
              router.push({ pathname: "/exercise/[id]", params: { id: exercise.id } });
            }} />
            {!invalid && (
              <PillButton title={draft ? "Review sets" : "Log set"} label={`${draft ? "Review sets" : "Log set"} for ${exercise.name}`} onPress={() => log(exercise)} />
            )}
          </View>
        </View>
      ))}
      {results.length > limit && <Button secondary title="Show more exercises" onPress={() => setLimit(limit + pageSize)} />}
    </View>
  );
}
