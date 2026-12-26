import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRegistration, validatePassword, passwordStrength } from '../src/utils/auth.js';

test('registration validation catches missing and invalid fields', () => {
  const errors = validateRegistration({ name: '', email: 'bad', password: 'short', confirmPassword: 'different' });
  assert.ok(errors.name);
  assert.ok(errors.email);
  assert.ok(errors.password);
  assert.ok(errors.confirmPassword);
});

test('registration accepts valid details and rejects mismatched confirmation', () => {
  const valid = { name: 'Alex Morgan', email: 'alex@example.com', password: 'Password1', confirmPassword: 'Password1' };
  assert.equal(Object.keys(validateRegistration(valid)).length, 0);
  const mismatch = validateRegistration({ ...valid, confirmPassword: 'Password2' });
  assert.match(mismatch.confirmPassword, /do not match/);
});

test('password rules and strength meter work', () => {
  assert.equal(validatePassword('Password1'), '');
  assert.match(validatePassword('alllowercase1'), /uppercase/);
  const strength = passwordStrength('Password1!');
  assert.equal(strength.score, 5);
  assert.equal(strength.label, 'Strong');
});
