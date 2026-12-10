import React from 'react';
import { Body, Button, Content, Heading, Screen, SectionTitle } from '../components/ui';
import { space } from '../theme';
import { CONTACT } from '../content';

export default function PrivacyPolicyScreen() {
  return (
    <Screen>
      <Content>
        <Heading title="Your privacy in LakeSafe" />
        <Body>LakeSafe Initiative operates this app. You can use it without an account. The app uses no advertising or analytics trackers.</Body>

        <SectionTitle>Voluntary feedback</SectionTitle>
        <Body>If you send feedback, we receive your message, any topic you choose, your selected audience, your device platform, your app version, a random submission reference, and when we received it. The form asks for no directly identifying details. Please leave personal information out of your message.</Body>
        <Body style={{ marginTop: space.sm }}>Authorized LakeSafe team members use feedback to improve the app and its educational content. Cloudflare processes submissions for LakeSafe and hosts the feedback database. We do not sell feedback or share it for advertising.</Body>

        <SectionTitle>Abuse prevention and retention</SectionTitle>
        <Body>The feedback service uses your network IP address to make a salted hash for rate limiting. LakeSafe stores the hash with the submission and does not store the raw IP address in its feedback database.</Body>
        <Body style={{ marginTop: space.sm }}>LakeSafe deletes feedback records, including their rate-limit hashes, on a daily schedule once they reach 365 days of age.</Body>

        <SectionTitle>Your choices</SectionTitle>
        <Body>Sending feedback is optional. To request deletion, email LakeSafe with the reference shown after you submit. If you do not have it, share the approximate submission date and topic so we can try to locate your message.</Body>
        <Button variant="secondary" label={CONTACT.email} url={`mailto:${CONTACT.email}`} accessibilityHint="Opens your email app" />

        <SectionTitle>External links</SectionTitle>
        <Body>Linked services, including the donation provider, have their own privacy policies. The app does not collect payment information.</Body>
      </Content>
    </Screen>
  );
}
