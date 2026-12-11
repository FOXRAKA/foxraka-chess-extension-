// background.js
// Service worker sederhana, hanya untuk handle instalasi

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ enabled: false, depth: 12 });
  console.log('[Foxraka] Extension installed.');
});
