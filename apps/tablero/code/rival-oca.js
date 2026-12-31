(() => {
  const roll = { type: 'roll' };
  defineBot('oca', { options: () => [roll], decide: () => ({ action: roll, hard: 0 }) });
})();
