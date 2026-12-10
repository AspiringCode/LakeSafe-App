const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); };

const pkg = require('../package.json');
const config = require('../app.json');
check(/^[~^]?58\./.test(pkg.dependencies.expo), 'Expo SDK 58 dependency missing');
check(config.expo.ios.bundleIdentifier && config.expo.android.package, 'App IDs missing');
check(exists('assets/lakesafe-logo.png'), 'Official logo missing');
const { infoPlist, supportsTablet } = config.expo.ios;
check(infoPlist?.LSApplicationQueriesSchemes?.includes('mailto'), 'iOS must allow mailto queries');
check(infoPlist?.ITSAppUsesNonExemptEncryption === false, 'iOS encryption declaration missing');
check(supportsTablet === false, 'iPad support requires layout verification');
check(exists('docs/privacy-policy.md'), 'Hosted privacy policy source missing');
check(exists('assets/app-icon.png') && exists('assets/adaptive-icon.png'), 'Store icons missing');

const nav = read('src/navigation/AppNavigator.js');
const tabs = [...nav.matchAll(/<Tab\.Screen name="([^"]+)"/g)].map((m) => m[1]);
check(JSON.stringify(tabs) === JSON.stringify(['Home', 'Programs', 'LakeReady', 'Learn', 'More']), `Expected five main tabs, found ${tabs.join(', ')}`);
check(nav.includes('tabBarShowLabel: false') && nav.includes('tabBarAccessibilityLabel'), 'Tab bar must be icon-only with accessible names');

const declaredMoreRoutes = [...read('src/navigation/routes.js').matchAll(/MORE_SCREENS = \[([^\]]+)\]/g)]
  .flatMap((match) => [...match[1].matchAll(/'([^']+)'/g)].map((item) => item[1]));
const moreRoutes = [...nav.matchAll(/<MoreStack\.Screen name="([^"]+)"/g)].map((match) => match[1]);
check(JSON.stringify(moreRoutes) === JSON.stringify(declaredMoreRoutes), 'More route registry does not match the navigator');
check(moreRoutes.includes('PrivacyPolicy') && !moreRoutes.includes('DroneDetection'), 'More must include privacy policy and exclude the beta');
for (const screen of ['MoreScreen', 'FeedbackScreen']) {
  check(read(`src/screens/${screen}.js`).includes("'PrivacyPolicy'"), `Privacy policy link missing from ${screen}`);
}
check(nav.includes('FloatingTabBar') && read('src/navigation/FloatingTabBar.js').includes('options.tabBarAccessibilityLabel'), 'Floating tabs must retain accessible names');

const learnNavPath = 'src/navigation/LearnNavigator.js';
check(exists(learnNavPath), 'Learn must use a stack for dedicated lesson screens');
const learnNav = exists(learnNavPath) ? read(learnNavPath) : '';
check(nav.includes('component={LearnNavigator}') && learnNav.includes('name="LessonDetail"'), 'Learn details must be registered in the tab navigation');

const content = read('src/content.js');
const assets = [...content.matchAll(/require\('\.\.\/(assets\/[^']+)'\)/g)].map((m) => m[1]);
for (const a of assets) check(exists(a), `Missing asset ${a}`);
for (const id of ['signs', 'jackets', 'rescue', 'education']) check(assets.includes(`assets/programs/${id}.jpg`), `Program image for ${id} must be local`);
check(!/image:\s*'https?:/.test(content) && !/logo:\s*'https?:/.test(content), 'Program images and partner logos must be local assets');
check(assets.filter((a) => a.startsWith('assets/partners/')).length === 22, 'Expected all 22 partner logos');
for (const id of ['watch', 'wear', 'know', 'ready']) {
  check(assets.includes(`assets/lessons/${id}.jpg`), `Lesson ${id} must use a bundled photograph`);
}
check(exists('assets/SOURCES.md'), 'assets/SOURCES.md must document image sources');

for (const label of ['KNOW THE RISKS', 'WEAR PROTECTION', 'BE READY', 'LEARN TOGETHER']) check(content.includes(label), `Missing program ${label}`);
for (const url of ['zeffy.com', 'lakesafeinitiative.org/resources/', 'lakesafeinitiative.org/event-calendar/', 'lakesafeinitiative.org/partners/']) check(content.includes(url), `Missing link ${url}`);
check(/call 911/i.test(content), 'Emergency wording missing');
check(content.includes('does not certify') || read('src/screens/LakeReadyScreen.js').includes('does not certify'), 'Checklist safety caveat missing');

const srcFiles = [];
(function walk(dir) {
  for (const f of fs.readdirSync(path.join(root, dir))) {
    const rel = path.join(dir, f);
    if (fs.statSync(path.join(root, rel)).isDirectory()) walk(rel);
    else if (rel.endsWith('.js')) srcFiles.push(rel);
  }
})('src');
const allSrc = srcFiles.map(read).join('\n') + read('App.js');
check(allSrc.includes('Water Safety FAQs'), 'Water Safety FAQs section missing');
check(!/DroneDetection|HabitsBanner/.test(allSrc), 'Retired beta or recurring HabitsBanner still in app source');
check(!allSrc.includes('mailto:info@lakesafeinitiative.org'), 'Unverified feedback email handoff must be removed');

check(!/(ghp_|github_pat_|sk-[A-Za-z0-9]{20}|IP_HASH_SALT\s*[:=]\s*['"])/.test(allSrc), 'Possible secret in app source');
check(exists('server/feedback/schema.sql') && exists('server/feedback/src/handler.js'), 'Feedback server missing');

if (failures.length) {
  console.error(`FAIL (${failures.length}):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`PASS: Expo SDK 58 and iOS configuration, five accessible icon-only tabs, privacy routes, ${assets.length} local assets, program/partner content, links, safety copy, no client secrets.`);
console.log('NOTE: Static validation only. Run `npm test` for behavior tests; device/simulator testing is separate.');
