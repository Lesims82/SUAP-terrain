window.SUAP = window.SUAP || {};

// Fiches favorites, gardées sur le téléphone dans l'ordre d'ajout.
(function () {
  const KEY = 'suap_terrain_favoris_v1';

  function ids() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(saved) ? saved : [];
    } catch (_) {
      return [];
    }
  }

  function list() {
    return ids()
      .map((id) => window.SUAP.PROTOCOLS.find((p) => p.id === id))
      .filter(Boolean);
  }

  function has(id) {
    return ids().includes(id);
  }

  // Renvoie false si le téléphone refuse l'enregistrement
  function toggle(id) {
    const next = has(id) ? ids().filter((x) => x !== id) : [...ids(), id];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      return true;
    } catch (_) {
      return false;
    }
  }

  window.SUAP.Favoris = { list, has, toggle };
})();
