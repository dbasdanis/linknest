// LinkNest Quick save: opens LinkNest with the "Save this page" dialog prefilled.
// No data is read from pages and nothing is sent anywhere except the LinkNest tab it opens.

// Change this if you host your own copy of LinkNest.
const LINKNEST_URL = "https://dbasdanis.github.io/linknest/";

function openSave(url, title) {
  const target = new URL(LINKNEST_URL);
  // Pages like chrome://, the New Tab page or local files can't be saved:
  // just open LinkNest so the click never silently does nothing.
  if (/^https?:/i.test(url || "")) {
    target.searchParams.set("add", url);
    if (title) target.searchParams.set("title", title.slice(0, 300));
  }
  chrome.tabs.create({ url: target.toString() });
}

// Toolbar button → save the current tab.
// The "activeTab" permission is what lets us read the tab's address and title when the button is clicked.
chrome.action.onClicked.addListener((tab) => openSave(tab.url, tab.title));

// Right-click menu entries.
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: "save-page", title: "Save page to LinkNest", contexts: ["page"] });
    chrome.contextMenus.create({ id: "save-link", title: "Save link to LinkNest", contexts: ["link"] });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "save-link") openSave(info.linkUrl, info.selectionText || "");
  else openSave(info.pageUrl || tab?.url, tab?.title);
});
