const root = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const routes = {
  home: root,
  dps: root + 'dps-calc/',
  items: root + 'items/',
};
