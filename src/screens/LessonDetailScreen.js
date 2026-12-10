import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Body, Content, Heading, RowLink, Screen } from '../components/ui';
import { LESSONS } from '../content';
import { C, radius, space, type } from '../theme';

export default function LessonDetailScreen({ route }) {
  const lesson = LESSONS.find((item) => item.id === route.params?.id);
  if (!lesson) {
    return <Screen reserveTabBar={false} backgroundColor={C.white}><Content><Heading title="Lesson unavailable" /></Content></Screen>;
  }

  return (
    <Screen reserveTabBar={false} backgroundColor={C.white}>
      <Content>
        <View style={styles.photoFrame}>
          <Image source={lesson.image} accessibilityLabel={lesson.imageAlt} accessible resizeMode="cover" style={styles.photo} />
        </View>
        <Text style={styles.credit}>Photo by {lesson.credit}</Text>
        <Heading title={lesson.title} desc={lesson.intro} style={styles.heading} />
        {lesson.steps.map((step, index) => (
          <View key={step} style={styles.step} accessible accessibilityLabel={`Step ${index + 1}. ${step}`}>
            <View style={styles.number}><Text style={styles.numberText}>{index + 1}</Text></View>
            <Body style={styles.stepText}>{step}</Body>
          </View>
        ))}
        <View style={styles.links}>
          <RowLink title="Read the guidance" desc={lesson.source.name} url={lesson.source.url} />
          <RowLink title="View photo source" url={lesson.photoUrl} last />
        </View>
        <Text style={styles.credit}>The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.</Text>
      </Content>
    </Screen>
  );
}

const styles = StyleSheet.create({
  photoFrame: { aspectRatio: 1.5, overflow: 'hidden', borderRadius: radius.md, backgroundColor: C.mint },
  photo: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  credit: { ...type.small, color: C.muted, marginTop: space.xs },
  heading: { marginTop: space.xl, marginBottom: space.md },
  step: { flexDirection: 'row', alignItems: 'flex-start', minHeight: 52, gap: space.md, paddingVertical: space.md, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  number: { minWidth: 26, minHeight: 26, borderRadius: 13, paddingHorizontal: space.xs, alignItems: 'center', justifyContent: 'center', backgroundColor: C.mint },
  numberText: { ...type.small, fontWeight: '700', color: C.dark },
  stepText: { color: C.ink, flex: 1 },
  links: { marginTop: space.sm },
});
