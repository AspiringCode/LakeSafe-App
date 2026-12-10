import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Body, Screen, TabHeader } from '../components/ui';
import { C, MIN_TOUCH, radius, space, type } from '../theme';
import { PROGRAMS } from '../content';
import { openLink } from '../utils/openLink';

export default function ProgramsScreen({ route }) {
  const focused = useIsFocused();
  const [open, setOpen] = useState(null);
  const scrollRef = useRef(null);
  const listY = useRef(null);
  const positions = useRef({});
  const committedOpen = useRef(null);
  const laidOut = useRef(null);
  const pending = useRef(null);
  const frame = useRef(null);
  const { programId, nonce } = route.params || {};

  const scheduleReveal = useCallback(() => {
    if (!pending.current || frame.current != null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const request = pending.current;
      if (!request || laidOut.current !== committedOpen.current || laidOut.current?.id !== request.id || listY.current == null) return;
      const y = positions.current[request.id];
      if (y == null || !scrollRef.current) return;
      scrollRef.current.scrollTo({ y: Math.max(0, listY.current + y - space.md), animated: false });
      pending.current = null;
    });
  }, []);

  useLayoutEffect(() => {
    committedOpen.current = open;
    scheduleReveal();
  }, [open, scheduleReveal]);

  useEffect(() => {
    if (!PROGRAMS.some((program) => program.id === programId)) return;
    pending.current = { id: programId };
    setOpen((current) => current?.id === programId ? current : { id: programId });
    scheduleReveal();
  }, [programId, nonce, scheduleReveal]);

  useEffect(() => () => {
    if (frame.current != null) cancelAnimationFrame(frame.current);
  }, []);

  return (
    <View style={st.root}>
      {focused && <StatusBar style="light" />}
      <TabHeader title="Programs" subtitle="Four ways LakeSafe puts prevention into action." />
      <Screen scrollRef={scrollRef}>
        <View
          style={st.list}
          onLayout={(event) => {
            listY.current = event.nativeEvent.layout.y;
            scheduleReveal();
          }}
        >
          {PROGRAMS.map((program) => {
            const expanded = open?.id === program.id;
            return (
              <View
                key={program.id}
                style={st.card}
                onLayout={(event) => {
                  positions.current[program.id] = event.nativeEvent.layout.y;
                  scheduleReveal();
                }}
              >
                <View style={st.headerBand}>
                  <View style={st.accentBar} />
                  <View style={st.headerCopy}>
                    <Text style={st.kicker}>{program.number} · {program.tag}</Text>
                    <Text accessibilityRole="header" style={st.title}>{program.title}</Text>
                  </View>
                </View>

                <View style={st.photoFrame}>
                  <Image
                    source={program.image}
                    resizeMode="cover"
                    accessible
                    accessibilityLabel={program.imageAlt}
                    style={st.photo}
                  />
                </View>

                <View style={st.captionBlock}>
                  <Text style={st.caption}>{program.summary}</Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  accessibilityLabel={`${program.title}. ${expanded ? 'Hide details' : 'Explore program'}`}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    pending.current = null;
                    laidOut.current = null;
                    setOpen(expanded ? null : { id: program.id });
                  }}
                  style={({ pressed }) => [st.toggleBar, pressed && st.pressed]}
                >
                  <Text style={st.toggleText}>{expanded ? 'Hide details' : 'Explore program'}</Text>
                  <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={C.dark} />
                </Pressable>

                {expanded && (
                  <View
                    style={st.detail}
                    onLayout={() => {
                      laidOut.current = open;
                      scheduleReveal();
                    }}
                  >
                    <Text style={st.detailLabel}>Why this matters & how it helps</Text>
                    <Body style={st.detailBody}>{program.details}</Body>
                    {program.credit ? (
                      <Pressable
                        accessibilityRole="link"
                        accessibilityLabel={`Photo credit: ${program.credit}`}
                        onPress={() => program.photoUrl && openLink(program.photoUrl)}
                        style={({ pressed }) => [st.creditRow, pressed && st.pressed]}
                      >
                        <Text style={st.creditText}>Photo: {program.credit}</Text>
                      </Pressable>
                    ) : null}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </Screen>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: space.lg },
  card: {
    backgroundColor: C.white,
    borderRadius: radius.lg,
    marginBottom: space.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#DFE7E0',
  },
  headerBand: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: '#EBF4EF',
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    gap: space.md,
  },
  accentBar: {
    width: 4,
    borderRadius: 2,
    backgroundColor: C.dark,
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  kicker: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: C.teal,
  },
  title: {
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '800',
    letterSpacing: -0.3,
    color: C.dark,
  },
  photoFrame: {
    width: '100%',
    aspectRatio: 16 / 10,
    backgroundColor: C.mint,
    overflow: 'hidden',
  },
  photo: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  captionBlock: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.sm,
  },
  caption: {
    ...type.body,
    color: C.ink,
    fontWeight: '500',
  },
  toggleBar: {
    minHeight: MIN_TOUCH,
    marginHorizontal: space.lg,
    marginBottom: space.md,
    marginTop: space.xs,
    paddingHorizontal: space.md,
    borderRadius: radius.sm,
    backgroundColor: '#EBF4EF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleText: {
    ...type.body,
    fontWeight: '700',
    color: C.dark,
  },
  detail: {
    marginHorizontal: space.lg,
    marginBottom: space.lg,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: '#F5FAF7',
    borderWidth: 1,
    borderColor: '#D6E6DC',
    gap: space.xs,
  },
  detailLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    color: C.teal,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  detailBody: {
    color: C.ink,
  },
  creditRow: {
    marginTop: space.xs,
    alignSelf: 'flex-start',
  },
  creditText: {
    fontSize: 12,
    lineHeight: 16,
    color: C.muted,
    textDecorationLine: 'underline',
  },
  pressed: { opacity: 0.72 },
});
