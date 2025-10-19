// Simple test file for RBAC system
// Run with: node src/rbac.test.js

const { 
  getUserRole, 
  hasPermission, 
  getUserPermissions, 
  FEATURES,
  TEAMS,
  ACCESS_LEVELS 
} = require('./rbac');

console.log('=== RBAC System Tests ===\n');

// Test 1: Admin user (jsmith) should have access to everything
console.log('Test 1: Admin Access (jsmith)');
const adminRole = getUserRole('jsmith');
console.log('Role:', adminRole);
console.log('Has admin-config access:', hasPermission('jsmith', FEATURES.ADMIN_CONFIG));
console.log('Has voicemails access:', hasPermission('jsmith', FEATURES.VOICEMAILS));
console.log('All permissions:', getUserPermissions('jsmith'));
console.log('');

// Test 2: Agent user (cnguyen) should have limited access
console.log('Test 2: Agent Access (cnguyen)');
const agentRole = getUserRole('cnguyen');
console.log('Role:', agentRole);
console.log('Has admin-config access:', hasPermission('cnguyen', FEATURES.ADMIN_CONFIG));
console.log('Has voicemails access:', hasPermission('cnguyen', FEATURES.VOICEMAILS));
console.log('Has personalized-greeting access:', hasPermission('cnguyen', FEATURES.PERSONALIZED_GREETING));
console.log('All permissions:', getUserPermissions('cnguyen'));
console.log('');

// Test 3: Manager user from different team (hchen - EMS)
console.log('Test 3: Manager Access from EMS team (hchen)');
const managerRole = getUserRole('hchen');
console.log('Role:', managerRole);
console.log('Has admin-config access:', hasPermission('hchen', FEATURES.ADMIN_CONFIG));
console.log('Has polly access:', hasPermission('hchen', FEATURES.POLLY));
console.log('Has personalized-greeting access:', hasPermission('hchen', FEATURES.PERSONALIZED_GREETING));
console.log('All permissions:', getUserPermissions('hchen'));
console.log('');

// Test 4: Unknown user (should get default role)
console.log('Test 4: Unknown User (testuser)');
const unknownRole = getUserRole('testuser');
console.log('Role:', unknownRole);
console.log('All permissions:', getUserPermissions('testuser'));
console.log('');

console.log('=== Tests Complete ==='); 