// Opens the VeilSight panel from the toolbar button. Chrome: side panel. Firefox: sidebar.
type FirefoxApi = { sidebarAction?: { toggle(): Promise<void> }; action: typeof chrome.action };
const ff = (globalThis as { browser?: FirefoxApi }).browser;

if (ff?.sidebarAction) {
  const sidebar = ff.sidebarAction;
  ff.action.onClicked.addListener(() => void sidebar.toggle());
} else if (globalThis.chrome?.sidePanel) {
  void chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
}
