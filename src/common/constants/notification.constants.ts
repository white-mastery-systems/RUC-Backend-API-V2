export const NOTIFICATION_TEXT = {
  AUTH: {
    LOGIN: (name: string) => `${name} logged in`,
    LOGOUT: (name: string) => `${name} logged out`,
    REGISTER: (name: string) => `${name} registered a new account`,
  },

  ADMIN_USER: {
    CREATE: (name: string) => `${name} added a new admin user`,
    UPDATE: (name: string) => `${name} updated admin user details`,
    DELETE: (name: string) => `${name} deleted an admin user`,
    STATUS_ACTIVE: (name: string) => `${name} activated an admin user`,
    STATUS_INACTIVE: (name: string) => `${name} deactivated an admin user`,
  },

  ROLE: {
    CREATE: (name: string) => `${name} created a new role`,
    UPDATE: (name: string) => `${name} updated a role`,
    DELETE: (name: string) => `${name} deleted a role`,
  },

  EVENT: {
    CREATE: (name: string, event: string) => `${name} created event "${event}"`,
    UPDATE: (name: string, event: string) => `${name} updated event "${event}"`,
    DELETE: (name: string, event: string) => `${name} deleted event "${event}"`,
  },

  EVENT_LAYOUT: {
    CREATE: (name: string, event: string) => `${name} created event layout"${event}"`,
    UPDATE: (name: string, event: string) => `${name} updated event layout"${event}"`,
    DELETE: (name: string, event: string) => `${name} deleted event layout"${event}"`,
  },

  PLAYER_MANAGEMENT: {
    CREATE: (name: string, player: string) => `${name} added player "${player}"`,
    UPDATE: (name: string, player: string) => `${name} updated player "${player}"`,
    DELETE: (name: string, player: string) => `${name} removed player "${player}"`,
  },

  SPORT_MANAGEMENT: {
    CREATE: (name: string, sport: string) => `${name} added sport "${sport}"`,
    UPDATE: (name: string, sport: string) => `${name} updated sport "${sport}"`,
    DELETE: (name: string, sport: string) => `${name} removed sport "${sport}"`,
  },

  TOURNAMENT: {
    CREATE: (name: string, tournament: string) =>
      `${name} created tournament "${tournament}"`,
    UPDATE: (name: string, tournament: string) =>
      `${name} updated tournament "${tournament}"`,
    DELETE: (name: string, tournament: string) =>
      `${name} deleted tournament "${tournament}"`,
  },

  MATCH: {
    CREATE: (name: string) => `${name} created a match`,
    START: (name: string) => `${name} started a match`,
    STOP: (name: string) => `${name} ended the match`,
    SCORE: (name: string) => `${name} updated the score`,
  },

  GALLERY: {
    CREATE: (name: string) => `${name} added new gallery items`,
    DELETE: (name: string) => `${name} deleted gallery items`,
  },
};