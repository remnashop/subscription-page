import { createContext, useContext } from "react";

const EN = {
  subscription: "Subscription",
  active: "Active",
  expired: "Expired",
  limited: "Traffic limit reached",
  disabled: "Disabled",
  until: "until {{date}}",
  endedOn: "ended {{date}}",
  daysLeft: "{{n}} days",
  left: "left",
  traffic: "Traffic",
  unlimited: "∞",
  of: "of",
  setupOn: "Set up on {{device}}",
  setupHint: "Three steps, a couple of minutes",
  startHere: "Set up on this device",
  otherDevice: "Set up on another device",
  pickDevice: "Which device?",
  connecting: "Connecting",
  appTitle: "App",
  appHint: "Install {{app}} and come back to this screen",
  appHintOther: "Open this link on the device you're connecting and install {{app}}",
  installApp: "Install the app",
  appLink: "Link to the app",
  next: "Next step",
  addTitle: "Subscription",
  addHint: "Tap “Add” and {{app}} opens with your subscription",
  addHintOther: "Scan the code with {{app}} or paste the link into it",
  addTo: "Add to {{app}}",
  copyLink: "Copy link",
  copied: "Copied",
  doneTitle: "Last step",
  doneHint: "Turn the VPN on in {{app}}",
  finish: "Done",
  allSteps: "Full guide",
  noApps: "No apps for this device yet",
  expiredTitle: "Your subscription has ended",
  expiredHint: "Renew it and the VPN works again with the same settings — nothing to reinstall",
  limitedTitle: "Traffic is used up",
  limitedHint: "Renew or top up and the VPN works again",
  disabledTitle: "Subscription disabled",
  disabledHint: "Contact support to find out why",
  renew: "Renew",
  cabinet: "Cabinet",
  bot: "Bot",
  support: "Support",
  language: "Language",
  notFound: "Subscription not found",
  notFoundHint: "Check the link or ask support for a new one",
  scanTitle: "Connect a phone",
  scanHint: "Point the phone's camera at the code: this page opens there with the step-by-step setup",
  orPick: "Or pick a device",
  subscriptionLink: "Subscription link",
  loadError: "Couldn't load the setup guide. Reload the page.",
};

type Key = keyof typeof EN;

const RU: Record<Key, string> = {
  subscription: "Подписка",
  active: "Активна",
  expired: "Истекла",
  limited: "Трафик исчерпан",
  disabled: "Отключена",
  until: "до {{date}}",
  endedOn: "закончилась {{date}}",
  daysLeft: "{{n}} дн.",
  left: "осталось",
  traffic: "Трафик",
  unlimited: "∞",
  of: "из",
  setupOn: "Настройка на {{device}}",
  setupHint: "Три шага, пара минут",
  startHere: "Настроить на этом устройстве",
  otherDevice: "Настроить на другом устройстве",
  pickDevice: "Какое устройство?",
  connecting: "Подключение",
  appTitle: "Приложение",
  appHint: "Установите {{app}} и вернитесь к этому экрану",
  appHintOther: "Откройте ссылку на устройстве, которое подключаете, и установите {{app}}",
  installApp: "Установить приложение",
  appLink: "Ссылка на приложение",
  next: "Следующий шаг",
  addTitle: "Подписка",
  addHint: "Нажмите «Добавить» — {{app}} откроется с вашей подпиской",
  addHintOther: "Отсканируйте код в {{app}} или вставьте в него ссылку",
  addTo: "Добавить в {{app}}",
  copyLink: "Скопировать ссылку",
  copied: "Скопировано",
  doneTitle: "Последний шаг",
  doneHint: "Включите VPN в {{app}}",
  finish: "Готово",
  allSteps: "Вся инструкция",
  noApps: "Для этого устройства пока нет приложений",
  expiredTitle: "Подписка закончилась",
  expiredHint: "Продлите её, и VPN заработает с теми же настройками — ничего переустанавливать не нужно",
  limitedTitle: "Трафик закончился",
  limitedHint: "Продлите подписку или докупите трафик, и VPN снова заработает",
  disabledTitle: "Подписка отключена",
  disabledHint: "Напишите в поддержку, чтобы узнать причину",
  renew: "Продлить подписку",
  cabinet: "Кабинет",
  bot: "Бот",
  support: "Поддержка",
  language: "Язык",
  notFound: "Подписка не найдена",
  notFoundHint: "Проверьте ссылку или попросите новую в поддержке",
  scanTitle: "Подключить телефон",
  scanHint: "Наведите камеру телефона на код — откроется эта страница с пошаговой настройкой",
  orPick: "Или выберите устройство",
  subscriptionLink: "Ссылка подписки",
  loadError: "Не удалось загрузить инструкцию. Обновите страницу.",
};

const DICTS: Record<string, Record<Key, string>> = { en: EN, ru: RU };

/** Our own words: Russian or English (the config's texts cover its own locales). */
export function translator(lang: string) {
  const dict = DICTS[lang] ?? EN;
  return (key: Key, vars: Record<string, string | number> = {}) =>
    dict[key].replace(/\{\{(\w+)\}\}/g, (_, name: string) => String(vars[name] ?? ""));
}

export type T = ReturnType<typeof translator>;

export const LangContext = createContext<{ lang: string; t: T }>({ lang: "en", t: translator("en") });
export const useLang = () => useContext(LangContext);

/** The saved choice, else the browser's, else the config's first, among the config's locales. */
export function initialLang(locales: string[]): string {
  const saved = (() => {
    try {
      return localStorage.getItem("subpage_lang");
    } catch {
      return null;
    }
  })();
  const browser = navigator.languages.map((l) => l.slice(0, 2));
  return [saved, ...browser].find((l): l is string => !!l && locales.includes(l)) ?? locales[0] ?? "en";
}

export function saveLang(lang: string) {
  try {
    localStorage.setItem("subpage_lang", lang);
  } catch {
    // private mode: the choice lasts this visit
  }
}
