export const ACTIVITY = {
  AUTH: {
    LOGIN: { action: 'login', description: 'User logged in successfully' },
    LOGOUT: { action: 'logout', description: 'User logged out successfully' },
    REGISTER: { action: 'register', description: 'New user registered' },
    CHANGE_PASSWORD: { action: 'change_password', description: 'Password changed successfully' },
    FORGOT_REQUEST: { action: 'forgot_request', description: 'Password reset request initiated' },
    FORGOT_PASSWORD: { action: 'forgot_password', description: 'Password reset requested' },
    VERIFY_OTP: { action: 'verify_otp', description: 'OTP verified successfully' },
    TOKEN_VERIFY: { action: 'token_verify', description: 'Token verified successfully' },
    RESET_PASSWORD: { action: 'reset_password', description: 'Password reset successfully' },
  },

  ADMIN_USER: {
    CREATE: { action: 'admin_user_create', description: 'Admin user created successfully' },
    UPDATE: { action: 'admin_user_update', description: 'Admin user details updated' },
    UPDATE_PROFILE: { action: 'admin_user_update_profile', description: 'Admin user profile updated' },
    DELETE: { action: 'admin_user_delete', description: 'Admin user deleted' },
    STATUS_CHANGE_ACTIVE: { action: 'admin_user_status_active', description: 'Admin user activated' },
    STATUS_CHANGE_INACTIVE: { action: 'admin_user_status_inactive', description: 'Admin user deactivated' },
  },

  ROLE: {
    CREATE: { action: 'admin_role_create', description: 'Admin role created successfully' },
    UPDATE: { action: 'admin_role_update', description: 'Admin role details updated' },
    DELETE: { action: 'admin_role_delete', description: 'Admin role deleted' },
    STATUS_CHANGE_ACTIVE: { action: 'admin_role_status_active', description: 'Admin role activated' },
    STATUS_CHANGE_INACTIVE: { action: 'admin_role_status_inactive', description: 'Admin role deactivated' },
  },

  EVENT_LAYOUT: {
    CREATE: { action: 'event_layout_create', description: 'Event layout created' },
    UPDATE: { action: 'event_layout_update', description: 'Event layout updated' },
    DELETE: { action: 'event_layout_delete', description: 'Event layout deleted' },
    STATUS_CHANGE_ACTIVE: { action: 'event_layout_status_active', description: 'Event layout activated' },
    STATUS_CHANGE_INACTIVE: { action: 'event_layout_status_inactive', description: 'Event layout deactivated' },
  },

  EVENT: {
    CREATE: { action: 'event_create', description: 'Event created' },
    UPDATE: { action: 'event_update', description: 'Event updated' },
    DELETE: { action: 'event_delete', description: 'Event deleted' },
    STATUS_CHANGE_ACTIVE: { action: 'event_status_active', description: 'Event activated' },
    STATUS_CHANGE_INACTIVE: { action: 'event_status_inactive', description: 'Event deactivated' },
  },

  NEWS: {
    CREATE: { action: 'news_create', description: 'News created' },
    UPDATE: { action: 'news_update', description: 'News updated' },
    DELETE: { action: 'news_delete', description: 'News deleted' },
    STATUS_CHANGE_ACTIVE: { action: 'news_status_active', description: 'News activated' },
    STATUS_CHANGE_INACTIVE: { action: 'news_status_inactive', description: 'News deactivated' },
  },

  SPORT_LAYOUT: {
    CREATE: { action: 'sport_layout_create', description: 'sport layout created' },
    UPDATE: { action: 'sport_layout_update', description: 'sport layout updated' },
    DELETE: { action: 'sport_layout_delete', description: 'sport layout deleted' },
    STATUS_CHANGE_ACTIVE: { action: 'sport_layout_status_active', description: 'sport layout activated' },
    STATUS_CHANGE_INACTIVE: { action: 'sport_layout_status_inactive', description: 'sport layout deactivated' },
  },

  EVENT_LAYOUT_SECTION: {
    CREATE: { action: 'event_layout_create_section', description: 'Event section created' },
    UPDATE: { action: 'event_layout_update_section', description: 'Event section updated' },
    DELETE: { action: 'event_layout_delete_section', description: 'Event section deleted' },
    STATUS_CHANGE_ACTIVE: { action: 'event_section_status_active', description: 'Event section activated' },
    STATUS_CHANGE_INACTIVE: { action: 'event_section_status_inactive', description: 'Event section deactivated' },
  },

  SPORT_LAYOUT_SECTION: {
    CREATE: { action: 'sport_layout_create_section', description: 'sport section created' },
    UPDATE: { action: 'sport_layout_update_section', description: 'sport section updated' },
    DELETE: { action: 'sport_layout_delete_section', description: 'sport section deleted' },
    STATUS_CHANGE_ACTIVE: { action: 'sport_section_status_active', description: 'sport section activated' },
    STATUS_CHANGE_INACTIVE: { action: 'sport_section_status_inactive', description: 'sport section deactivated' },
  },


  PLAYER_MANAGEMENT: {
    CREATE: { action: 'player_create', description: 'Player created successfully' },
    UPDATE: { action: 'player_update', description: 'Player details updated' },
    DELETE: { action: 'player_delete', description: 'Player deleted successfully' },
    STATUS_CHANGE_ACTIVE: { action: 'player_status_active', description: 'Player activated' },
    STATUS_CHANGE_INACTIVE: { action: 'player_status_inactive', description: 'Player deactivated' },
  },

  SPORT_MANAGEMENT: {
    CREATE: { action: 'sport_create', description: 'Sport created successfully' },
    UPDATE: { action: 'sport_update', description: 'Sport details updated' },
    DELETE: { action: 'sport_delete', description: 'Sport deleted successfully' },
    STATUS_CHANGE_ACTIVE: { action: 'sport_status_active', description: 'Sport activated' },
    STATUS_CHANGE_INACTIVE: { action: 'sport_status_inactive', description: 'Sport deactivated' },
  },

  SPORT_CATEGORY: {
    CREATE: { action: 'sport_category_create', description: 'Sport category created' },
    CREATE_PLAYERFORMAT: { action: 'sport_format_create', description: 'Sport format created' },
    UPDATE: { action: 'sport_category_update', description: 'Sport category updated' },
    UPDATE_PLAYERFORMAT: { action: 'sport_format_update', description: 'Sport format updated' },
    DELETE: { action: 'sport_category_delete', description: 'Sport category deleted' },
    DELETE_PLAYERFORMAT: { action: 'sport_format_delete', description: 'Sport format deleted' },
    STATUS_CHANGE_ACTIVE: { action: 'sport_category_status_active', description: 'Sport category activated' },
    STATUS_CHANGE_INACTIVE: { action: 'sport_category_status_inactive', description: 'Sport category deactivated' },
  },

  TOURNAMENT: {
    CREATE: { action: 'tournament_create', description: 'Tournament created successfully' },
    UPDATE: { action: 'tournament_update', description: 'Tournament details updated' },
    DELETE: { action: 'tournament_delete', description: 'Tournament deleted successfully' },
    STATUS_CHANGE_ACTIVE: { action: 'tournament_status_active', description: 'Tournament activated' },
    STATUS_CHANGE_INACTIVE: { action: 'tournament_status_inactive', description: 'Tournament deactivated' },
  },

   MATCH: {
    CREATE: { action: 'match_create', description: 'match created successfully' },
    UPDATE: { action: 'match_update', description: 'match details updated' },
    SCHEDULE: { action: 'match_schedule', description: 'match scheduled' },
    START: { action: 'match_start', description: 'match stared' },
    TIME: { action: 'match_time_update', description: 'match time updated' },
    STOP: { action: 'match_stop', description: 'match stoped' },
    UPDATESERVE: { action: 'serve_update', description: 'server updated' },
    SCORE: { action: 'score_update', description: 'score updated' },
    SPONSOR: { action: 'sponsor_update', description: 'sponsor updated' },
    PARTNER: { action: 'partner_update', description: 'partner updated' },
    DELETE: { action: 'match_delete', description: 'match deleted successfully' },
    STATUS_CHANGE_ACTIVE: { action: 'match_status_active', description: 'match activated' },
    STATUS_CHANGE_INACTIVE: { action: 'match_status_inactive', description: 'match deactivated' },
  },

  TOURNAMENT_STRUCTURE: {
    CREATE: { action: 'tournament_structure_create', description: 'Tournament structure created' },
    UPDATE: { action: 'tournament_structure_update', description: 'Tournament structure updated' },
    DELETE: { action: 'tournament_structure_delete', description: 'Tournament structure deleted' },
    STATUS_CHANGE_ACTIVE: { action: 'tournament_structure_status_active', description: 'Tournament structure activated' },
    STATUS_CHANGE_INACTIVE: { action: 'tournament_structure_status_inactive', description: 'Tournament structure deactivated' },
  },

    GALLERY: {
    CREATE: { action: 'gallery_create', description: 'Gallery created' },
    UPDATE: { action: 'gallery_update', description: 'Gallery updated' },
    DELETE: { action: 'gallery_delete', description: 'Gallery deleted' },
    STATUS_CHANGE_ACTIVE: { action: 'gallery_status_active', description: 'Gallery activated' },
    STATUS_CHANGE_INACTIVE: { action: 'gallery_status_inactive', description: 'Gallery deactivated' },
  },
};
