import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDIENCES, getAudience } from '../src/audiences.js';
import { TABS, MORE_SCREENS, navigateTo } from '../src/navigation/routes.js';

test('there are four audiences, each with two valid destinations', () => {
  assert.deepEqual(AUDIENCES.map((a) => a.id), ['Families', 'Youth & Students', 'Educators', 'Partners']);
  for (const a of AUDIENCES) {
    for (const action of [a.primary, a.secondary]) {
      assert.ok(TABS.includes(action.dest.tab), `${a.id}: unknown tab ${action.dest.tab}`);
      if (action.dest.screen) assert.ok(MORE_SCREENS.includes(action.dest.screen), `${a.id}: unknown screen`);
      if (action.dest.params?.mode) assert.ok(['Lessons', 'Quiz'].includes(action.dest.params.mode));
    }
  }
});

test('original audience routes are preserved', () => {
  assert.equal(getAudience('Families').primary.dest.tab, 'LakeReady');
  assert.deepEqual(getAudience('Youth & Students').primary.dest, { tab: 'Learn', params: { mode: 'Quiz' } });
  assert.equal(getAudience('Educators').primary.dest.tab, 'Learn');
  assert.deepEqual(getAudience('Partners').primary.dest, { tab: 'More', screen: 'Partners' });
  assert.equal(getAudience('unknown').id, 'Families');
});

test('navigateTo pushes More screens on top of the overview and passes params to tabs', () => {
  const calls = [];
  const nav = { navigate: (...args) => calls.push(args) };
  navigateTo(nav, { tab: 'More', screen: 'Partners' });
  assert.deepEqual(calls[0], ['More', { screen: 'Partners', params: undefined, initial: false }]);
  navigateTo(nav, { tab: 'Programs', params: { programId: 'rescue' } });
  assert.equal(calls[1][0], 'Programs');
  assert.equal(calls[1][1].programId, 'rescue');
  assert.equal(typeof calls[1][1].nonce, 'number', 'nonce re-triggers reveal when the same tile is tapped again');
});
