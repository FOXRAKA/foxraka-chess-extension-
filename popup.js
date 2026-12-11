// popup.js
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('toggle');
  const depth = document.getElementById('depth');
  const depthVal = document.getElementById('depthVal');
  const status = document.getElementById('status');

  // Muat state tersimpan
  chrome.storage.local.get(['enabled', 'depth'], (result) => {
    toggle.checked = result.enabled || false;
    depth.value = result.depth || 12;
    depthVal.textContent = depth.value;
    updateStatus(toggle.checked);
  });

  // Toggle on/off
  toggle.addEventListener('change', () => {
    const enabled = toggle.checked;
    const depthValue = parseInt(depth.value);
    
    chrome.storage.local.set({ enabled, depth: depthValue });
    updateStatus(enabled);
    
    // Kirim pesan ke content script di tab aktif
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'toggle',
          enabled: enabled,
          depth: depthValue
        }).catch(() => {
          // Content script belum loaded (mungkin bukan halaman Chess.com)
          console.log('Content script not ready');
        });
      }
    });
  });

  // Slider depth
  depth.addEventListener('input', () => {
    depthVal.textContent = depth.value;
    if (toggle.checked) {
      chrome.storage.local.set({ depth: parseInt(depth.value) });
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'setDepth',
            depth: parseInt(depth.value)
          }).catch(() => {});
        }
      });
    }
  });

  function updateStatus(enabled) {
    if (enabled) {
      status.textContent = '✅ Aktif';
      status.className = 'on';
    } else {
      status.textContent = 'Nonaktif';
      status.className = 'off';
    }
  }
});
