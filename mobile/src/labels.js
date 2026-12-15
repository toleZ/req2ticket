/* What the API sends as a code, the way the web shows it (web/src/lib/options.js). */

export const STATUS_LABELS = {
  todo: 'Por hacer',
  inProgress: 'En progreso',
  inReview: 'En revisión',
  testing: 'En pruebas',
  done: 'Terminado',
  cancelled: 'Cancelado',
};

export const TYPE_LABELS = {
  userStory: 'Historia',
  task: 'Tarea',
  bug: 'Bug',
  fix: 'Fix',
};

export const ROLE_LABELS = {
  admin: 'Admin',
  productOwner: 'Product Owner',
  scrumMaster: 'Scrum Master',
  developer: 'Developer',
  qa: 'QA',
  viewer: 'Lector',
};
