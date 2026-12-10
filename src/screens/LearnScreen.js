import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Body, Content, RowLink, Screen, SectionTitle } from '../components/ui';
import LessonIcon from '../components/LessonIcon';
import { C, LEARN_BACKGROUND, radius, space, type } from '../theme';
import { FAQS, LESSONS, RESOURCES, URLS } from '../content';

function LearnRow({ title, description, icon, onPress, expanded }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, description].filter(Boolean).join('. ')}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {icon}
      <View style={styles.copy}>
        <Text style={styles.rowTitle}>{title}</Text>
        {description && <Text style={styles.description}>{description}</Text>}
      </View>
      <Ionicons name={expanded === undefined ? 'chevron-forward' : expanded ? 'chevron-up' : 'chevron-down'} size={17} color={C.muted} />
    </Pressable>
  );
}

export default function LearnScreen({ navigation, request, tabFocused }) {
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const [section, setSection] = useState(null);
  const [question, setQuestion] = useState(null);
  const scroll = useRef(null);
  const lastRequest = useRef(null);
  const pending = useRef(null);
  const sectionY = useRef({});

  useEffect(() => {
    if (!tabFocused || !request || lastRequest.current === request) return;
    lastRequest.current = request;
    const { routes, index } = navigation.getState();
    const top = routes[index].name;

    if (request.mode === 'Quiz') {
      pending.current = null;
      if (top === 'LessonDetail') navigation.popTo('SafetyQuiz');
      else if (top !== 'SafetyQuiz') navigation.navigate('SafetyQuiz');
    } else if (request.mode === 'Lessons') {
      const target = request.section ?? null;
      if (target && target !== section) delete sectionY.current[target];
      pending.current = { section: target };
      setSection(target);
      setQuestion(null);
      if (top !== 'LearnLibrary') navigation.popToTop();
    }
  }, [navigation, request, section, tabFocused]);

  useEffect(() => {
    if (focused && pending.current?.section === section) scrollToSection(section);
  }, [focused, request, section]);

  function scrollToSection(target) {
    const y = target == null ? 0 : sectionY.current[target];
    if (y == null || !scroll.current) return;
    scroll.current.scrollTo({ y: Math.max(0, y - space.md), animated: false });
    pending.current = null;
  }

  function openSection(next) {
    const opened = next === section ? null : next;
    pending.current = opened ? { section: opened } : null;
    setSection(opened);
    setQuestion(null);
  }

  function revealSection(event) {
    const { y } = event.nativeEvent.layout;
    sectionY.current[section] = y;
    if (focused && pending.current?.section === section) scrollToSection(section);
  }

  return (
    <View style={styles.screen}>
      {focused && <StatusBar style="light" />}
      <View style={[styles.header, { paddingTop: insets.top + space.sm, paddingLeft: insets.left + space.lg }]}>
        <Text accessibilityRole="header" style={styles.headerTitle}>Learn</Text>
      </View>
      <Screen scrollRef={scroll} backgroundColor={LEARN_BACKGROUND}>
        <Content>
          <SectionTitle style={styles.section}>Safety lessons</SectionTitle>
          {LESSONS.map((lesson) => (
            <LearnRow
              key={lesson.id}
              title={lesson.habit}
              description={lesson.title}
              icon={<LessonIcon id={lesson.id} />}
              onPress={() => navigation.navigate('LessonDetail', { id: lesson.id })}
            />
          ))}
          <SectionTitle style={styles.practice}>Practice and reference</SectionTitle>
          <LearnRow title="LakeSafe quiz" description="8 questions" icon={<Ionicons name="checkmark-circle-outline" size={25} color={C.dark} />} onPress={() => navigation.navigate('SafetyQuiz')} />
          <LearnRow title="Water Safety FAQs" description="Quick answers" icon={<Ionicons name="help-circle-outline" size={25} color={C.dark} />} expanded={section === 'faq'} onPress={() => openSection('faq')} />
          {section === 'faq' && (
            <View key="faq" onLayout={revealSection} style={styles.sectionContent}>
              <Body style={styles.emergency}>In a U.S. emergency, call 911.</Body>
              {FAQS.map((faq) => (
                <View key={faq.q}>
                  <LearnRow title={faq.q} expanded={question === faq.q} onPress={() => setQuestion(question === faq.q ? null : faq.q)} />
                  {question === faq.q && (
                    <View style={styles.answer}>
                      <Body>{faq.a}</Body>
                      <RowLink title={faq.source} url={faq.url} last />
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}
          <LearnRow title="Trusted resources" icon={<Ionicons name="library-outline" size={25} color={C.dark} />} expanded={section === 'resources'} onPress={() => openSection('resources')} />
          {section === 'resources' && (
            <View key="resources" onLayout={revealSection} style={styles.sectionContent}>
              <RowLink title="LakeSafe resource library" url={URLS.resources} />
              {RESOURCES.map((resource, index) => (
                <RowLink key={resource.url} title={resource.title} desc={resource.desc} url={resource.url} last={index === RESOURCES.length - 1} />
              ))}
            </View>
          )}
        </Content>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: LEARN_BACKGROUND },
  header: { backgroundColor: C.dark, paddingBottom: space.md, paddingRight: space.lg },
  headerTitle: { ...type.h1, color: C.white },
  section: { ...type.h3, fontWeight: '700', marginTop: 0, marginBottom: space.sm },
  practice: { ...type.h3, fontWeight: '700', marginTop: space.md, marginBottom: space.sm },
  row: { alignItems: 'center', flexDirection: 'row', gap: space.md, minHeight: 58, paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.sm, backgroundColor: C.white, marginBottom: space.sm },
  pressed: { backgroundColor: C.mint },
  copy: { flex: 1 },
  rowTitle: { ...type.body, color: C.ink, fontWeight: '700' },
  description: { ...type.small, color: C.muted },
  sectionContent: { paddingHorizontal: space.sm, paddingBottom: space.md },
  emergency: { marginVertical: space.sm },
  answer: { padding: space.sm },
});
