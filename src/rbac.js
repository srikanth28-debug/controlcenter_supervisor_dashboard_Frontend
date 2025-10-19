// Role-Based Access Control (RBAC) Configuration
// This file defines teams, access levels, and permission rules

// Define the teams
export const TEAMS = {
  IT_SERVICE_DESK: 'IT Service Desk',
  EMS: 'EMS',
  ONESOURCE: 'OneSource',
  GLOBAL_ADMIN: 'Global Admin',
};

// Define access levels
export const ACCESS_LEVELS = {
  ADMIN: 'Admin',
  MANAGER: 'Manager', 
  AGENT: 'Agent',
  GLOBAL_ADMIN: 'GlobalAdmin',
};

// Define available tabs/features
export const FEATURES = {
  ADMIN_CONFIG: 'admin-config',
  USER_MANAGEMENT: 'user-management',
  SECURITY_PROFILE_MANAGEMENT: 'security-profile-management',
  BUSINESS_GROUP_CONFIG: 'business-group-config',
  PERSONALIZED_GREETING: 'personalized-greeting',
  POLLY: 'polly',
  POST_CALL_SURVEY: 'post-call-survey',
  VOICEMAILS: 'voicemails',
  IT_SERVICE_DESK_BUSINESS_CONFIG: 'it-service-desk-business-config',
  AGENT_PROFICIENCY_CONFIGURATION: 'agent-proficiency-configuration',
  EMS_BUSINESS_CONFIG: 'ems-business-config',
  ONESOURCE_BUSINESS_CONFIG: 'onesource-business-config',
  TASK_TEMPLATES: 'task-templates',
};

// User to team and access level mapping
// In a real application, this would come from a database or user attributes
export const USER_MAPPINGS = {
  // Default admin user (for testing)
  'admin': { team: TEAMS.IT_SERVICE_DESK, accessLevel: ACCESS_LEVELS.ADMIN },
  'testadmin': { team: TEAMS.IT_SERVICE_DESK, accessLevel: ACCESS_LEVELS.ADMIN },
  'globaladmin': { team: TEAMS.GLOBAL_ADMIN, accessLevel: ACCESS_LEVELS.GLOBAL_ADMIN },
  
  // IT Service Desk team
  'jsmith': { team: TEAMS.IT_SERVICE_DESK, accessLevel: ACCESS_LEVELS.ADMIN },
  'ajohnson': { team: TEAMS.IT_SERVICE_DESK, accessLevel: ACCESS_LEVELS.MANAGER },
  'cnguyen': { team: TEAMS.IT_SERVICE_DESK, accessLevel: ACCESS_LEVELS.AGENT },
  'ijones': { team: TEAMS.IT_SERVICE_DESK, accessLevel: ACCESS_LEVELS.AGENT },
  'dlee': { team: TEAMS.IT_SERVICE_DESK, accessLevel: ACCESS_LEVELS.AGENT },
  'fpatel': { team: TEAMS.IT_SERVICE_DESK, accessLevel: ACCESS_LEVELS.AGENT },
  
  // EMS team
  'hchen': { team: TEAMS.EMS, accessLevel: ACCESS_LEVELS.MANAGER },
  'lfernandez': { team: TEAMS.EMS, accessLevel: ACCESS_LEVELS.AGENT },
  
  // OneSource team
  'jclark': { team: TEAMS.ONESOURCE, accessLevel: ACCESS_LEVELS.MANAGER },
  'kroberts': { team: TEAMS.ONESOURCE, accessLevel: ACCESS_LEVELS.AGENT }
};

// Permission matrix: defines which features each team and access level can access
export const PERMISSIONS = {
  [TEAMS.IT_SERVICE_DESK]: {
    [ACCESS_LEVELS.ADMIN]: [
      FEATURES.ADMIN_CONFIG,
      FEATURES.USER_MANAGEMENT,
      FEATURES.SECURITY_PROFILE_MANAGEMENT,
      FEATURES.BUSINESS_GROUP_CONFIG,
      FEATURES.PERSONALIZED_GREETING,
      FEATURES.POLLY,
      FEATURES.POST_CALL_SURVEY,
      FEATURES.VOICEMAILS,
      FEATURES.IT_SERVICE_DESK_BUSINESS_CONFIG
    ],
    [ACCESS_LEVELS.MANAGER]: [
      FEATURES.BUSINESS_GROUP_CONFIG,
      FEATURES.PERSONALIZED_GREETING,
      FEATURES.POLLY,
      FEATURES.POST_CALL_SURVEY,
      FEATURES.VOICEMAILS
    ],
    [ACCESS_LEVELS.AGENT]: [
      FEATURES.PERSONALIZED_GREETING,
      FEATURES.VOICEMAILS
    ]
  },
  [TEAMS.EMS]: {
    [ACCESS_LEVELS.ADMIN]: [
      FEATURES.ADMIN_CONFIG,
      FEATURES.USER_MANAGEMENT,
      FEATURES.SECURITY_PROFILE_MANAGEMENT,
      FEATURES.BUSINESS_GROUP_CONFIG,
      FEATURES.PERSONALIZED_GREETING,
      FEATURES.POLLY,
      FEATURES.POST_CALL_SURVEY,
      FEATURES.VOICEMAILS,
      FEATURES.EMS_BUSINESS_CONFIG
    ],
    [ACCESS_LEVELS.MANAGER]: [
      FEATURES.BUSINESS_GROUP_CONFIG,
      FEATURES.POLLY,
      FEATURES.POST_CALL_SURVEY,
      FEATURES.VOICEMAILS
    ],
    [ACCESS_LEVELS.AGENT]: [
      FEATURES.POLLY,
      FEATURES.VOICEMAILS
    ]
  },
  [TEAMS.ONESOURCE]: {
    [ACCESS_LEVELS.ADMIN]: [
      FEATURES.ADMIN_CONFIG,
      FEATURES.USER_MANAGEMENT,
      FEATURES.SECURITY_PROFILE_MANAGEMENT,
      FEATURES.BUSINESS_GROUP_CONFIG,
      FEATURES.PERSONALIZED_GREETING,
      FEATURES.POLLY,
      FEATURES.POST_CALL_SURVEY,
      FEATURES.VOICEMAILS,
      FEATURES.ONESOURCE_BUSINESS_CONFIG
    ],
    [ACCESS_LEVELS.MANAGER]: [
      FEATURES.BUSINESS_GROUP_CONFIG,
      FEATURES.POST_CALL_SURVEY,
      FEATURES.VOICEMAILS
    ],
    [ACCESS_LEVELS.AGENT]: [
      FEATURES.POST_CALL_SURVEY,
      FEATURES.VOICEMAILS
    ]
  },
  [TEAMS.GLOBAL_ADMIN]: {
    [ACCESS_LEVELS.GLOBAL_ADMIN]: 'ALL',
  },
};

/**
 * Get user's team and access level based on username
 * @param {string} username - The user's username
 * @returns {object} Object containing team and accessLevel
 */
export const getUserRole = (username) => {
  const normalizedUsername = username?.toLowerCase();
  const userMapping = USER_MAPPINGS[normalizedUsername];
  
  if (userMapping) {
    return userMapping;
  }
  
  // Special case: If username contains "admin", grant admin access for testing
  if (normalizedUsername && normalizedUsername.includes('admin')) {
    return {
      team: TEAMS.IT_SERVICE_DESK,
      accessLevel: ACCESS_LEVELS.ADMIN
    };
  }

  // Special case: If username contains "globaladmin", grant global admin access for testing
  if (normalizedUsername && normalizedUsername.includes('globaladmin')) {
    return {
      team: TEAMS.GLOBAL_ADMIN,
      accessLevel: ACCESS_LEVELS.GLOBAL_ADMIN
    };
  }
  
  // Default fallback - in production you might want to handle this differently
  return {
    team: TEAMS.IT_SERVICE_DESK,
    accessLevel: ACCESS_LEVELS.AGENT
  };
};

/**
 * Check if a user has permission to access a specific feature
 * @param {string} username - The user's username
 * @param {string} feature - The feature to check access for
 * @returns {boolean} True if user has access, false otherwise
 */
export const hasPermission = (username, feature) => {
  const { team, accessLevel } = getUserRole(username);
  const teamPermissions = PERMISSIONS[team];
  
  if (!teamPermissions) {
    return false;
  }
  
  const accessLevelPermissions = teamPermissions[accessLevel];
  
  if (!accessLevelPermissions) {
    return false;
  }

  // Handle the 'ALL' case for global admin
  if (team === TEAMS.GLOBAL_ADMIN && accessLevel === ACCESS_LEVELS.GLOBAL_ADMIN) {
    return true;
  }
  
  return accessLevelPermissions.includes(feature);
};

/**
 * Get all features that a user has permission to access
 * @param {string} username - The user's username
 * @returns {array} Array of features the user can access
 */
export const getUserPermissions = (username) => {
  const { team, accessLevel } = getUserRole(username);
  if (team === TEAMS.GLOBAL_ADMIN && accessLevel === ACCESS_LEVELS.GLOBAL_ADMIN) {
    // Return all features for global admin
    return Object.values(FEATURES);
  }
  const teamPermissions = PERMISSIONS[team];
  
  if (!teamPermissions || !teamPermissions[accessLevel]) {
    return [];
  }
  
  return teamPermissions[accessLevel] === 'ALL' ? Object.values(FEATURES) : teamPermissions[accessLevel];
};

/**
 * Filter tabs based on user permissions
 * @param {array} tabs - Array of tab objects
 * @param {string} username - The user's username
 * @returns {array} Filtered array of tabs the user can access
 */
// utils/permissions.js
export const filterTabsByPermissions = async (tabs, email) => {
  if (!email) return [];

  try {
    const normalizedEmail = email.toLowerCase();
    const res = await fetch(
      `https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/dashboards?email=${encodeURIComponent(normalizedEmail)}`
    );

    if (!res.ok) {
      console.error("Failed to fetch permissions", res.status);
      return [];
    }

    const data = await res.json();
    const userPermissions = data.tabs || [];

    return tabs.filter(tab => {
      return userPermissions.includes(tab.label);
    });

  } catch (err) {
    console.error("Error fetching permissions:", err);
    return [];
  }
};
