// 由 to-card-view.mjs 生成。重新生成的命令见 AI 回复 Spec 的视觉基线。
var replyCardView = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // features/chat-messages/assistant-reply/property-recommendations/to-card-view.mjs
  var to_card_view_exports = {};
  __export(to_card_view_exports, {
    toCardView: () => toCardView
  });

  // _shared/certification/reference.mjs
  var uncertifiedKeys = /* @__PURE__ */ new Set(["none", "uncertified"]);
  function resolveCertifications(codes, dictionary) {
    const items = [];
    for (const code of new Set(codes)) {
      if (uncertifiedKeys.has(code)) continue;
      const entry = dictionary.find((item) => item.key === code);
      if (entry?.label && !entry.label.includes("\u672A\u8BA4\u8BC1")) items.push(entry);
    }
    return items.sort((left, right) => (left.sortOrder ?? 999) - (right.sortOrder ?? 999));
  }

  // _shared/formatting/reference.mjs
  function formatAmount(amount, unit = "\u5143/\u6708", empty = "\u4EF7\u683C\u5F85\u5B9A") {
    if (!Number.isFinite(amount) || amount < 0) return empty;
    return `${Number(amount.toFixed(2))}${unit ?? ""}`;
  }
  function formatAreaRange(min, max, unit = "\u33A1", empty = "--") {
    const hasMin = Number.isFinite(min) && min > 0;
    const hasMax = Number.isFinite(max) && max > 0;
    if (!hasMin && !hasMax) return empty;
    if (!hasMin) return `${Math.trunc(max)}${unit}`;
    if (!hasMax || min === max) return `${Math.trunc(min)}${unit}`;
    return `${Math.trunc(min)}-${Math.trunc(max)}${unit}`;
  }
  function formatRoomLayout({ bedroom, hall, washroom, kitchen }, empty = "--") {
    const rooms = [[bedroom, "\u5BA4"], [hall, "\u5385"], [washroom, "\u536B"], [kitchen, "\u53A8"]];
    return rooms.filter(([count]) => Number.isInteger(count) && count > 0).map(([count, unit]) => `${count}${unit}`).join("") || empty;
  }

  // features/chat-messages/assistant-reply/property-recommendations/to-card-view.mjs
  var certificationLabel = "\u8717\u91CC\u8BA4\u8BC1";
  var pricePattern = /^(\d+(?:\.\d+)?(?:e[+-]?\d+)?)(?:-(\d+(?:\.\d+)?(?:e[+-]?\d+)?))?$/i;
  function titleFor({ source, apartmentName, roomTypeName, roomNumber }) {
    const apartment = apartmentName.trim() || "\u516C\u5BD3\u540D\u79F0\u5F85\u786E\u8BA4";
    const roomType = roomTypeName.trim() || "\u623F\u578B\u540D\u79F0\u5F85\u786E\u8BA4";
    const title = `${apartment} \xB7 ${roomType}`;
    if (source.trim() === "unit") {
      return `${title} \xB7 ${roomNumber?.trim() || "\u623F\u95F4\u53F7\u5F85\u786E\u8BA4"}`;
    }
    return title;
  }
  function certificationFor(codes, dictionary) {
    const certified = resolveCertifications(codes, dictionary).some(({ label }) => label === certificationLabel);
    return certified ? certificationLabel : null;
  }
  function dictionaryLabels(codes, dictionary) {
    const labels = /* @__PURE__ */ new Set();
    for (const code of codes) {
      const key = code.trim().toLowerCase();
      if (!key) continue;
      const label = dictionary.find((entry) => entry.key.toLowerCase() === key)?.label.trim();
      if (label) labels.add(label);
    }
    return [...labels];
  }
  function tagsFor(recommendation, unitType, orientation) {
    const tags = [];
    const { match, source, highlights, areaMin, areaMax } = recommendation;
    if (match === "exact") tags.push({ kind: "exact", text: "\u7CBE\u51C6\u5339\u914D" });
    if (match === "near") tags.push({ kind: "near", text: "\u76F8\u8FD1\u63A8\u8350" });
    tags.push({ kind: "fixed", text: formatRoomLayout(recommendation, "\u623F\u578B\u7ED3\u6784\u6682\u672A\u786E\u8BA4") });
    const unitTypes = dictionaryLabels(recommendation.unitType, unitType);
    tags.push({ kind: "fixed", text: unitTypes.join("/") || "\u6237\u578B\u6682\u672A\u786E\u8BA4" });
    tags.push({ kind: "fixed", text: formatAreaRange(areaMin, areaMax, "\u33A1", "\u9762\u79EF\u6682\u672A\u786E\u8BA4") });
    const orientations = dictionaryLabels(recommendation.orientation, orientation);
    const direction = source.trim() === "roomtype" ? orientations.join("/") : orientations[0];
    tags.push({ kind: "fixed", text: direction || "\u671D\u5411\u6682\u672A\u786E\u8BA4" });
    for (const highlight of highlights) {
      const text = highlight.trim();
      if (text) tags.push({ kind: "extra", text });
    }
    return tags;
  }
  function addressFor({ district, address }, districtNames) {
    const code = district.trim();
    const street = address.trim();
    const mapped = code && Object.hasOwn(districtNames, code) ? districtNames[code].trim() : "";
    const districtName = mapped || (/^\d+$/.test(code) ? "" : code);
    if (!districtName || !street || street.includes(districtName)) {
      return street || districtName || "\u5730\u5740\u5F85\u786E\u8BA4";
    }
    return `${districtName} \xB7 ${street}`;
  }
  function distanceFor(meters) {
    if (meters === null) return "\xB7 \u8DDD\u79BB\u5F85\u786E\u8BA4";
    return meters < 1e3 ? `${Math.round(meters)} m` : `${(meters / 1e3).toFixed(1)} km`;
  }
  function minutesFor(minutes) {
    return minutes === null ? "\u5F85\u786E\u8BA4" : `\u7EA6 ${Math.round(minutes)} \u5206\u949F`;
  }
  function stopFor({ name, meters, drivingMinutes, transitMinutes }) {
    return {
      destination: name || "\u76EE\u7684\u5730\u5F85\u786E\u8BA4",
      distance: distanceFor(meters),
      modes: [
        { kind: "driving", text: minutesFor(drivingMinutes) },
        { kind: "transit", text: minutesFor(transitMinutes) }
      ]
    };
  }
  function displayAmount(price) {
    const match = pricePattern.exec(price);
    if (!match) return null;
    const amounts = match.slice(1).map(Number).filter((value) => Number.isFinite(value) && value > 0);
    const formattedAmounts = new Set(amounts.map((value) => formatAmount(value, null)));
    formattedAmounts.delete("0");
    return [...formattedAmounts].join("-") || null;
  }
  function rentFor(price) {
    const amount = displayAmount(price);
    return amount === null ? { amount: null, unit: null, pending: "\u79DF\u91D1\u6682\u672A\u786E\u8BA4" } : { amount, unit: "\u5143/\u6708", pending: null };
  }
  function toCardView(recommendation, { certification = [], unitType = [], orientation = [], districtNames = {} } = {}) {
    return {
      coverUrl: recommendation.images[0]?.url ?? null,
      certLabel: certificationFor(recommendation.certificationLevel, certification),
      title: titleFor(recommendation),
      tags: tagsFor(recommendation, unitType, orientation),
      address: addressFor(recommendation, districtNames),
      trip: recommendation.places.slice(0, 2).map(stopFor),
      rent: rentFor(recommendation.price)
    };
  }
  return __toCommonJS(to_card_view_exports);
})();
