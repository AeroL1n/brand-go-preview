'use strict';

window.bindFestivalMotionExport = function bindFestivalMotionExport({ invalid }) {
  document.getElementById('festival-export-actions').hidden = false;
  const pageButton = document.getElementById('export-page');
  const assetsButton = document.getElementById('export-assets');
  function syncDownloads() {
    pageButton.disabled = assetsButton.disabled =
      pageButton.hasAttribute('aria-busy') || assetsButton.hasAttribute('aria-busy') || Boolean(invalid?.());
  }
  for (const button of [pageButton, assetsButton]) {
    button.setAttribute('aria-live','polite');
    button.addEventListener('click',() => {
      const type = button === pageButton ? 'MP4 预览视频' : 'ZIP 动效素材';
      motionLibrary.toast('静态演示不生成文件，请在本地完整版导出 '+type,null,true);
    });
  }
  syncDownloads();
  return syncDownloads;
};
