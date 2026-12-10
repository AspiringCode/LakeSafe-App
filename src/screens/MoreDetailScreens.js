import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Body, Button, Card, Content, Heading, RowLink, Screen, SectionTitle } from '../components/ui';
import { C, MIN_TOUCH, radius, space, type } from '../theme';
import { CONTACT, PARTNERS, RECOGNITION, SOCIAL, URLS } from '../content';
import { openEvents } from '../utils/openEvents';
import { openLink } from '../utils/openLink';

export function DonateScreen() {
  const [amount, setAmount] = useState(50);
  return (
    <Screen>
      <Content>
        <Heading title="Help protect the next lake day." desc="Support multilingual signage, life-jacket access, rescue education and youth-led prevention." />
        <Text style={[type.h3, { color: C.ink, marginBottom: space.sm }]}>Suggested gift</Text>
        <View style={st.chips} accessibilityRole="radiogroup">
          {[10, 25, 50, 100].map((n) => {
            const on = amount === n;
            return (
              <Pressable key={n} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setAmount(n)} style={[st.chip, on && st.chipOn]}>
                <Text style={[st.chipText, on && { color: C.white }]}>${n}</Text>
              </Pressable>
            );
          })}
        </View>
        <Body style={{ marginTop: space.md }}>Suggested gift: ${amount}. Payment happens on Zeffy's secure donation page; this app never collects card details.</Body>
        <Button variant="forest" label="Donate securely on Zeffy" url={URLS.donate} />
      </Content>
    </Screen>
  );
}

export function PartnersScreen() {
  const { width } = useWindowDimensions();
  const cols = width >= 600 ? 3 : 2;
  const tile = Math.floor((Math.min(width, 900) - space.lg * 2 - space.md * (cols - 1)) / cols);
  return (
    <Screen>
      <Content>
        <Heading title="One mission. Many hands." desc={`${PARTNERS.length} organizations partner with LakeSafe on public education, signage, rescue readiness and community coordination.`} />
        <View style={st.grid}>
          {PARTNERS.map((p) => (
            <Pressable key={p.name} accessibilityRole="link" accessibilityLabel={`${p.name} website`} accessibilityHint="Opens in your browser" onPress={() => openLink(p.url)} style={({ pressed }) => [st.partner, { width: tile }, pressed && { opacity: 0.8 }]}>
              <View style={st.logoBox}>
                <Image source={p.logo} resizeMode="contain" style={st.logo} accessibilityIgnoresInvertColors />
              </View>
              <Text style={st.partnerName}>{p.name}</Text>
            </Pressable>
          ))}
        </View>
        <Button variant="secondary" label="Partner page on lakesafeinitiative.org" url={URLS.partners} style={{ marginTop: space.lg }} />
      </Content>
    </Screen>
  );
}

export function RecognitionScreen() {
  return (
    <Screen>
      <Content>
        <Heading title="A community worth celebrating." level="display" titleStyle={{ fontWeight: '800', color: C.dark }} desc="LakeSafe's mission has been recognized by local and state government and by water-safety organizations." />
        <SectionTitle style={{ marginTop: space.sm }}>Proclamations</SectionTitle>
        <Body style={{ marginTop: -space.sm, marginBottom: space.md }}>Proclaiming Lake Safety Awareness Week.</Body>
        {RECOGNITION.proclamations.map((p) => (
          <Card key={p.who}>
            <Text style={[type.h3, { color: C.ink }]}>{p.who}</Text>
            <Text style={[type.small, { color: C.muted, marginTop: 2 }]}>{p.detail}</Text>
          </Card>
        ))}
        <SectionTitle>Awards</SectionTitle>
        {RECOGNITION.awards.map((a) => (
          <Card key={a.title}>
            <Text style={[type.h3, { color: C.ink }]}>{a.title}</Text>
            <Text style={[type.small, { color: C.muted, marginTop: 2 }]}>{a.from} · {a.date}</Text>
          </Card>
        ))}
        <Button variant="secondary" label="See recognition on the website" url={URLS.partners} />
      </Content>
    </Screen>
  );
}

export function CommunityScreen() {
  return (
    <Screen>
      <Content>
        <Heading title="Get involved. Make an impact." desc="Join events, volunteer, or bring LakeSafe to your school or organization." />
        <Button variant="forest" label="Events calendar" icon="calendar-outline" onPress={openEvents} accessibilityHint="Opens LakeSafe events popup" />
        <Button variant="secondary" label="Volunteer or collaborate" url={URLS.getInvolved} />
      </Content>
    </Screen>
  );
}

export function ContactScreen() {
  return (
    <Screen>
      <Content>
        <Heading title="Let's stay connected." />
        <SectionTitle style={{ marginTop: 0 }}>Contact Us</SectionTitle>
        <Card>
          <Text style={[type.small, { color: C.muted, fontWeight: '700' }]}>Email</Text>
          <Text selectable style={[type.h3, { color: C.ink, marginTop: 2 }]}>{CONTACT.email}</Text>
          <Button variant="forest" label="Email LakeSafe" icon="mail-outline" accessibilityHint="Opens your email app" onPress={() => openLink(`mailto:${CONTACT.email}`)} />
          <Button variant="secondary" label="Partnerships & volunteering" url={CONTACT.getInvolved} />
          <Body style={{ marginTop: space.md }}>For emergencies, call 911. This inbox is not monitored for urgent requests.</Body>
        </Card>
        <SectionTitle>Stay Connected</SectionTitle>
        <View style={st.group}>
          <RowLink title="Website" desc="lakesafeinitiative.org" icon="globe-outline" url={URLS.site} inset />
          {SOCIAL.map((sItem, i) => (
            <RowLink key={sItem.name} title={sItem.name} icon={sItem.icon} url={sItem.url} last={i === SOCIAL.length - 1} inset />
          ))}
        </View>
      </Content>
    </Screen>
  );
}

const st = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { minHeight: MIN_TOUCH, minWidth: 72, paddingHorizontal: space.lg, borderRadius: radius.pill, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: C.dark, borderColor: C.dark },
  chipText: { fontSize: 17, fontWeight: '800', color: C.dark },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  partner: { backgroundColor: C.white, borderRadius: radius.md, padding: space.md, alignItems: 'center' },
  logoBox: { width: '100%', height: 84, alignItems: 'center', justifyContent: 'center' },
  logo: { width: '100%', height: '100%' },
  partnerName: { marginTop: space.sm, fontSize: 14, lineHeight: 19, fontWeight: '700', color: C.ink, textAlign: 'center' },
  group: { backgroundColor: C.white, borderRadius: radius.lg, overflow: 'hidden' },
});
