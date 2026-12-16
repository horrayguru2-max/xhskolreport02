/* Receipt 存 Google Drive：先放「_待歸類」，存帳時搬到「年份/類別代碼/」。檔案只有 Ginn 自己看得到。 */
function DriveFiles_(rootFolderId) {
  function root() { return DriveApp.getFolderById(rootFolderId); }
  function child(parent, name) {
    var it = parent.getFoldersByName(name);
    return it.hasNext() ? it.next() : parent.createFolder(name);
  }
  return {
    save: function (base64, mime, filename) {
      var blob = Utilities.newBlob(Utilities.base64Decode(base64), mime || 'image/jpeg', filename || ('receipt-' + Date.now() + '.jpg'));
      var f = child(root(), '_待歸類').createFile(blob);
      return { fileId: f.getId(), url: f.getUrl() };
    },
    file: function (fileId, date, category) {
      var f = DriveApp.getFileById(fileId);
      f.moveTo(child(child(root(), String(date).slice(0, 4)), category));
      return f.getUrl();
    }
  };
}
