// LinkNest Quick save: opens LinkNest with the "Save this page" dialog prefilled.
// No data is read from pages and nothing is sent anywhere except the LinkNest tab it opens.

// Change this if you host your own copy of LinkNest.
const LINKNEST_URL = "https://dbasdanis.github.io/linknest/";

function openSave(url, title) {
  if (!/^https?:/i.test(url || "")) return; // only web pages can be saved
  const target = new URL(LINKNEST_URL);
  target.searchParams.set("add", url);
  if (title) target.searchParams.set("title", title.slice(0, 300));
  chrome.tabs.create({ url: target.toString() });
}

// Toolbar button → save the current tab.
chrome.action.onClicked.addListener((tab) => openSave(tab.url, tab.title));

// Right-click menu entries.
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: "save-page", title: "Save page to LinkNest", contexts: ["page"] });
  chrome.contextMenus.create({ id: "save-link", title: "Save link to LinkNest", contexts: ["link"] });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "save-link") openSave(info.linkUrl, info.selectionText || "");
  else openSave(tab.url, tab.title);
});
