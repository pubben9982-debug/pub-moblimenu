"use strict";

(function () {
  var key = "cip_device_id";
  var menu = document.getElementById("pub-original-menu");
  var entry = document.getElementById("pub-menu-entry");
  var home = document.getElementById("pub-qr-entry");
  var create = document.getElementById("pub-new-id");
  var status = document.getElementById("pub-entry-status");

  function valid(value) {
    return typeof value === "string" && /^[0-9]{4}$/.test(value);
  }

  function storedId() {
    var id;
    try {
      id = window.localStorage.getItem(key);
      if (valid(id)) return id;
    } catch (error) {}
    try {
      id = window.sessionStorage.getItem(key);
      if (valid(id)) return id;
    } catch (error) {}
    try {
      var cookie = ("; " + document.cookie).match(/;\s*cip_device_id=([0-9]{4})(?:;|$)/);
      if (cookie) return cookie[1];
    } catch (error) {}
    return "";
  }

  function loadAsset(path, complete) {
    var node = document.createElement("script");
    node.src = path;
    node.onload = node.onerror = complete;
    document.body.appendChild(node);
  }

  function openMenu(id) {
    window.CIP_ENTRY_PUB_ID = id;
    create.disabled = true;
    entry.hidden = true;
    menu.style.display = "";
    loadAsset("app-entry189.js", function () {
      loadAsset("failsafe-entry189.js", function () {});
    });
  }

  var saved = storedId();
  if (saved) {
    openMenu(saved);
    return;
  }

  var local = window.location.origin === home.origin &&
    window.location.pathname.replace(/(?:\/index\.html|\/)$/, "") === home.pathname.replace(/\/$/, "");
  if (!local) {
    home.hidden = false;
    return;
  }

  create.hidden = false;
  create.onclick = function () {
    // Recheck because another tab may have persisted the original ID since opening.
    var existing = storedId();
    if (existing) {
      openMenu(existing);
      return;
    }
    try {
      var random = new Uint32Array(1);
      window.crypto.getRandomValues(random);
      var candidate = ("0000" + (random[0] % 10000)).slice(-4);
      window.localStorage.setItem(key, candidate);
      var persisted = window.localStorage.getItem(key);
      if (!valid(persisted)) throw new Error("Pub-ID could not be persisted");
      openMenu(persisted);
    } catch (error) {
      status.textContent = "Menuen kunne ikke gemme et Pub-ID. Åbn QR-koden i din almindelige browser, eller spørg bartenderen.";
    }
  };
}());
