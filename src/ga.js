export const gaTag = (id) => /^G-[A-Z0-9]+$/.test(id || '') ? `<meta name="ga-id" content="${id}"><script type="module" src="/ga.js"></script>` : '';
