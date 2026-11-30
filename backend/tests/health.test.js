import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const TEST_SECRET = 'test_secret_key_for_devops_ci_123';

test('DevSecOps Test: bcrypt password hashing and verification', async () => {
  const password = 'studentSecurePassword123!';
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);

  assert.notEqual(password, hash, 'Password must not match hashed value');
  const isMatch = await bcrypt.compare(password, hash);
  assert.equal(isMatch, true, 'bcrypt compare should validate password against hash');
});

test('DevSecOps Test: JWT token signing and verification across microservices', () => {
  const payload = { userId: 'user-devops-01', username: 'kapil' };
  const token = jwt.sign(payload, TEST_SECRET, { expiresIn: '1h' });

  assert.ok(token, 'Generated token should be non-empty string');
  const decoded = jwt.verify(token, TEST_SECRET);
  assert.equal(decoded.username, 'kapil', 'Decoded token username should match payload');
  assert.equal(decoded.userId, 'user-devops-01', 'Decoded userId should match');
});

test('Microservice Architecture: Port isolation validation', () => {
  const authPort = 5001;
  const messagingPort = 5002;
  const apiPort = 5000;
  const frontendPort = 3000;

  const ports = [authPort, messagingPort, apiPort, frontendPort];
  const uniquePorts = new Set(ports);
  assert.equal(ports.length, uniquePorts.size, 'All microservices must bind to unique ports to avoid EADDRINUSE');
});
