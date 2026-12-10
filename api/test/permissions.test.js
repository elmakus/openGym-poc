import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPermissions } from '../permissions.js';

test('administrative data view retains the upstream authorization rules', () => {
  const admin = { id: 'admin', admin: true };
  const member = { id: 'member' };
  const people = [admin, member];
  const flags = { adminDataView: false };
  const { can } = createPermissions({ userById: id => people.find(u => u.id === id), isAdmin: u => u.admin === true, flags: () => flags });
  const subject = { memberId: member.id };
  assert.equal(can(admin, 'admin:data-view', subject).reason, 'data-view-off');
  assert.equal(can(member, 'admin:data-view', subject).reason, 'forbidden');
  flags.adminDataView = true;
  assert.equal(can(admin, 'admin:data-view', subject).ok, true);
  assert.equal(can(admin, 'admin:data-view', { memberId: 'missing' }).status, 404);
  assert.equal(can(member, 'admin:data-view', subject).ok, false);
  assert.equal(can(null, 'admin:data-view', subject).status, 401);
  assert.equal(can({ ...admin, disabled: true }, 'admin:data-view', subject).status, 401);
  for (const action of ['view', 'apply', 'gym:create', 'library:read']) {
    assert.equal(can(admin, action, subject).ok, false, action);
  }
});
