"use strict";

(function () {
  var idNode = document.getElementById("deviceId");

  // Den normale app er startet korrekt. Gør ingenting.
  if (!idNode || String(idNode.innerHTML).replace(/^\s+|\s+$/g, "") !== "----") {
    return;
  }

  function el(id) {
    return document.getElementById(id);
  }

  function trim(value) {
    return String(value || "").replace(/^\s+|\s+$/g, "");
  }

  function hasClass(node, name) {
    return new RegExp("(^|\\s)" + name + "(\\s|$)").test(node.className || "");
  }

  function addClass(node, name) {
    if (node && !hasClass(node, name)) {
      node.className = trim((node.className || "") + " " + name);
    }
  }

  function removeClass(node, name) {
    if (node) {
      node.className = trim(String(node.className || "").replace(new RegExp("(^|\\s)" + name + "(?=\\s|$)", "g"), " ").replace(/\s+/g, " "));
    }
  }

  function setText(node, value) {
    if (!node) return;
    if (typeof node.textContent !== "undefined") node.textContent = value;
    else node.innerText = value;
  }

  var pubId = window.CIP_ENTRY_PUB_ID;
  if (!/^[0-9]{4}$/.test(pubId)) return;
  setText(idNode, pubId);
  setText(el("bigDeviceId"), pubId);

  var localConfig =
    window.PUBMENU_CONFIG && typeof window.PUBMENU_CONFIG === "object"
      ? window.PUBMENU_CONFIG
      : {};

  function buildPubIdUrl(url, version) {
    var base = String(url || "");
    if (!base) return "";
    return base + (base.indexOf("?") === -1 ? "?" : "&") +
      "id=" + encodeURIComponent(pubId) +
      (version ? "&v=" + encodeURIComponent(version) : "");
  }

  var urls = {
    drinksBtn: buildPubIdUrl(localConfig.drinksUrl || "http://192.168.0.50:8080/drinkskort/", "15"),
    jukeboxBtn: buildPubIdUrl(localConfig.jukeboxUrl || "http://192.168.0.50:5055/", "15"),
    pizzaBtn: String(localConfig.pizzaUrl || "http://192.168.0.50:8091/pizza"),
    cardBtn: buildPubIdUrl(localConfig.clipsUrl || "http://192.168.0.50:8080/klippekort.html", "15"),
    gamesBtn: buildPubIdUrl(localConfig.gamesUrl || "http://192.168.0.50:8080/mobilspil/", "1"),
    prizesBtn: buildPubIdUrl(localConfig.prizesUrl, "")
  };

  var pendingUrl = "";
  var wifiPassword = String(
    localConfig.wifiPassword || ""
  );
  setText(el("wifiNameValue"), String(localConfig.wifiName || "Pubbens gæstenetværk"));
  setText(el("wifiPasswordValue"), wifiPassword || "—");

  function closeWifi() {
    addClass(el("wifiModal"), "hidden");
    pendingUrl = "";
  }

  function showWifi(url) {
    pendingUrl = url;
    if (el("continueLocalBtn")) el("continueLocalBtn").setAttribute("href", url);
    if (el("wifiModal")) {
      removeClass(el("wifiModal"), "hidden");
    } else {
      window.location.href = url;
    }
  }

  function bindClick(node, handler) {
    if (!node) return;
    if (node.addEventListener) node.addEventListener("click", handler, false);
    else if (node.attachEvent) node.attachEvent("onclick", handler);
    else node.onclick = handler;
  }

  function bindMenu(buttonId, url) {
    var button = el(buttonId);
    if (!url) {
      if (button) button.disabled = true;
      return;
    }
    bindClick(button, function () {
      showWifi(url);
    });
  }

  bindMenu("drinksBtn", urls.drinksBtn);
  bindMenu("jukeboxBtn", urls.jukeboxBtn);
  bindMenu("pizzaBtn", urls.pizzaBtn);
  bindMenu("cardBtn", urls.cardBtn);
  bindMenu("gamesBtn", urls.gamesBtn);
  bindMenu("prizesBtn", urls.prizesBtn);

  if (String(el("continueLocalBtn").tagName || "").toUpperCase() !== "A") bindClick(el("continueLocalBtn"), function () {
    var url = pendingUrl;
    if (!url) {
      closeWifi();
      return;
    }
    pendingUrl = "";
    addClass(el("wifiModal"), "hidden");
    window.location.href = url;
  });

  bindClick(el("closeWifiModal"), closeWifi);

  bindClick(el("wifiModal"), function (event) {
    event = event || window.event;
    if (event && (event.target || event.srcElement) === el("wifiModal")) closeWifi();
  });

  bindClick(el("showIdBtn"), function () {
    removeClass(el("idModal"), "hidden");
  });

  bindClick(el("closeIdModal"), function () {
    addClass(el("idModal"), "hidden");
  });

  bindClick(el("idModal"), function (event) {
    event = event || window.event;
    if (event && (event.target || event.srcElement) === el("idModal")) addClass(el("idModal"), "hidden");
  });

  // Gammel Samsung-browser: kopi-knappen er bonus, ikke nødvendig for menuen.
  bindClick(el("copyWifi"), function () {
    setText(
      el("copyWifi"),
      wifiPassword ? "Kode: " + wifiPassword : "Wi-Fi-kode mangler"
    );
    window.setTimeout(function () {
      setText(el("copyWifi"), "Kopiér kode");
    }, 1800);
  });

  window.CIP_LEGACY_FAILSAFE = true;
}());
