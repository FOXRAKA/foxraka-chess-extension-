document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('toggle');
  const autoPlay = document.getElementById('autoPlay');
  const depth = document.getElementById('depth');
  const depthVal = document.getElementById('depthVal');
  const status = document.getElementById('status');

  chrome.storage.local.get(['enabled', 'depth', 'autoPlay'], (result) => {
    toggle.checked = result.enabled || false;
    autoPlay.checked = result.autoPlay || false;
    depth.value = result.depth || 12;
    depthVal.textContent = depth.value;
    updateStatus(toggle.checked);
  });

  toggle.addEventListener('change', () => {
    const enabled = toggle.checked;
    const depthValue = parseInt(depth.value);
    chrome.storage.local.set({ enabled, depth: depthValue });
    updateStatus(enabled);
    sendToActiveTab({ action: 'toggle', enabled, depth: depthValue });
  });

  autoPlay.addEventListener('change', () => {
    const ap = autoPlay.checked;
    chrome.storage.local.set({ autoPlay: ap });
    sendToActiveTab({ action: 'setAutoPlay', autoPlay: ap });
  });

  depth.addEventListener('input', () => {
    depthVal.textContent = depth.value;
    if (toggle.checked) {
      chrome.storage.local.set({ depth: parseInt(depth.value) });
      sendToActiveTab({ action: 'setDepth', depth: parseInt(depth.value) });
    }
  });

  function sendToActiveTab(msg) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, msg).catch(() => {});
      }
    });
  }

  function updateStatus(enabled) {
    status.textContent = enabled ? '✅ Aktif' : 'Nonaktif';
    status.className = enabled ? 'on' : 'off';
  }
});
