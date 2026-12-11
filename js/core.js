(function () {
  const Lab = (window.Lab = window.Lab || {});
  const memory = {};

  Lab.store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem('lab:' + key);
        if (raw !== null) return JSON.parse(raw);
      } catch (e) {}
      return key in memory ? memory[key] : fallback;
    },
    set(key, value) {
      memory[key] = value;
      try {
        localStorage.setItem('lab:' + key, JSON.stringify(value));
      } catch (e) {}
    }
  };

  Lab.h = function (tag, attrs, children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([name, value]) => {
      if (name === 'text') node.textContent = value;
      else if (name === 'class') node.className = value;
      else node.setAttribute(name, value);
    });
    (children || []).forEach((child) => node.appendChild(child));
    return node;
  };
})();
