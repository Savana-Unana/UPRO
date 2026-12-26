import { mateSubBiomes, subBiomeOptions } from '../../utils/biomeData.js'
/* eslint-disable no-unused-vars */
import { useEffect } from 'react'
import { buildTypeComboStats, buildTypingStats } from '../../utils/typingStats.js'
import { buildEvolutionStageIndex, fetchMateBuckets, getBiomeImagePath, getMateStatus } from '../../utils/mateData'

const pageStyles = ""

export default function AnimatrixPage() {
  useEffect(() => {
    document.title = '⊙'
    document.body.className = "animatrix-page"
    document.body.classList.toggle("amo-animatrix", sessionStorage.getItem("upro_amo_animatrix_scale") === "true")
    document.body.setAttribute('style', "")

    let currentMode = "base";
    let statsTypeFilter = null;
    let animatrixData = [];
    let allData = {}; // store all JSON data for cross-referencing
    let typesData = [];
    let abilitiesData = [];
    let currentDetailMate = null;
    let listCostumeMode = false;
    let listCostumeReturnMode = "base";
    let listCostumeSourceMate = null;
    let rightClickSearchId = "";
    let idOrderRank = new Map();
    let sortMode = "id";
    let subBiomeOptionsByBiome = {};
    let versionInfoByName = new Map();
    let evolutionStageIndexes = new Map();
    const nullTypeFilterValue = "__null__";
    const genderSplitLabels = new Map([
      ["100/0", "Male"],
      ["0/100", "Female"],
      ["50/50", "Gender Even Split"],
      ["0/0", "No Defined Gender"],
      ["100/100", "Differently Gendered Entities"]
    ]);

    const normalizeGenderSplit = value => {
      const split = String(value || "").trim();
      return !split || /^(?:undefined|null|ungathered)$/i.test(split) ? "0/0" : split;
    };
    const getGenderSplitLabel = value => {
      const split = normalizeGenderSplit(value);
      const explicitLabel = genderSplitLabels.get(split);
      if (explicitLabel) return explicitLabel;
      const match = split.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
      if (!match) return split;
      const male = Number(match[1]);
      const female = Number(match[2]);
      if (male === female) return "Gender Even Split";
      return male > female ? `${male}% Male` : `${female}% Female`;
    };

      const animatrix = document.getElementById("animatrix");
      const gridView = document.getElementById("gridView");
      const listView = document.getElementById("listView");
      const listModeActions = document.getElementById("listModeActions");
      const search = document.getElementById("search");

      // custom filter UI elements
      const typeFilterWrapper = document.getElementById("typeFilterWrapper");
      const typeToggle = document.getElementById("typeToggle");
      const typePanel = document.getElementById("typePanel");
      const typeOptionsEl = document.getElementById("typeOptions");
      const clearTypes = document.getElementById("clearTypes");
      const type2FilterWrapper = document.getElementById("type2FilterWrapper");
      const type2Toggle = document.getElementById("type2Toggle");
      const type2Panel = document.getElementById("type2Panel");
      const type2OptionsEl = document.getElementById("type2Options");
      const clearTypes2 = document.getElementById("clearTypes2");

      const paraFilterWrapper = document.getElementById("paraFilterWrapper");
      const paraToggle = document.getElementById("paraToggle");
      const paraPanel = document.getElementById("paraPanel");
      const paraOptionsEl = document.getElementById("paraOptions");
      const clearParas = document.getElementById("clearParas");
      const genderToggle = document.getElementById("genderToggle");
      const genderPanel = document.getElementById("genderPanel");
      const genderOptionsEl = document.getElementById("genderOptions");
      const clearGenders = document.getElementById("clearGenders");
      const versionToggle = document.getElementById("versionToggle");
      const versionPanel = document.getElementById("versionPanel");
      const versionOptionsEl = document.getElementById("versionOptions");
      const clearVersions = document.getElementById("clearVersions");
      const versionBasis = document.getElementById("versionBasis");
      const databaseTabFilterWrapper = document.getElementById("databaseTabFilterWrapper");
      const databaseTabToggle = document.getElementById("databaseTabToggle");
      const databaseTabPanel = document.getElementById("databaseTabPanel");
      const databaseTabOptionsEl = document.getElementById("databaseTabOptions");
      const clearDatabaseTabs = document.getElementById("clearDatabaseTabs");
      const biomeFilterWrapper = document.getElementById("biomeFilterWrapper");
      const biomeToggle = document.getElementById("biomeToggle");
      const biomePanel = document.getElementById("biomePanel");
      const biomeOptionsEl = document.getElementById("biomeOptions");
      const clearBiomes = document.getElementById("clearBiomes");
      const subBiomeFilterWrapper = document.getElementById("subBiomeFilterWrapper");
      const subBiomeToggle = document.getElementById("subBiomeToggle");
      const subBiomePanel = document.getElementById("subBiomePanel");
      const subBiomeOptionsEl = document.getElementById("subBiomeOptions");
      const clearSubBiomes = document.getElementById("clearSubBiomes");
      const sequenceFilterWrapper = document.getElementById("sequenceFilterWrapper");
      const sequenceToggle = document.getElementById("sequenceToggle");
      const sequencePanel = document.getElementById("sequencePanel");
      const sequenceOptionsEl = document.getElementById("sequenceOptions");
      const clearSequences = document.getElementById("clearSequences");
      const bonusToggle = document.getElementById("bonusToggle");
      const bonusPanel = document.getElementById("bonusPanel");
      const bonusOptionsEl = document.getElementById("bonusOptions");
      const clearBonuses = document.getElementById("clearBonuses");
      const statusFilterWrapper = document.getElementById("statusFilterWrapper");
      const statusToggle = document.getElementById("statusToggle");
      const statusPanel = document.getElementById("statusPanel");
      const statusOptionsEl = document.getElementById("statusOptions");
      const stageFilterWrapper = document.getElementById("stageFilterWrapper");
      const stageToggle = document.getElementById("stageToggle");
      const stagePanel = document.getElementById("stagePanel");
      const stageOptionsEl = document.getElementById("stageOptions");
      const idSortView = document.getElementById("idSortView");
      const appearanceSortView = document.getElementById("appearanceSortView");
      const animatrixSubtitle = document.getElementById("animatrixSubtitle");
      const searchHelpButton = document.getElementById("searchHelpButton");
      const searchResultCount = document.getElementById("searchResultCount");
      const searchHelpModal = document.getElementById("searchHelpModal");
      const closeSearchHelpButton = document.getElementById("closeSearchHelp");

      const modal = document.getElementById("detailsModal");
      const closeModal = document.getElementById("closeModal");
      const nextMate = document.getElementById("nextMate");
      const prevMate = document.getElementById("prevMate");
      const modeBadge = document.getElementById("modeBadge");
      const allowedRarities = new Set(["Normal", "Mode", "Shiver", "Paragon", "Pseudogon"]);
      const eventOrder = { "extra-sequence": 0, halloween: 1, winter: 2, fools: 3, anti: 4 };
      let sequences = [];
      let sequenceMembers = new Map();
      const antiRealmNames = new Set(["aurorial", "axoloth", "axolth", "salelesure", "accelotl", "placibial", "citrinel", "borealing"]);
      const databaseModes = ["base", "sacred", "ace", "goner", "event", "costumes"];
      const databaseModeLabels = {
        base: "Base",
        sacred: "Sacred",
        ace: "Ace",
        goner: "Goner",
        event: "Event",
        costumes: "Costumes"
      };
      const databaseModeRank = { base: 0, sacred: 1, ace: 2, goner: 3, event: 4, costumes: 5 };

      function closeSearchHelp() {
        searchHelpModal.classList.add("hidden");
        searchHelpButton.setAttribute("aria-expanded", "false");
      }

      searchHelpButton.addEventListener("click", event => {
        event.stopPropagation();
        searchHelpModal.classList.remove("hidden");
        searchHelpButton.setAttribute("aria-expanded", "true");
      });

      closeSearchHelpButton.addEventListener("click", closeSearchHelp);
      searchHelpModal.addEventListener("click", event => {
        if (event.target === searchHelpModal) closeSearchHelp();
      });

      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !searchHelpModal.classList.contains("hidden")) closeSearchHelp();
      });
      let biomeOptions = [
        "Lake",
        "Forest",
        "Desert",
        "River",
        "Mountains",
        "Plains",
        "Circus",
        "Dead Zone",
        "Ice-Caps",
        "Ranch",
        "Volcano",
        "Axo-Skerry",
        "Alcatraz",
        "Jungle",
        "Borgo Slor",
        "Big City",
        "Ocean",
        "Caverns",
        "Swamp",
        "Shiver Co.",
        "I'eland",
        "Factory"
      ];
      let versionOptions = [];
      let crossTabFormsByRef = new Map();
      let mateByName = new Map();
      const borgoSlorSourceName = "Borgo Slor";
      const borgoSlorTextNodes = new Map();
      let borgoSlorViewportFrame = 0;
      let borgoSlorObserver = null;

      function normalizeBorgoSlorName(name) {
        return String(name || "").trim().toLowerCase();
      }

      function isElementInViewport(el) {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 &&
          rect.height > 0 &&
          rect.bottom > 0 &&
          rect.right > 0 &&
          rect.top < window.innerHeight &&
          rect.left < window.innerWidth;
      }

      function clearBorgoSlorTextTransforms() {
        borgoSlorTextNodes.forEach(({ original, replacement }, node) => {
          if (node.isConnected && node.nodeValue === replacement) {
            node.nodeValue = original;
          }
        });
        borgoSlorTextNodes.clear();
      }

      function replaceBorgoSlorTextNode(node, replacementText) {
        const original = node.nodeValue;
        const leadingWhitespace = original.match(/^\s*/)?.[0] || "";
        const trailingWhitespace = original.match(/\s*$/)?.[0] || "";
        const replacement = `${leadingWhitespace}${replacementText}${trailingWhitespace}`;
        borgoSlorTextNodes.set(node, { original, replacement });
        node.nodeValue = replacement;
      }

      function transformVisibleTextWithin(root) {
        if (!root || !isElementInViewport(root)) return;

        const textNodes = [];
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let textNode = walker.nextNode();
        while (textNode) {
          if (textNode.textContent.trim()) textNodes.push(textNode);
          textNode = walker.nextNode();
        }

        textNodes.forEach(node => {
          if (!node.parentElement || !isElementInViewport(node.parentElement)) return;
          const replacementText = node.parentElement.closest(".animatrix-header h1")
            ? `The ${borgoSlorSourceName}`
            : borgoSlorSourceName;
          replaceBorgoSlorTextNode(node, replacementText);
        });
      }

      function transformBorgoSlorStatsLine(root) {
        if (!root || !isElementInViewport(root)) return;

        const textNodes = [];
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let textNode = walker.nextNode();
        while (textNode) {
          if (textNode.textContent.trim()) textNodes.push(textNode);
          textNode = walker.nextNode();
        }
        if (!textNodes.length) return;

        const lineText = textNodes.map(node => node.nodeValue).join(" ").replace(/\s+/g, " ").trim();
        const keptPhrases = [];
        if (/\bCurrent Highest\b/i.test(lineText)) keptPhrases.push("Current Highest");
        if (/\bTotal\b/i.test(lineText)) keptPhrases.push("Total");

        const otherWords = lineText
          .replace(/\bCurrent Highest\b/gi, "")
          .replace(/\bTotal\b/gi, "")
          .replace(/-?\d+(?:\.\d+)?(?:\/-?\d+(?:\.\d+)?)?/g, "")
          .replace(/[^A-Za-z]+/g, "");
        const numbers = lineText.match(/-?\d+(?:\.\d+)?(?:\/-?\d+(?:\.\d+)?)?/g) || [];
        if (otherWords) {
          keptPhrases.push(numbers.length ? `${borgoSlorSourceName}:` : borgoSlorSourceName);
        }

        const replacementLine = [...keptPhrases, ...numbers].join(" ");
        replaceBorgoSlorTextNode(textNodes[0], replacementLine);
        textNodes.slice(1).forEach(node => replaceBorgoSlorTextNode(node, ""));
      }

      function scheduleBorgoSlorViewportUpdate() {
        if (borgoSlorViewportFrame) return;
        borgoSlorViewportFrame = window.requestAnimationFrame(() => {
          borgoSlorViewportFrame = 0;
          updateBorgoSlorViewportTransforms();
        });
      }

      function updateBorgoSlorViewportTransforms() {
        if (window.uproBorgoSlor) { borgoSlorObserver?.disconnect(); return; }
        borgoSlorObserver?.disconnect();
        clearBorgoSlorTextTransforms();

        const cards = Array.from(animatrix.querySelectorAll(".card"));
        const borgoCard = cards.find(card =>
          normalizeBorgoSlorName(card.__mate?.name) === normalizeBorgoSlorName(borgoSlorSourceName) &&
          card.classList.contains("borgo-slor-hover")
        );
        const page = document.getElementById("animatrixPage");

        page?.classList.toggle("borgo-slor-active", Boolean(borgoCard));

        if (borgoCard) transformVisibleTextWithin(page);
        if (page && borgoSlorObserver) borgoSlorObserver.observe(page, {
          attributes: true,
          attributeFilter: ["class", "hidden", "style", "aria-hidden"],
          childList: true,
          characterData: true,
          subtree: true
        });
      }

      function normalizeOrderName(name) {
        return String(name || "").trim().replace(/\s*\([^)]*\)\s*$/g, "").toLowerCase();
      }

      function rebuildIdOrderRank(orderData) {
        idOrderRank = new Map();
        (Array.isArray(orderData) ? orderData : []).forEach((name, index) => {
          const normalized = normalizeOrderName(name);
          if (!normalized || antiRealmNames.has(normalized) || idOrderRank.has(normalized)) return;
          idOrderRank.set(normalized, idOrderRank.size);
        });
      }

      function getConfiguredIdOrder(mate) {
        // A variant belongs to its own category's ID. Its evolution-line ref
        // is for cross-form navigation and must not make later stages inherit
        // the first stage's ID (for example, Sacred Bearosion is Bearosion).
        const candidates = [mate?.name, mate?.__groupName, mate?.ref];
        for (const candidate of candidates) {
          const rank = idOrderRank.get(normalizeOrderName(candidate));
          if (Number.isInteger(rank)) {
            mate.__hasConfiguredIdOrder = true;
            return rank;
          }
        }
        mate.__hasConfiguredIdOrder = false;
        return null;
      }

      function annotateMateOrder(mode, mates) {
        (mates || []).forEach((mate, index) => {
          mate.__mode = mode;
          mate.__order = index;
          mate.__idOrder = getConfiguredIdOrder(mate);
        });
        return mates || [];
      }

      function getRarities(mate) {
        const raw = mate?.rarity;
        let list = [];

        if (Array.isArray(raw)) {
          list = raw;
        } else if (typeof raw === "string") {
          list = raw.split(/[,+|/]/g).map(x => x.trim()).filter(Boolean);
        } else if (raw !== undefined && raw !== null) {
          list = [String(raw).trim()];
        }

        const normalized = [];
        list.forEach(r => {
          if (allowedRarities.has(r) && !normalized.includes(r)) normalized.push(r);
        });

        if (!normalized.length) return ["Normal"];
        if (normalized.length > 1) return normalized.filter(r => r !== "Normal");
        return normalized;
      }
      function getParagonOf(mate) {
        return String(mate?.paragonOf || "").trim();
      }
      const hasRarity = (mate, rarity) => getRarities(mate).includes(rarity);
      const isMode = mate => hasRarity(mate, "Mode");
      const isShiver = mate => hasRarity(mate, "Shiver");
      const isParagon = mate => hasRarity(mate, "Paragon");
      const isPseudogon = mate => hasRarity(mate, "Pseudogon");

      const isMissingNo = m =>
        (
          m.name === "MissingNo" ||
          m.name === "L.MissingNo" ||
          (m.image || "").includes("MissingNo") ||
          (m.mode === "goner" && ["mois.png", "mos.png", "l.mos.png"].some(marker => (m.image || "").toLowerCase().includes(marker)))
        );
      const isOnes = m => m.name === "Ones";
      const isSpecial = m => isMissingNo(m) || isOnes(m);
      const hasImage = m => getMateStatus(m) === "finalized";
      const isDesigned = m => !isMissingNo(m) && !isOnes(m);
      const isFinalized = m => getMateStatus(m) === "finalized";
      const isConceptualized = m => getMateStatus(m) === "conceptualized";
      const isNonFinalized = m => getMateStatus(m) === "nonfinalized";

      function getMateVersions(mate) {
        if (!mate) return [];
        if (typeof mate.firstScannableUpdate === "string" && mate.firstScannableUpdate.trim()) return [normalizeVersionLabel(mate.firstScannableUpdate)];
        if ((mate.mode || "") === "costumes" && typeof mate.versions === "string" && mate.versions.trim()) return [normalizeVersionLabel(mate.versions)];
        if (Array.isArray(mate.version)) return mate.version.filter(Boolean).map(v => normalizeVersionLabel(v)).filter(Boolean);
        if (typeof mate.version === "string" && mate.version.trim()) return [normalizeVersionLabel(mate.version)];
        if (typeof mate.Version === "string" && mate.Version.trim()) return [normalizeVersionLabel(mate.Version)];
        return [];
      }

      function normalizeVersionLabel(label) {
        const normalized = String(label || "").trim().replace(/^Demo\s+/i, "Update ");
        const updateMatch = normalized.match(/^(Update\s+\d+(?:\.\d+)?)/i);
        return updateMatch ? updateMatch[1] : normalized;
      }

      function getVersionSortValue(label) {
        const normalized = normalizeVersionLabel(label);
        const match = normalized.match(/^Update\s+(\d+(?:\.\d+)?)$/i);
        if (!match) return Number.POSITIVE_INFINITY;
        const value = Number(match[1]);
        return value === 0 ? 999 : value;
      }

      function compareVersionLabels(a, b) {
        const aLabel = normalizeVersionLabel(typeof a === "string" ? a : a?.name || "");
        const bLabel = normalizeVersionLabel(typeof b === "string" ? b : b?.name || "");
        const aValue = getVersionSortValue(aLabel);
        const bValue = getVersionSortValue(bLabel);
        if (Number.isFinite(aValue) && Number.isFinite(bValue) && aValue !== bValue) return aValue - bValue;
        if (Number.isFinite(aValue) !== Number.isFinite(bValue)) return Number.isFinite(aValue) ? -1 : 1;
        return aLabel.localeCompare(bLabel);
      }

      function rebuildVersionOptions() {
        const labels = new Set(versionInfoByName.keys());
        ["base", "sacred", "ace", "goner", "event", "costumes"].forEach(mode => {
          (allData[mode] || []).forEach(mate => {
            getMateVersions(mate).forEach(version => labels.add(version));
          });
        });
        versionOptions = Array.from(labels).sort(compareVersionLabels);
      }

      function rebuildVersionInfo(versions) {
        versionInfoByName = new Map();
        (Array.isArray(versions) ? versions : []).forEach(version => {
          const name = normalizeVersionLabel(typeof version === "string" ? version : version?.name);
          if (!name) return;
          versionInfoByName.set(name, typeof version === "object" ? version : { name });
        });
      }

      // mode buttons
      const modeButtons = Array.from(document.querySelectorAll(".mode-btn"));

      function isListViewActive() {
        return document.body.classList.contains("animatrix-list-view");
      }

      function shouldHideMateId(mate) {
        const mode = mate?.mode || mate?.__mode || currentMode;
        return mode === "ncanon" || getEventKey(mate) === "anti";
      }

      function formatListCardId(mate) {
        if (shouldHideMateId(mate)) return "";
        const displayId = getMateDisplayId(mate);
        if (displayId === null) return "????";
        const sign = displayId < 0 ? "-" : "";
        return `${sign}${String(Math.abs(displayId)).padStart(4, "0")}`;
      }

      function normalizeSearchId(term) {
        const normalized = String(term || "").trim();
        if (!/^-?\d+$/.test(normalized)) return null;
        return Number(normalized);
      }

      function mateMatchesSearch(mate, term) {
        if (!term) return true;

        const absoluteStage = term.match(/^([1-3])\*$/);
        if (absoluteStage) {
          return getEvolutionStageInfo(mate).stages.has(Number(absoluteStage[1]));
        }

        const linePosition = term.match(/^(\d+)\/(\d+)$/);
        if (linePosition) {
          const position = Number(linePosition[1]);
          const length = Number(linePosition[2]);
          if (position < 1 || length < 1 || position > length) return false;
          return getEvolutionStageInfo(mate).positions.has(`${position}/${length}`);
        }

        const searchId = normalizeSearchId(term);
        if (searchId !== null) {
          return getMateDisplayId(mate) === searchId;
        }

        return (mate.name || "").toLowerCase().includes(term);
      }

      function showVariationsById(mate) {
        const displayId = getMateDisplayId(mate);
        if (displayId === null) return;

        rightClickSearchId = String(displayId);
        search.value = rightClickSearchId;
        listCostumeMode = false;
        listCostumeSourceMate = null;
        loadMode(currentMode);
        search.focus();
      }

      function isRightClickSearchActive() {
        return rightClickSearchId && (search.value || "").trim() === rightClickSearchId;
      }

      function setMainModeButton(mode) {
        const match = modeButtons.find(b => b.dataset.mode === mode);
        if (!match) return;
        modeButtons.forEach(b => b.classList.remove("active"));
        match.classList.add("active");
      }

      function findRelatedModeMate(mate, mode) {
        if (!mate || !Array.isArray(allData[mode])) return null;
        const mateRef = getResolvedMateRef(mate);
        const forms = crossTabFormsByRef.get(mateRef) || [];
        const exact = forms.find(form => form.mode === mode && !isMode(form));
        if (exact) return exact;

        const ref = getMateRef(mate);
        return allData[mode]
          .map(form => ({ ...form, mode }))
          .find(form => !isMode(form) && (getMateRef(form) === ref || getResolvedMateRef(form) === mateRef)) || null;
      }

      function getRelatedCostumes(mate) {
        if (!mate || !Array.isArray(allData.costumes)) return [];
        const mateRef = getResolvedMateRef(mate);
        const ownRef = getMateRef(mate);
        return allData.costumes
          .map(form => ({ ...form, mode: "costumes" }))
          .filter(form => {
            if (isMode(form)) return false;
            const costumeRef = getMateRef(form);
            return costumeRef === mateRef || costumeRef === ownRef || getResolvedMateRef(form) === mateRef;
          })
          .sort(compareByDisplayOrder);
      }

      function switchToRelatedMode(mode) {
        const targetMate = findRelatedModeMate(currentDetailMate, mode);
        if (!targetMate) return;
        listCostumeMode = false;
        listCostumeSourceMate = null;
        openDetails(targetMate);
      }

      function updateListModeActions() {
        if (!listModeActions) return;
        listModeActions.hidden = !isListViewActive();
        if (listModeActions.hidden) return;

        listModeActions.innerHTML = "";
        if (listCostumeMode) {
          const closeBtn = document.createElement("button");
          closeBtn.type = "button";
          closeBtn.textContent = "X";
          closeBtn.title = "Close costume list";
          closeBtn.addEventListener("click", () => {
            const sourceMate = listCostumeSourceMate;
            listCostumeMode = false;
            listCostumeSourceMate = null;
            loadMode("base");
            setMainModeButton("base");
            if (sourceMate) openDetails(sourceMate);
          });
          listModeActions.appendChild(closeBtn);
          return;
        }

        const detailMode = currentDetailMate?.mode || currentMode;
        const actions = [];
        if (detailMode === "sacred" || detailMode === "ace" || detailMode === "costumes") {
          actions.push({ label: "Base", mode: "base" });
        }
        if (detailMode !== "sacred") {
          actions.push({ label: "Sacred", mode: "sacred" });
        }
        if (detailMode !== "ace") {
          actions.push({ label: "Ace", mode: "ace" });
        }
        actions.push({ label: "Costumes", mode: "costumes" });

        actions.forEach(action => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = action.label;
          if (action.mode !== "costumes" && !findRelatedModeMate(currentDetailMate, action.mode)) {
            btn.disabled = true;
          }
          if (action.mode === "costumes" && !getRelatedCostumes(currentDetailMate).length) {
            btn.disabled = true;
          }
          btn.addEventListener("click", () => {
            if (action.mode === "costumes") {
              if (!currentDetailMate) return;
              listCostumeMode = true;
              listCostumeReturnMode = currentMode === "costumes" ? (listCostumeReturnMode || "base") : currentMode;
              listCostumeSourceMate = currentDetailMate;
              loadMode("costumes");
              setMainModeButton("costumes");
              updateListModeActions();
              return;
            }

            switchToRelatedMode(action.mode);
          });
          listModeActions.appendChild(btn);
        });
      }

      // Load shared ordering/info first
      fetch("data/info.json")
        .then(res => res.json())
        .then(info => {
          const infoTypings = Array.isArray(info?.typings) ? info.typings : [];
          typesData = infoTypings;
          if (Array.isArray(info?.biomes) && info.biomes.length) {
            biomeOptions = info.biomes;
          }
          subBiomeOptionsByBiome = info?.subBiomes && typeof info.subBiomes === "object" ? info.subBiomes : {};
          rebuildVersionInfo(info?.versions);
          populateFilterOptions(typesData, typeOptionsEl);
          populateFilterOptions(typesData, type2OptionsEl);
          populateFilterOptions(typesData, paraOptionsEl);
          populateFilterOptions(databaseModes.map(mode => ({ name: databaseModeLabels[mode], value: mode })), databaseTabOptionsEl);
          populateFilterOptions(biomeOptions, biomeOptionsEl);

          // load abilities and all mode JSONs
          return Promise.all([
            fetch("data/abilities.json").then(r => r.json()).catch(() => []),
            fetchMateBuckets({ includeNpc: false }),
            fetch("data/mates/idorder.json").then(r => r.json()).catch(() => []),
            fetch("data/mates/sequences.json").then(r => r.json()).catch(() => []),
          ]);
        })
        .then(([abilities, mateBuckets, idOrder, sequenceData]) => {
            abilitiesData = abilities || [];
            sequences = (Array.isArray(sequenceData) ? sequenceData : []).map(sequence => sequence.name).filter(Boolean);
            sequenceMembers = new Map((Array.isArray(sequenceData) ? sequenceData : []).map(sequence => [sequence.name, new Set(sequence.members || [])]));
            populateFilterOptions(sequences, sequenceOptionsEl);
            rebuildIdOrderRank(idOrder);
            allData = { 
              base: annotateMateOrder("base", mateBuckets.base || []), 
              sacred: annotateMateOrder("sacred", mateBuckets.sacred || []), 
              ace: annotateMateOrder("ace", mateBuckets.ace || []), 
              goner: annotateMateOrder("goner", mateBuckets.goner || []),
              ncanon: annotateMateOrder("ncanon", mateBuckets.ncanon || []), 
              costumes: annotateMateOrder("costumes", mateBuckets.costumes || []),
              evolution: mateBuckets.evolution || {},
              event: [] // initialize event
            };

            const eventOriginals = new Set(
              ["base", "goner", "ncanon"].flatMap(mode => (allData[mode] || [])
                .filter(mate => getEventKey(mate))
                .map(mate => `${getMateRef(mate)}:${getEventKey(mate)}`))
            );
            const lostMates = [];
            // Lost events belong in Base; other events use the Events tab.
            Object.entries(allData).forEach(([mode, mates]) => {
              if (mode === "event" || mode === "evolution" || mode === "costumes") return; // Keep formes and costumes available to their animate modals.
              allData[mode] = mates.filter(mate => {
                if ((mode === "sacred" || mode === "ace") &&
                    eventOriginals.has(`${getMateRef(mate)}:${getEventKey(mate)}`)) return true;
                if (getEventKey(mate) === "lost") {
                  // Lost alternate formes retain their own tabs and modal links.
                  if (mode === "ncanon" || mode === "sacred" || mode === "ace") return true;
                  mate.sourceMode = mode;
                  mate.mode = "base";
                  mate.__mode = "base";
                  lostMates.push(mate);
                  return false;
                }
                if (mate.event !== undefined && mate.event !== null) {
                  mate.sourceMode = mode;    // preserve original tab for event-specific logic
                  mate.mode = "event";       // mark it as event
                  mate.__mode = "event";
                  allData.event.push(mate);  // add to event list
                  return false;             // remove from original mode
                }
                return true; // keep in this mode
              });
            });

            allData.base.push(...lostMates);
            annotateMateOrder("base", allData.base);
            annotateMateOrder("event", allData.event);
            const uniqueFeatures = [...new Set(Object.values(allData)
              .flatMap(mates => Array.isArray(mates) ? mates : [])
              .flatMap(mate => Array.isArray(mate.uniqueFeature) ? mate.uniqueFeature : [mate.uniqueFeature])
              .map(feature => String(feature || "").trim())
              .filter(feature => feature && !/^(?:no entry yet\.?|ungathered|undefined|null)$/i.test(feature)))]
              .sort((left, right) => left.localeCompare(right));
            populateFilterOptions([
              "Paragons", "Pseudogons", "Shivers", "Acifiable", "Modes", "AI",
              ...uniqueFeatures
            ], bonusOptionsEl);
            rebuildRefIndexes();
            rebuildEvolutionStageIndexes();
            rebuildVersionOptions();
            populateFilterOptions(versionOptions, versionOptionsEl);
            const genderSplits = [...new Set(Object.values(allData)
              .flatMap(mates => Array.isArray(mates) ? mates : [])
              .map(mate => normalizeGenderSplit(mate.genderSplit)))]
              .sort((left, right) => {
                const specialRank = split => split === "0/0" ? 1 : split === "100/100" ? 2 : 0;
                const specialDifference = specialRank(left) - specialRank(right);
                if (specialDifference) return specialDifference;
                const [leftMale = 0, leftFemale = 0] = left.split("/").map(Number);
                const [rightMale = 0, rightFemale = 0] = right.split("/").map(Number);
                return (rightMale - rightFemale) - (leftMale - leftFemale) || left.localeCompare(right);
              });
            populateFilterOptions(genderSplits.map(split => ({
              name: getGenderSplitLabel(split),
              value: split
            })), genderOptionsEl);

            loadMode("base");

            const findLoadedEntry = wanted => Object.entries(allData)
              .filter(([mode]) => mode !== "evolution")
              .flatMap(([mode, mates]) => (Array.isArray(mates) ? mates : []).map(mate => ({ mode, mate })))
              .find(({ mate }) => String(mate.name || "").trim().toLowerCase() === wanted || String(mate.id ?? "") === wanted);
            const openLoadedEntry = value => {
              const entry = findLoadedEntry(String(value || "").trim().toLowerCase());
              if (!entry) return;
              loadMode(entry.mode === "event" ? "event" : entry.mode);
              updateDetails(entry.mate);
              modal.classList.remove("hidden");
            };

            const pendingAnimate = sessionStorage.getItem("upro_open_animate");
            if (pendingAnimate) {
              sessionStorage.removeItem("upro_open_animate");
              openLoadedEntry(pendingAnimate);
              const followupAnimate = sessionStorage.getItem("upro_followup_animate");
              if (followupAnimate) {
                sessionStorage.removeItem("upro_followup_animate");
                window.setTimeout(() => openLoadedEntry(followupAnimate), 1000);
              }
            }

            const requestedType = new URLSearchParams(window.location.search).get("type");
            const requestedEvent = new URLSearchParams(window.location.search).get("event");
            if (requestedType) {
              const input = Array.from(typeOptionsEl.querySelectorAll('input[type="checkbox"]')).find(option => option.value.toLowerCase() === requestedType.toLowerCase());
              if (input) { input.checked = true; loadMode("base"); }
            } else if (requestedEvent?.toLowerCase() === "halloween") {
              loadMode("event");
            }
          })

        .catch(err => {
          console.error("Failed to load JSON data", err);
        });

        const statsBtn = document.getElementById("statsBtn");
        const statsModal = document.getElementById("statsModal");
        const closeStats = document.getElementById("closeStats");
        const statsContent = document.getElementById("statsContent");

        statsBtn.onclick = () => {
          buildStats();
          statsModal.classList.remove("hidden");
          scheduleBorgoSlorViewportUpdate();
        };

        closeStats.onclick = () => {
          statsModal.classList.add("hidden");
          scheduleBorgoSlorViewportUpdate();
        };
        modal.addEventListener("click", event => {
          if (event.target === modal) modal.classList.add("hidden");
        });
        statsModal.addEventListener("click", event => {
          if (event.target === statsModal) statsModal.classList.add("hidden");
        });

        function getVisibleCardMates() {
          return Array.from(animatrix.querySelectorAll(".card"))
            .map(card => card.__mate)
            .filter(Boolean);
        }

        function buildStats() {
          const hasValidId = m => getMateDisplayId(m) !== null;
          const statsMode = currentMode;
          const statsModeLabel = statsMode === "database" ? "Database" : (databaseModeLabels[statsMode] || statsMode || "Current");
          const statsPool = statsMode === "base"
            ? [
                ...(allData.base || []).map(mate => ({ ...mate, mode: "base" })),
                ...(allData.event || [])
                  .filter(mate => (mate.sourceMode || "base") === "base")
                  .map(mate => ({ ...mate, mode: "event" }))
              ]
            : getVisibleCardMates();

          // -------------------- MODE STATS --------------------
          let modeHtml = `<section class="stats-section">
            <h2>${escapeHtml(statsModeLabel)} Stats</h2>
            <div class="mode-stats">`;

          // Card totals describe what is actually visible. ID-less entries
          // (such as Extra Sequences) still count as cards.
          const statsMons = statsPool;
          const totalCount = statsMons.length;
          const createdCount = statsMons.filter(isDesigned).length;
          const finalizedCount = statsMons.filter(isFinalized).length;

            modeHtml += `<div class="mode-item">
              <span class="mode-name"><b>${escapeHtml(statsModeLabel)}</b></span>
              <div class="mode-counts">
                <span>
                Designed: ${createdCount}/${totalCount}, Finalized: ${finalizedCount}/${totalCount}
              </span>
              </div>
            </div>`;

          modeHtml += `</div></section>`;

        // -------------------- MISSINGNO COUNT (current mode) --------------------
        const validMons = statsPool.filter(m => hasValidId(m));

        const missingNoMons = validMons.filter(isMissingNo);
        const highestId = statsPool
          .filter(m => !shouldHideMateId(m))
          .map(m => getMateDisplayId(m))
          .filter(id => Number.isFinite(id))
          .reduce((max, id) => Math.max(max, id), Number.NEGATIVE_INFINITY);
        const missingNoHtml = `<section class="stats-section">
          <p>Current Highest ID: ${Number.isFinite(highestId) ? highestId : "None"}</p>
          <p>Total MissingNo: ${missingNoMons.length}/${validMons.length}</p>
        </section><hr>`;

          // -------------------- TYPING STATS --------------------
          const baseMons = statsPool.filter(hasValidId);
          const sortedTypes = buildTypingStats(baseMons, m => hasImage(m) && !isSpecial(m));

          let typeHtml = `<section class="stats-section">
            <h2>Typing Stats (${escapeHtml(statsModeLabel)})</h2>
            <div class="typing-stats">`;

          sortedTypes.forEach(([type, t]) => {
            typeHtml += `<button type="button" class="type-item stats-filter-button" data-stats-filter="single" data-stats-primary="${escapeHtml(type)}">
              <span class="type-name"><b>${type}</b></span>
              <div class="type-counts">
                <span>All: ${t.all}/${t.allDen}</span> |
                <span>Primary: ${t.primary}/${t.primaryDen}</span> |
                <span>Secondary: ${t.secondary}/${t.secondaryDen}</span> |
                <span>Para: ${t.para}/${t.paraDen}</span> |
                <span>Solo: ${t.solo}/${t.soloDen}</span>
              </div>
            </button>`;
          });

          typeHtml += `</div></section>`;

          const comboRows = buildTypeComboStats(baseMons, typesData.map(type => type.name));
          let comboHtml = `<section class="stats-section">
            <h2>Type Combinations (${escapeHtml(statsModeLabel)})</h2>
            <div class="typing-stats combo-stats">`;
          comboRows.forEach(row => {
            const [primary, secondary = ""] = row.types;
            comboHtml += `<button type="button" class="type-item stats-filter-button" data-stats-filter="${row.kind}" data-stats-primary="${escapeHtml(primary)}" data-stats-secondary="${escapeHtml(secondary)}">
              <span class="type-name"><b>${escapeHtml(row.label)}</b></span>
              <span class="type-counts">${row.types.length === 1 ? row.count : `${row.count}+${row.paraCount}`}</span>
            </button>`;
          });
          comboHtml += `</div></section>`;

          statsContent.innerHTML = modeHtml + missingNoHtml + typeHtml + comboHtml;
          statsContent.querySelectorAll("[data-stats-filter]").forEach(button => {
            button.addEventListener("click", () => {
              const kind = button.dataset.statsFilter;
              const primary = button.dataset.statsPrimary || "";
              const secondary = button.dataset.statsSecondary || "";
              statsTypeFilter = { kind, primary, secondary };
              clearCheckboxes(typeOptionsEl);
              clearCheckboxes(type2OptionsEl);
              clearCheckboxes(paraOptionsEl);
              clearCheckboxes(genderOptionsEl);
              clearCheckboxes(versionOptionsEl);
              clearCheckboxes(databaseTabOptionsEl);
              clearCheckboxes(biomeOptionsEl);
              clearCheckboxes(subBiomeOptionsEl);
              clearCheckboxes(sequenceOptionsEl);
              clearCheckboxes(bonusOptionsEl);
              const allStatus = statusOptionsEl.querySelector('input[name="statusFilter"][value="all"]');
              const allStages = stageOptionsEl.querySelector('input[name="stageFilter"][value="all"]');
              if (allStatus) allStatus.checked = true;
              if (allStages) allStages.checked = true;
              syncNullTypeOptions();
              search.value = "";
              statsModal.classList.add("hidden");
              loadMode(currentMode);
            });
          });
        }

      function renderCounts(obj, missingCount) {
        if (!obj) return "";

        return Object.entries(obj)
          .filter(([key, value]) => key && key !== "null" && value > 0)
          .sort((a, b) => b[1] - a[1])
          .map(([key, value]) => {
            const max = value + missingCount;
            return `<p><b>${escapeHtml(key)}:</b> ${value}/${max}</p>`;
          })
          .join("");
      }

      // Build checkbox list for a panel
      function populateFilterOptions(types, container) {
        container.innerHTML = "";
        types.forEach(t => {
          const label = typeof t === "string" ? t : t?.name;
          const value = typeof t === "string" ? t : (t?.value || t?.name);
          if (!label) return;
          const row = document.createElement("label");
          row.className = "opt";
          row.innerHTML = `<input type="checkbox" value="${escapeHtml(value)}"> <span>${escapeHtml(label)}</span>`;
          container.appendChild(row);
        });
      }

      // Helpers for reading selections
      function getCheckedValues(container) {
        return Array.from(container.querySelectorAll('input[type="checkbox"]:checked')).map(i => i.value);
      }

      function clearCheckboxes(container) {
        container.querySelectorAll('input[type="checkbox"]').forEach(i => i.checked = false);
      }

      function getRealTypeSelections(container) {
        return getCheckedValues(container).filter(value => value !== nullTypeFilterValue);
      }

      function syncNullTypeOption(source, target) {
        const shouldShow = getRealTypeSelections(source).length > 0;
        const existing = target.querySelector("[data-type-null-option]");
        if (!shouldShow) {
          existing?.remove();
          return;
        }
        if (existing) return;

        const row = document.createElement("label");
        row.className = "opt type-null-option";
        row.dataset.typeNullOption = "true";
        row.innerHTML = `<input type="checkbox" value="${nullTypeFilterValue}"> <span>Null</span>`;
        target.prepend(row);
      }

      function syncNullTypeOptions() {
        syncNullTypeOption(typeOptionsEl, type2OptionsEl);
        syncNullTypeOption(type2OptionsEl, typeOptionsEl);
      }

      function handleTypeFilterChange(event, container) {
        statsTypeFilter = null;
        const changed = event.target.closest('input[type="checkbox"]');
        if (changed?.value === nullTypeFilterValue && changed.checked) {
          container.querySelectorAll(`input[type="checkbox"]:not([value="${nullTypeFilterValue}"])`)
            .forEach(input => input.checked = false);
        } else if (changed?.checked) {
          const nullOption = container.querySelector(`input[value="${nullTypeFilterValue}"]`);
          if (nullOption) nullOption.checked = false;
        }
        syncNullTypeOptions();
        renderAnimatrix();
      }

      // Toggle/filter panel open/close
      function setupToggle(toggleBtn, panel) {
        toggleBtn.addEventListener("click", e => {
          e.stopPropagation();
          const open = panel.classList.toggle("open");
          panel.setAttribute("aria-hidden", !open);
        });

        // close on outside click
        document.addEventListener("click", ev => {
          if (!panel.contains(ev.target) && ev.target !== toggleBtn) {
            panel.classList.remove("open");
            panel.setAttribute("aria-hidden", "true");
          }
        });

        // close on Escape
        document.addEventListener("keydown", ev => {
          if (ev.key === "Escape") {
            panel.classList.remove("open");
            panel.setAttribute("aria-hidden", "true");
          }
        });
      }

      setupToggle(typeToggle, typePanel);
      setupToggle(type2Toggle, type2Panel);
      setupToggle(paraToggle, paraPanel);
      setupToggle(genderToggle, genderPanel);
      setupToggle(versionToggle, versionPanel);
      setupToggle(databaseTabToggle, databaseTabPanel);
      setupToggle(biomeToggle, biomePanel);
      setupToggle(subBiomeToggle, subBiomePanel);
      setupToggle(statusToggle, statusPanel);
      setupToggle(stageToggle, stagePanel);
      setupToggle(sequenceToggle, sequencePanel);
      setupToggle(bonusToggle, bonusPanel);

      function rebuildEvolutionStageIndexes() {
        evolutionStageIndexes = new Map();
        const baseAndGonerMates = [
          ...((allData.evolution || {}).base || []),
          ...((allData.evolution || {}).goner || [])
        ];
        const baseAndGonerIndex = buildEvolutionStageIndex(baseAndGonerMates);
        evolutionStageIndexes.set("base", baseAndGonerIndex);
        evolutionStageIndexes.set("goner", baseAndGonerIndex);
        Object.entries(allData.evolution || {}).forEach(([mode, mates]) => {
          if (mode === "base" || mode === "goner") return;
          evolutionStageIndexes.set(mode, buildEvolutionStageIndex(mates));
        });
      }

      function getStageFilterValue() {
        const checked = stageOptionsEl.querySelector('input[name="stageFilter"]:checked');
        return checked ? checked.value : "all";
      }

      function getEvolutionStageInfo(mate) {
        let mode = mate?.mode || currentMode;
        if (mode === "event") mode = mate?.sourceMode || "base";
        if (mode === "goner" || mode === "database") mode = mate?.sourceMode || mate?.__mode || "base";
        const index = evolutionStageIndexes.get(mode) || evolutionStageIndexes.get("base");
        const name = String(mate?.name || "").trim();
        return index?.get(name) || {
          stages: new Set([1]),
          positions: new Set(["1/1"]),
          first: false,
          middle: false,
          final: true
        };
      }

      function stagePassesFilter(mate) {
        const filter = getStageFilterValue();
        if (filter === "all") return true;
        const info = getEvolutionStageInfo(mate);
        if (filter.startsWith("stage-")) return info.stages.has(Number(filter.slice(6)));
        return Boolean(info[filter]);
      }

      function getStatusFilterValue() {
        const checked = statusOptionsEl.querySelector('input[name="statusFilter"]:checked');
        return checked ? checked.value : "all";
      }

      function statusPassesFilter(mate) {
        const filter = getStatusFilterValue();
        if (filter === "all") return true;

        const mateWithMode = { ...mate, mode: mate.mode || currentMode };
        if (filter === "missingno") return isMissingNo(mateWithMode);
        if (filter === "designed") return isDesigned(mateWithMode);
        if (filter === "nonfinalized") return isNonFinalized(mateWithMode);
        if (filter === "conceptualized") return isConceptualized(mateWithMode);
        if (filter === "finalized") return isFinalized(mateWithMode);
        return true;
      }

      // Clear buttons
      clearTypes.addEventListener("click", () => {
        statsTypeFilter = null;
        clearCheckboxes(typeOptionsEl);
        syncNullTypeOptions();
        renderAnimatrix();
      });
      clearTypes2.addEventListener("click", () => {
        statsTypeFilter = null;
        clearCheckboxes(type2OptionsEl);
        syncNullTypeOptions();
        renderAnimatrix();
      });
      clearParas.addEventListener("click", () => {
        statsTypeFilter = null;
        clearCheckboxes(paraOptionsEl);
        renderAnimatrix();
      });
      clearGenders.addEventListener("click", () => {
        clearCheckboxes(genderOptionsEl);
        renderAnimatrix();
      });
      versionBasis.addEventListener("change", () => renderAnimatrix());
      clearVersions.addEventListener("click", () => {
        clearCheckboxes(versionOptionsEl);
        renderAnimatrix();
      });
      clearDatabaseTabs.addEventListener("click", () => {
        clearCheckboxes(databaseTabOptionsEl);
        loadMode(currentMode);
      });
      clearBiomes.addEventListener("click", () => {
        clearCheckboxes(biomeOptionsEl);
        clearCheckboxes(subBiomeOptionsEl);
        updateSubBiomeFilterVisibility();
        renderAnimatrix();
      });
      clearSubBiomes.addEventListener("click", () => {
        clearCheckboxes(subBiomeOptionsEl);
        renderAnimatrix();
      });
      clearSequences.addEventListener("click", () => {
        clearCheckboxes(sequenceOptionsEl);
        loadMode(currentMode);
      });
      clearBonuses.addEventListener("click", () => {
        clearCheckboxes(bonusOptionsEl);
        loadMode(currentMode);
      });
      // Wire checkbox changes to re-render
      typeOptionsEl.addEventListener("change", event => handleTypeFilterChange(event, typeOptionsEl));
      type2OptionsEl.addEventListener("change", event => handleTypeFilterChange(event, type2OptionsEl));
      paraOptionsEl.addEventListener("change", renderAnimatrix);
      genderOptionsEl.addEventListener("change", renderAnimatrix);
      versionOptionsEl.addEventListener("change", () => loadMode(currentMode));
      databaseTabOptionsEl.addEventListener("change", () => loadMode(currentMode));
      biomeOptionsEl.addEventListener("change", () => {
        updateSubBiomeFilterVisibility();
        renderAnimatrix();
      });
      subBiomeOptionsEl.addEventListener("change", renderAnimatrix);
      statusOptionsEl.addEventListener("change", renderAnimatrix);
      stageOptionsEl.addEventListener("change", renderAnimatrix);
      sequenceOptionsEl.addEventListener("change", () => loadMode(currentMode));
      bonusOptionsEl.addEventListener("change", () => loadMode(currentMode));

      // Mode switching
      modeButtons.forEach(btn => {
        btn.addEventListener("click", () => {
          statsTypeFilter = null;
          listCostumeMode = false;
          modeButtons.forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          if (btn.dataset.mode === "database") {
            statusOptionsEl.querySelector('input[name="statusFilter"][value="all"]').checked = true;
            clearCheckboxes(databaseTabOptionsEl);
            ["base", "event"].forEach(mode => {
              const option = databaseTabOptionsEl.querySelector(`input[value="${mode}"]`);
              if (option) option.checked = true;
            });
          }
          loadMode(btn.dataset.mode);
          updateListModeActions();
        });
      });

      function hasUsableId(mate) {
        return getMateDisplayId(mate) !== null;
      }

      function getVersionRank(mate) {
        const value = getMateVersions(mate)[0] || "";
        const idx = versionOptions.indexOf(normalizeVersionLabel(value));
        if (idx >= 0) return idx;
        const sortValue = getVersionSortValue(value);
        return Number.isFinite(sortValue) ? sortValue : 999;
      }

      function getCostumeVersionValue(costume) {
        const raw = Array.isArray(costume?.versions) ? costume.versions[0] : costume?.versions;
        const match = String(raw || "").match(/(?:Update|Demo)\s+(\d+(?:\.\d+)?)/i);
        if (!match) return Number.POSITIVE_INFINITY;
        const value = Number(match[1]);
        return value === 0 ? 999 : value;
      }

      function costumeAvailableForVersions(costume, selectedVersions) {
        if (!selectedVersions.length) return true;
        const selectedValues = selectedVersions.map(getVersionSortValue).filter(Number.isFinite);
        const costumeValue = getCostumeVersionValue(costume);
        return !selectedValues.length || !Number.isFinite(costumeValue) || selectedValues.some(value => costumeValue <= value);
      }

      function getAppearanceRank(mate) {
        if ((mate?.mode || mate?.__mode) === "costumes") return getCostumeVersionValue(mate);
        const value = mate?.firstScannableUpdate || getMateVersions(mate)[0] || "";
        const sortValue = getVersionSortValue(value);
        return Number.isFinite(sortValue) ? sortValue : 999;
      }

      function getEventKey(mate) {
        const eventKey = String(mate?.event || "").trim().toLowerCase();
        if (eventKey === "april fools") return "fools";
        return eventKey;
      }

      function getEventRank(mate) {
        return eventOrder[getEventKey(mate)] ?? 999;
      }

      function getMateSequences(mate) {
        const explicit = Array.isArray(mate?.sequences) ? mate.sequences : mate?.sequence ? [mate.sequence] : [];
        const name = String(mate?.name || "").trim();
        const derived = isShiver(mate) ? ["Juvice Co"] : [];
        return Array.from(new Set([
          ...explicit,
          ...derived,
          ...sequences.filter(sequence => sequenceMembers.get(sequence)?.has(name))
        ])).filter(Boolean);
      }

      function getAllDisplayMates() {
        return databaseModes.flatMap(mode => (allData[mode] || []).map(mate => ({ ...mate, mode })));
      }

      function bonusPasses(mate, selectedBonuses) {
        if (!selectedBonuses.length) return true;
        return selectedBonuses.some(bonus => {
          if (bonus === "Paragons") return isParagon(mate);
          if (bonus === "Pseudogons") return isPseudogon(mate);
          if (bonus === "Shivers") return isShiver(mate);
          if (bonus === "Modes") return isMode(mate);
          if (bonus === "AI") return String(mate?.rarity || "").toLowerCase().includes("ai");
          if (bonus === "Acifiable") {
            const exactGroup = normalizeOrderName(mate?.__groupName || mate?.name)
              .replace(/^(?:ace|sacred)\s+/, "");
            return (allData.ace || []).some(ace => {
              const aceGroup = normalizeOrderName(ace?.__groupName || ace?.name)
                .replace(/^(?:ace|sacred)\s+/, "");
              return aceGroup === exactGroup;
            });
          }
          const uniqueFeatures = Array.isArray(mate.uniqueFeature) ? mate.uniqueFeature : [mate.uniqueFeature];
          return uniqueFeatures.some(feature => String(feature || "").trim() === bonus);
        });
      }

      function compareByDisplayOrder(a, b) {
        const aMode = a.mode || a.__mode || "";
        const bMode = b.mode || b.__mode || "";
        if (currentMode === "database") {
          const aId = getMateDisplayId(a);
          const bId = getMateDisplayId(b);
          const aHasId = aId !== null;
          const bHasId = bId !== null;
          const getDatabaseBucket = (mate, mode, id) => {
            if (id !== null && id > 0) return 0;
            if (getEventKey(mate) === "extra-sequence") return 1;
            if (mode === "goner" || (id !== null && id < 0)) return 2;
            return 3;
          };
          const bucketDifference = getDatabaseBucket(a, aMode, aId) - getDatabaseBucket(b, bMode, bId);
          if (bucketDifference) return bucketDifference;

          if (aHasId && bHasId && aId !== bId) {
            const aSortId = aId > 0 ? aId : Number.MAX_SAFE_INTEGER + Math.abs(aId);
            const bSortId = bId > 0 ? bId : Number.MAX_SAFE_INTEGER + Math.abs(bId);
            return aSortId - bSortId;
          }
          if (aHasId !== bHasId) return aHasId ? -1 : 1;

          const modeDifference = (databaseModeRank[aMode] ?? 999) - (databaseModeRank[bMode] ?? 999);
          if (modeDifference) return modeDifference;

          if (aMode === "costumes") {
            const ledPriority = Number(/^LED\b/i.test(b.name || "")) - Number(/^LED\b/i.test(a.name || ""));
            if (ledPriority) return ledPriority;
            const costumeVersionDifference = getCostumeVersionValue(a) - getCostumeVersionValue(b);
            if (costumeVersionDifference) return costumeVersionDifference;
          }

          if (aMode === "event") {
            const eventDifference = getEventRank(a) - getEventRank(b);
            if (eventDifference) return eventDifference;
            const eventVersionDifference = getVersionRank(a) - getVersionRank(b);
            if (eventVersionDifference) return eventVersionDifference;
            if (getEventKey(a) === "extra-sequence" && getEventKey(b) === "extra-sequence") {
              const authoredOrder = Number(a.__order) - Number(b.__order);
              if (Number.isFinite(authoredOrder) && authoredOrder !== 0) return authoredOrder;
            }
          } else {
            const versionDifference = getVersionRank(a) - getVersionRank(b);
            if (versionDifference) return versionDifference;
          }

          return String(a.name || "").localeCompare(String(b.name || ""));
        }

        if (aMode === "costumes" && bMode === "costumes") {
          const aId = getMateDisplayId(a);
          const bId = getMateDisplayId(b);
          if (aId !== null && bId !== null && aId !== bId) {
            if (aId < 0 && bId >= 0) return 1;
            if (aId >= 0 && bId < 0) return -1;
            return aId - bId;
          }
          const ledPriority = Number(/^LED\b/i.test(b.name || "")) - Number(/^LED\b/i.test(a.name || ""));
          if (ledPriority) return ledPriority;
          const aCostumeVersion = getCostumeVersionValue(a);
          const bCostumeVersion = getCostumeVersionValue(b);
          if (aCostumeVersion !== bCostumeVersion) return aCostumeVersion - bCostumeVersion;
          return String(a.name || "").localeCompare(String(b.name || ""));
        }
        // Event-only views group by event/release. In the combined Database,
        // IDs must remain the primary order across Base and Event cards.
        if (currentMode !== "database" && aMode === "event" && bMode === "event") {
          const aEventRank = getEventRank(a);
          const bEventRank = getEventRank(b);
          if (aEventRank !== bEventRank) return aEventRank - bEventRank;
          const eventVersionDifference = getVersionRank(a) - getVersionRank(b);
          if (eventVersionDifference) return eventVersionDifference;
          if (getEventKey(a) === "extra-sequence" && getEventKey(b) === "extra-sequence") {
            const authoredOrder = Number(a.__order) - Number(b.__order);
            if (Number.isFinite(authoredOrder) && authoredOrder !== 0) return authoredOrder;
          }
        }

        const aId = getMateDisplayId(a);
        const bId = getMateDisplayId(b);
        const aHasId = aId !== null;
        const bHasId = bId !== null;
        if (aHasId && bHasId) {
          const aSortId = aId > 0 ? aId : Number.MAX_SAFE_INTEGER + Math.abs(aId);
          const bSortId = bId > 0 ? bId : Number.MAX_SAFE_INTEGER + Math.abs(bId);
          if (aSortId !== bSortId) return aSortId - bSortId;
          if (aId !== bId) return bId - aId;
        } else if (aHasId !== bHasId) {
          return aHasId ? -1 : 1;
        }

        const aVersionRank = getVersionRank(a);
        const bVersionRank = getVersionRank(b);
        if (aVersionRank !== bVersionRank) return aVersionRank - bVersionRank;

        const aRank = databaseModeRank[aMode] ?? 999;
        const bRank = databaseModeRank[bMode] ?? 999;
        if (aRank !== bRank) return aRank - bRank;

        return String(a.name || "").localeCompare(String(b.name || ""));
      }

      function compareByAppearanceOrder(a, b) {
        if ((a.mode || a.__mode) === "costumes" && (b.mode || b.__mode) === "costumes") {
          const aCostumeVersion = getCostumeVersionValue(a);
          const bCostumeVersion = getCostumeVersionValue(b);
          if (aCostumeVersion !== bCostumeVersion) return aCostumeVersion - bCostumeVersion;
          const aId = getMateDisplayId(a);
          const bId = getMateDisplayId(b);
          if (aId !== null && bId !== null && aId !== bId) {
            if (aId < 0 && bId >= 0) return 1;
            if (aId >= 0 && bId < 0) return -1;
            return aId - bId;
          }
          return String(a.name || "").localeCompare(String(b.name || ""));
        }
        const aRank = getAppearanceRank(a);
        const bRank = getAppearanceRank(b);
        if (aRank !== bRank) return aRank - bRank;
        return compareByDisplayOrder(a, b);
      }

      function compareByCurrentSortMode(a, b) {
        if (sortMode === "appearance") return compareByAppearanceOrder(a, b);
        return compareByDisplayOrder(a, b);
      }

      function getDatabaseMates() {
        const selectedModes = getCheckedValues(databaseTabOptionsEl);
        const modesToShow = selectedModes.length
          ? databaseModes.filter(mode => selectedModes.includes(mode))
          : databaseModes;

        return modesToShow.flatMap(mode =>
          (allData[mode] || [])
            .filter(mate => !(mode === "event" && mate.sourceMode === "ncanon"))
            .map(mate => ({ ...mate, mode }))
        );
      }

      function getMateRef(mate) {
        const explicitRef = String(mate?.ref || "").trim();
        if (explicitRef) return explicitRef;
        return String(mate?.name || "").trim();
      }

      function getAlternateGroupKey(mate) {
        const groupName = normalizeOrderName(mate?.__groupName);
        return groupName ? `group:${groupName}` : `ref:${getResolvedMateRef(mate)}`;
      }

      function sharesAlternateIdentity(a, b) {
        if (getAlternateGroupKey(a) !== getAlternateGroupKey(b)) return false;

        // Grouped data already gives every forme of a species the same exact
        // __groupName. Do not compare display IDs here: non-first evolution
        // stages resolve alternate-form refs through the line's first stage,
        // while their base forme keeps its own configured dex ID.
        const aGroupName = normalizeOrderName(a?.__groupName);
        const bGroupName = normalizeOrderName(b?.__groupName);
        if (aGroupName && bGroupName) return true;

        const aId = getMateDisplayId(a);
        const bId = getMateDisplayId(b);
        return aId === bId;
      }

      function getReferenceKey(mate) {
        return String(mate?.name || "").trim();
      }

      function getModeRank(mode) {
        return databaseModeRank[mode] ?? 999;
      }

      function chooseReferencedMate(candidates, requesterMode = "") {
        if (!Array.isArray(candidates) || !candidates.length) return null;
        const preferred = candidates
          .slice()
          .sort((a, b) => {
            const aRequesterPenalty = (a.mode || "") === requesterMode ? -1 : 0;
            const bRequesterPenalty = (b.mode || "") === requesterMode ? -1 : 0;
            if (aRequesterPenalty !== bRequesterPenalty) return aRequesterPenalty - bRequesterPenalty;
            return getModeRank(a.mode) - getModeRank(b.mode);
          });
        return preferred[0] || null;
      }

      function resolveReferenceRoot(mate, visited = new Set()) {
        if (!mate) return null;

        const ownName = getReferenceKey(mate);
        const explicitRef = String(mate?.ref || "").trim();
        if (!explicitRef || explicitRef === ownName) return mate;

        const visitKey = `${mate.mode || ""}|${ownName}|${explicitRef}`;
        if (visited.has(visitKey)) return mate;
        visited.add(visitKey);

        const candidates = (mateByName.get(explicitRef) || []).filter(candidate => {
          return !(
            (candidate.mode || "") === (mate.mode || "") &&
            String(candidate.name || "").trim() === ownName &&
            String(candidate.image || "") === String(mate.image || "")
          );
        });
        const referencedMate = chooseReferencedMate(candidates, mate.mode || "");
        if (!referencedMate) return mate;
        return resolveReferenceRoot(referencedMate, visited);
      }

      function getResolvedMateRef(mate) {
        const resolvedMate = resolveReferenceRoot(mate);
        return getReferenceKey(resolvedMate || mate);
      }

      function rebuildRefIndexes() {
        crossTabFormsByRef = new Map();
        mateByName = new Map();

        Object.entries(allData).forEach(([mode, mates]) => {
          if (mode === "evolution") return;
          (mates || []).forEach(mate => {
            const form = { ...mate, mode };
            const ownName = getReferenceKey(form);
            if (ownName) {
              if (!mateByName.has(ownName)) {
                mateByName.set(ownName, []);
              }
              mateByName.get(ownName).push(form);
            }
          });
        });

        mateByName.forEach(forms => {
          forms.sort((a, b) => getModeRank(a.mode) - getModeRank(b.mode));
        });

        Object.entries(allData).forEach(([mode, mates]) => {
          if (mode === "evolution") return;
          (mates || []).forEach(mate => {
            const form = { ...mate, mode };
            const resolvedRef = getResolvedMateRef(form);
            if (!resolvedRef) return;
            if (!crossTabFormsByRef.has(resolvedRef)) {
              crossTabFormsByRef.set(resolvedRef, []);
            }
            crossTabFormsByRef.get(resolvedRef).push(form);
          });
        });
      }

      function getMateDisplayId(mate) {
        if (isMode(mate)) return null;

        const displayMode = mate?.mode || mate?.__mode || "";
        const eventKey = getEventKey(mate);
        if (displayMode === "ncanon" || eventKey === "anti") return null;
        const mode = displayMode === "event" ? mate.sourceMode || "base" : displayMode;
        const order = Number(mate?.__idOrder ?? mate?.__order);

        if (mode === "ncanon") {
          return null;
        }

        if (mode === "goner") {
          if (mate?.__hasConfiguredIdOrder && Number.isInteger(order)) return order + 1;
          const authoredOrder = Number(mate?.__order);
          return Number.isInteger(authoredOrder) ? -(authoredOrder + 1) : null;
        }

        if (mate?.__hasConfiguredIdOrder && Number.isInteger(order)) {
          return order + 1;
        }

        if (displayMode === "event") {
          const original = resolveReferenceRoot(mate);
          if (original && getReferenceKey(original) !== getReferenceKey(mate)) {
            return getMateDisplayId(original);
          }
        }

        const resolvedMate = resolveReferenceRoot(mate);
        if (!resolvedMate || resolvedMate === mate) return null;
        return getMateDisplayId(resolvedMate);
      }

      function modeSupportsBiomes(mode) {
        return mode !== "database" && mode !== "costumes";
      }

      function modeUsesBiomeArt(mode) {
        return mode !== "database" && mode !== "costumes";
      }

      function setBiomeFilterVisibility(mode) {
        const showBiomes = modeSupportsBiomes(mode);
        if (biomeFilterWrapper) biomeFilterWrapper.style.display = showBiomes ? "inline-block" : "none";
        if (biomeToggle) biomeToggle.textContent = "Biome ▾";
        populateFilterOptions(biomeOptions, biomeOptionsEl);
        updateSubBiomeFilterVisibility();
        if (!showBiomes) {
          biomePanel.classList.remove("open");
          biomePanel.setAttribute("aria-hidden", "true");
          if (subBiomeFilterWrapper) subBiomeFilterWrapper.style.display = "none";
          if (subBiomePanel) {
            subBiomePanel.classList.remove("open");
            subBiomePanel.setAttribute("aria-hidden", "true");
          }
        }
      }

      function updateSubBiomeFilterVisibility() {
        if (!subBiomeFilterWrapper || !subBiomeOptionsEl) return;
        const selectedBiomes = modeSupportsBiomes(currentMode) ? getCheckedValues(biomeOptionsEl) : [];
        const uniqueSubBiomes = subBiomeOptions(subBiomeOptionsByBiome, selectedBiomes);
        const selectedSubBiomes = new Set(getCheckedValues(subBiomeOptionsEl));
        populateFilterOptions(uniqueSubBiomes, subBiomeOptionsEl);
        subBiomeOptionsEl.querySelectorAll('input[type="checkbox"]').forEach(input => {
          input.checked = selectedSubBiomes.has(input.value);
        });
        const hasSubBiomes = uniqueSubBiomes.length > 0;
        subBiomeFilterWrapper.style.display = hasSubBiomes ? "inline-block" : "none";
        if (!hasSubBiomes) {
          subBiomePanel.classList.remove("open");
          subBiomePanel.setAttribute("aria-hidden", "true");
        }
      }

      function setDatabaseTabFilterVisibility(mode) {
        const showTabs = mode === "database";
        if (databaseTabFilterWrapper) databaseTabFilterWrapper.style.display = showTabs ? "inline-block" : "none";
        if (!showTabs) {
          databaseTabPanel.classList.remove("open");
          databaseTabPanel.setAttribute("aria-hidden", "true");
        }
      }

      function getMateBiomes(mate, mode = currentMode) {
        if (!mate) return [];
        const withContextualBiomes = biomes => {
          const values = Array.isArray(biomes) ? biomes.filter(Boolean) : [];
          const showBlarbIsland = ["event", "database"].includes(mode) &&
            getMateSequences(mate).includes("Blarb Island");
          return Array.from(new Set(showBlarbIsland ? [...values, "Blarb Island"] : values));
        };
        if ((mate.mode || mode) === "costumes") return [];
        if (Array.isArray(mate.biomes)) return withContextualBiomes(mate.biomes);
        if (Array.isArray(mate.biome)) return withContextualBiomes(mate.biome);
        if (typeof mate.biome === "string" && mate.biome.trim()) return withContextualBiomes([mate.biome.trim()]);
        if (typeof mate.Biome === "string" && mate.Biome.trim()) return withContextualBiomes([mate.Biome.trim()]);
        const resolvedMate = resolveReferenceRoot(mate);
        if (resolvedMate && resolvedMate !== mate) {
          if (Array.isArray(resolvedMate.biomes)) return withContextualBiomes(resolvedMate.biomes);
          if (Array.isArray(resolvedMate.biome)) return withContextualBiomes(resolvedMate.biome);
          if (typeof resolvedMate.biome === "string" && resolvedMate.biome.trim()) return withContextualBiomes([resolvedMate.biome.trim()]);
          if (typeof resolvedMate.Biome === "string" && resolvedMate.Biome.trim()) return withContextualBiomes([resolvedMate.Biome.trim()]);
        }
        return withContextualBiomes([]);
      }

      function getMateSubBiomes(mate, parent) {
        if (!mate) return [];
        const source = mate.subBiomes !== undefined ? mate : resolveReferenceRoot(mate);
        return mateSubBiomes(source, parent);
      }

      function biomesPassFilter(mateBiomes, selectedBiomes) {
        if (!Array.isArray(selectedBiomes) || !selectedBiomes.length) return true;
        const biomes = Array.isArray(mateBiomes) ? mateBiomes.filter(Boolean) : [];
        return selectedBiomes.some(b => biomes.includes(b));
      }

      function subBiomesPassFilter(mate, selectedSubBiomes, selectedBiomes) {
        if (!Array.isArray(selectedSubBiomes) || !selectedSubBiomes.length) return true;
        const biomes = getMateBiomes(mate);
        const resolved = mate?.subBiomes !== undefined ? mate : resolveReferenceRoot(mate);
        const source = resolved?.subBiomes && !Array.isArray(resolved.subBiomes)
          ? resolved.subBiomes
          : null;
        return selectedSubBiomes.some(option => {
          const separator = option.indexOf(": ");
          const parent = separator >= 0 ? option.slice(0, separator) : selectedBiomes[0];
          const subBiome = separator >= 0 ? option.slice(separator + 2) : option;
          if (!biomes.includes(parent)) return false;
          const assigned = source?.[parent];
          return !Array.isArray(assigned) || assigned.length === 0 || assigned.includes(subBiome);
        });
      }

      function versionsPassFilter(mate, selectedVersions) {
        if (!Array.isArray(selectedVersions) || !selectedVersions.length) return true;
        const versions = versionBasis.value === "catchable" && (mate.firstScannableUpdate || mate.firstWildCatchableUpdate)
          ? [normalizeVersionLabel(mate.firstWildCatchableUpdate || "")]
          : getMateVersions(mate);
        return selectedVersions.some(version => {
          const normalized = normalizeVersionLabel(version);
          const eventKey = getEventKey(mate);
          const mateMode = mate?.mode || mate?.__mode || currentMode;
          if (normalized === "Update 9.5") {
            return (mateMode === "event" && eventKey === "halloween") || (mateMode === currentMode && versions.includes("Update 9.5"));
          }
          if (normalized === "Update 0") {
            return (mateMode === "event" && eventKey === "fools") || (mateMode === currentMode && versions.includes("Update 0"));
          }
          if (versions.includes(normalized)) return true;
          return false;
        });
      }

      function updateAnimatrixSubtitle(selectedVersions = getCheckedValues(versionOptionsEl)) {
        if (!animatrixSubtitle) return;
        if (!Array.isArray(selectedVersions) || selectedVersions.length !== 1) {
          animatrixSubtitle.textContent = "";
          animatrixSubtitle.hidden = true;
          return;
        }
        const version = normalizeVersionLabel(selectedVersions[0]);
        const info = versionInfoByName.get(version);
        animatrixSubtitle.textContent = info?.title || version;
        animatrixSubtitle.hidden = false;
      }

      function cssImageUrl(path) {
        return `url("${String(path || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"')}")`;
      }

      function applyCardShellStyle(card, mate, listViewCard) {
        if (listViewCard) {
          if (getEventKey(mate) === "lost") applyMateStyle(card, mate);
          return;
        }

        card.classList.toggle("rarity-paragon", isParagon(mate) || isPseudogon(mate));
        const firstBiome = getMateBiomes(mate)[0];
        const biomeImage = getBiomeImagePath(firstBiome, getMateSubBiomes(mate, firstBiome)[0]);
        card.classList.toggle("biome-bg", Boolean(biomeImage && modeUsesBiomeArt(currentMode)));
        if (biomeImage && modeUsesBiomeArt(currentMode)) {
          card.style.setProperty("--biome-image", cssImageUrl(biomeImage));
        } else {
          card.style.removeProperty("--biome-image");
        }
        applyMateStyle(card, mate);
      }

      function renderCardContents(card, mate, listViewCard) {
        const status = getMateStatus(mate);
        const statusMarker = status === "conceptualized" || status === "nonfinalized" ? "*" : "";
        const displayName = escapeHtml(mate.name) + statusMarker;
        const displayId = getMateDisplayId(mate);
        const showId = !shouldHideMateId(mate);
        const idText = listViewCard ? formatListCardId(mate) : (displayId === null ? "?" : String(displayId));
        const shiverBadge = isShiver(mate)
          ? `<img class="rarity-shiver-badge" src="assets/images/ui/Shiver.png" alt="Shiver" title="Shiver">`
          : "";
        const displayTypes = (mate.types || []).filter(type => String(type || "").trim());
        const displayParaTypes = (mate.paraTypes || []).filter(type => String(type || "").trim());

        card.innerHTML = "";
        if (listViewCard) {
          const rowLabel = document.createElement("span");
          rowLabel.className = "list-card-label";
          rowLabel.textContent = currentMode === "costumes" || !showId
            ? `${mate.name || ""}${statusMarker}`
            : `${idText} - ${mate.name || ""}${statusMarker}`;
          card.appendChild(rowLabel);
          return;
        }

        card.innerHTML = `
          ${showId ? `<div class="card-id">${escapeHtml(idText)}</div>` : ""}
          ${shiverBadge}
          <img src="${escapeHtml(mate.image || '')}" alt="${escapeHtml(mate.name)}">
          <h3>${displayName}</h3>
          ${(mate.event === "fools") ? "" : `
            <div class="types${displayTypes.length > 2 ? ' compact-types' : ''}">${displayTypes.map(t => typeTag(t)).join("")}</div>
            ${displayParaTypes.length ? `<div class="types${displayParaTypes.length > 2 ? ' compact-types' : ''}">${displayParaTypes.map(p => typeTag(p)).join("")}</div>` : ""}
          `}
        `;
      }

      function loadMode(mode) {
        currentMode = mode;
        setBiomeFilterVisibility(mode);
        setDatabaseTabFilterVisibility(mode);
        const showSequences = mode === "event";
        if (sequenceFilterWrapper) sequenceFilterWrapper.style.display = showSequences ? "inline-block" : "none";
        if (!showSequences) {
          clearCheckboxes(sequenceOptionsEl);
          sequencePanel.classList.remove("open");
          sequencePanel.setAttribute("aria-hidden", "true");
        }
        const listSidebarMode = isListViewActive() && !listCostumeMode && mode !== "database"
          ? "base"
          : mode;
        const selectedSequences = getCheckedValues(sequenceOptionsEl);
        const selectedBonuses = getCheckedValues(bonusOptionsEl);
        const sequencePool = selectedSequences.length
          ? getAllDisplayMates().filter(mate =>
              selectedSequences.some(sequence => getMateSequences(mate).includes(sequence))
            )
          : null;
        const sourceData = sequencePool || (isRightClickSearchActive()
          ? getDatabaseMates()
          : listSidebarMode === "database"
          ? getDatabaseMates()
          : (listCostumeMode && listSidebarMode === "costumes")
            ? getRelatedCostumes(listCostumeSourceMate || currentDetailMate)
          : (Array.isArray(allData[listSidebarMode]) ? allData[listSidebarMode].map(mate => ({ ...mate, mode: listSidebarMode })) : []));
        // Bonus filters treat event entries as members of their original tab.
        // Events remain separated during ordinary browsing, but selecting a
        // bonus should not hide a match merely because it was moved to Events.
        const includeStatsEvents = Boolean(statsTypeFilter) && listSidebarMode === "base";
        const sourceDataWithBonusEvents = (selectedBonuses.length && listSidebarMode !== "event") || includeStatsEvents
          ? [
              ...sourceData,
              ...(allData.event || [])
                .filter(mate => (mate.sourceMode || "base") === listSidebarMode)
                .map(mate => ({ ...mate, mode: "event" }))
            ]
          : sourceData;
        const selectedVersions = getCheckedValues(versionOptionsEl).map(normalizeVersionLabel);
        const eventVersions = new Set();
        if (selectedVersions.includes("Update 9.5")) eventVersions.add("halloween");
        if (selectedVersions.includes("Update 0")) eventVersions.add("fools");
        const matchingEvents = eventVersions.size
          ? (allData.event || []).filter(mate => eventVersions.has(getEventKey(mate))).map(mate => ({ ...mate, mode: "event" }))
          : [];
        const combinedSourceData = matchingEvents.length
          ? [...sourceDataWithBonusEvents, ...matchingEvents.filter(eventMate => !sourceDataWithBonusEvents.some(mate => getMateRef(mate) === getMateRef(eventMate)))]
          : sourceDataWithBonusEvents;
        animatrixData = combinedSourceData
          .filter(mate => bonusPasses(mate, selectedBonuses))
          .filter(mate => !isMode(mate) || selectedBonuses.includes("Modes"))
          .filter(mate => {
            if (!getEventKey(mate)) return true;
            const mateMode = mate.mode || mate.__mode;
            if (mateMode === "costumes") return true;
            // Lost Sacred/Ace formes are real roster entries. They use the
            // Lost-specific card/modal behavior, but must remain visible in
            // their own tabs instead of being treated like ordinary events.
            if (getEventKey(mate) === "lost") return true;
            return mateMode !== "sacred" && mateMode !== "ace";
          })
          .sort(compareByCurrentSortMode);
        renderAnimatrix();
      }

      function renderAnimatrix() {
        animatrix.innerHTML = "";
        updateListModeActions();
        const listViewActive = isListViewActive();
        const term = (search.value || "").trim().toLowerCase();
        const rawSelectedTypes = getCheckedValues(typeOptionsEl);
        const rawSelectedTypes2 = getCheckedValues(type2OptionsEl);
        const selectedTypes = rawSelectedTypes.filter(value => value !== nullTypeFilterValue);
        const selectedTypes2 = rawSelectedTypes2.filter(value => value !== nullTypeFilterValue);
        const requireSoloTyping = rawSelectedTypes.includes(nullTypeFilterValue)
          || rawSelectedTypes2.includes(nullTypeFilterValue);
        const selectedParas = getCheckedValues(paraOptionsEl);
        const selectedGenders = getCheckedValues(genderOptionsEl);
        const selectedBonuses = getCheckedValues(bonusOptionsEl);
        const selectedVersions = getCheckedValues(versionOptionsEl);
        const selectedBiomes = modeSupportsBiomes(currentMode) ? getCheckedValues(biomeOptionsEl) : [];
        const selectedSubBiomes = modeSupportsBiomes(currentMode) ? getCheckedValues(subBiomeOptionsEl) : [];
        updateAnimatrixSubtitle(selectedVersions);

        const intersects = (a, b) => Array.isArray(a) && Array.isArray(b) && a.some(x => b.includes(x));
        const filteredMates = animatrixData
          .filter(mate => {
            if (!mate) return false;
            if (isMode(mate) && !selectedBonuses.includes("Modes")) return false;
            // The details costume browser shows all related costumes; earlier
            // update selections dim unavailable entries instead of hiding them.
            if (listCostumeMode && currentMode === "costumes") return true;
            if (!mateMatchesSearch(mate, term)) return false;
            if (statsTypeFilter) {
              const mateTypes = [...new Set((mate.types || []).filter(Boolean))];
              if (statsTypeFilter.kind === "single" &&
                  !mateTypes.includes(statsTypeFilter.primary) &&
                  !(mate.paraTypes || []).includes(statsTypeFilter.primary)) return false;
              if (statsTypeFilter.kind === "combo") {
                const wanted = [statsTypeFilter.primary, statsTypeFilter.secondary].filter(Boolean).sort();
                const actual = [...mateTypes].sort();
                const isPydromaglar = String(mate.__groupName || mate.name || "").trim() === "Pydromaglar"
                  || /(?:^|\s)Pydromaglar$/.test(String(mate.name || "").trim());
                const pydromaglarMatch = isPydromaglar && mateTypes.length &&
                  [...new Set([mateTypes[0], ...(mate.paraTypes || [])])]
                    .map(primaryType => [primaryType, ...mateTypes.slice(1)].sort())
                    .some(combo => combo.length === wanted.length && combo.every((type, index) => type === wanted[index]));
                const normalMatch = isPydromaglar
                  ? pydromaglarMatch
                  : actual.length === wanted.length && actual.every((type, index) => type === wanted[index]);
                const primary = mateTypes[0];
                const paras = mate.paraTypes || [];
                const paraMatch = !isPydromaglar && (wanted.length === 1
                  ? primary === wanted[0] && paras.includes(wanted[0])
                  : (primary === wanted[0] && paras.includes(wanted[1]))
                    || (primary === wanted[1] && paras.includes(wanted[0])));
                if (!normalMatch && !paraMatch) return false;
              }
            }
            if (selectedTypes.length) {
              if (!mate.types || !intersects(selectedTypes, mate.types)) return false;
            }
            if (selectedTypes2.length) {
              if (!mate.types || !intersects(selectedTypes2, mate.types)) return false;
            }
            if (requireSoloTyping) {
              const primaryTypes = Array.from(new Set((mate.types || []).filter(type => String(type || "").trim())));
              if (primaryTypes.length !== 1) return false;
            }
            if (selectedParas.length) {
              if (!mate.paraTypes || !intersects(selectedParas, mate.paraTypes)) return false;
            }
            if (selectedGenders.length && !selectedGenders.includes(normalizeGenderSplit(mate.genderSplit))) return false;
            if (!versionsPassFilter(mate, selectedVersions)) return false;
            if (modeSupportsBiomes(currentMode)) {
              const mateBiomes = getMateBiomes(mate);
              if (!biomesPassFilter(mateBiomes, selectedBiomes)) return false;
              if (!subBiomesPassFilter(mate, selectedSubBiomes, selectedBiomes)) return false;
            }
            if (!statusPassesFilter(mate)) return false;
            if (!stagePassesFilter(mate)) return false;
            return true;
          });

        const showResultCount = currentMode !== "base" || term || statsTypeFilter
          || isRightClickSearchActive()
          || getStageFilterValue() !== "all" || getStatusFilterValue() !== "all"
          || versionBasis.value !== "scannable"
          || [rawSelectedTypes, rawSelectedTypes2, selectedParas, selectedGenders,
            selectedBonuses, selectedVersions, selectedBiomes, selectedSubBiomes,
            getCheckedValues(sequenceOptionsEl)].some(values => values.length > 0);
        if (showResultCount) {
          searchResultCount.textContent = `${filteredMates.length} ${filteredMates.length === 1 ? "result" : "results"}`;
          searchResultCount.hidden = false;
        } else {
          searchResultCount.textContent = "";
          searchResultCount.hidden = true;
        }

        if (!filteredMates.length) {
          const empty = document.createElement("div");
          empty.className = "cat-empty";
          empty.textContent = listCostumeMode ? "No costumes for this animate." : "No matching animates.";
          animatrix.appendChild(empty);
          return;
        }

        filteredMates.forEach(mate => {
            const card = document.createElement("div");
            card.className = "card";
            card.__mate = mate;
            card.classList.toggle("extra-sequence-card", getEventKey(mate) === "extra-sequence");
            if ((mate.mode || currentMode) === "costumes" && !costumeAvailableForVersions(mate, selectedVersions)) {
              card.style.opacity = "0.5";
            }
            const listViewCard = isListViewActive();
            if (listViewCard) card.classList.add("list-card");
            if (listViewCard && currentDetailMate && sameMateForList(mate, currentDetailMate)) {
              card.classList.add("selected");
            }
            if (!listViewCard && (isParagon(mate) || isPseudogon(mate))) card.classList.add("rarity-paragon");
            applyCardShellStyle(card, mate, listViewCard);
            renderCardContents(card, mate, listViewCard);

            if (normalizeBorgoSlorName(mate.name) === normalizeBorgoSlorName(borgoSlorSourceName)) {
              card.addEventListener("mouseenter", () => {
                card.classList.add("borgo-slor-hover");
                scheduleBorgoSlorViewportUpdate();
              });
              card.addEventListener("mouseleave", () => {
                card.classList.remove("borgo-slor-hover");
                scheduleBorgoSlorViewportUpdate();
              });
            }

            card.addEventListener("click", () => openDetails(mate));
            card.addEventListener("contextmenu", event => {
              event.preventDefault();
              showVariationsById(mate);
            });
            animatrix.appendChild(card);
          });
        scheduleBorgoSlorViewportUpdate();
      }

      function getMateModePool(mate) {
        const mode = mate?.mode || currentMode;
        if (mode === "event") {
          return (allData.event || []).map(m => ({ ...m, mode: "event", sourceMode: m.sourceMode }));
        }
        return (allData[mode] || []).map(m => ({ ...m, mode }));
      }

      function getMateEvolutionPool(mate) {
        const mode = mate?.mode || currentMode;
        const evolutionModes = mode === "base" || mode === "goner"
          ? ["base", "goner"]
          : [mode];
        const pools = [
          getMateModePool(mate),
          ...evolutionModes.map(evolutionMode =>
            ((allData.evolution || {})[evolutionMode] || []).map(m => ({ ...m, mode: m.mode || evolutionMode }))
          )
        ];
        const seen = new Set();
        return pools.flat().filter(entry => {
          const key = [entry.name || "", entry.ref || "", entry.image || "", entry.mode || ""].join("\u0000");
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      }

      function sameMateForList(a, b) {
        if (!a || !b) return false;
        if ((a.mode || currentMode) === "costumes" || (b.mode || currentMode) === "costumes") {
          return (a.name || "") === (b.name || "") && getMateRef(a) === getMateRef(b);
        }
        return getResolvedMateRef(a) === getResolvedMateRef(b);
      }

      function updateListSelectionClasses() {
        if (!isListViewActive()) return;
        animatrix.querySelectorAll(".card.list-card").forEach(card => {
          card.classList.toggle("selected", sameMateForList(card.__mate, currentDetailMate));
        });
      }

      function typeTag(typeName) {
        const t = typesData.find(x => x.name === typeName);
        return `<span style="background:${t ? t.color : '#ccc'}">${escapeHtml(typeName)}</span>`;
      }

      function getOptionalEntryText(...values) {
        return values
          .map(value => String(value || "").trim())
          .find(value => value && !/^(?:no entry yet\.?|ungathered|undefined|null)$/i.test(value)) || "";
      }

      function mateVitalsHtml(mate) {
        const profileHtml = () => {
          const fields = [
            ["Gender Split", getGenderSplitLabel(mate.genderSplit)],
            ["Average Height", mate.averageHeight || mate.height || "Ungathered"],
            ["Average Length", mate.averageLength || "Ungathered"],
            ["Average Width", mate.averageWidth || "Ungathered"],
            ["Average Weight", mate.averageWeight || "Ungathered"],
            ["Primary Color", mate.primaryColor || mate.color || "Ungathered"]
          ];
          if (mate.uniqueHeight) fields.push(["Unique Height", mate.uniqueHeight]);
          if (mate.uniqueLength) fields.push(["Unique Length", mate.uniqueLength]);
          if (mate.uniqueWidth) fields.push(["Unique Width", mate.uniqueWidth]);
          if (mate.uniqueWeight) fields.push(["Unique Weight", mate.uniqueWeight]);
          const uniqueFeatures = asArray(mate.uniqueFeature)
            .map(feature => getOptionalEntryText(feature))
            .filter(Boolean);
          if (uniqueFeatures.length) fields.push([
            uniqueFeatures.length === 1 ? "Unique Feature" : "Unique Features",
            uniqueFeatures.join(", ")
          ]);
          if ((mate.mode || currentMode) === "base" && getEvolutionStageInfo(mate).stages.has(1)) {
            const sacredIssue = getOptionalEntryText(mate.sacredIssue);
            const sacredSolution = getOptionalEntryText(mate.sacredSolution);
            if (sacredIssue) fields.push(["Sacred Issue", sacredIssue]);
            if (sacredSolution) fields.push(["Sacred Solution", sacredSolution]);
          }
          return fields.map(([label, value]) => `<p><b>${label}:</b> ${escapeHtml(value)}</p>`).join("");
        };

        if ((mate.mode || currentMode) === "costumes") {
          const visualAppearance = getOptionalEntryText(mate.visualAppearance, mate.visualDescription);
          const reference = mate.reference || mate.referenceImage || mate.ref;
          const obtainable = Array.isArray(mate.versions) ? mate.versions.filter(Boolean).join(", ") : String(mate.versions || mate.firstObtainableUpdate || "").trim();
          const visualHtml = visualAppearance ? `<p><b>Visual Appearance:</b> ${escapeHtml(visualAppearance)}</p>` : "";
          const referenceHtml = reference ? `<p><b>Reference:</b> ${escapeHtml(reference)}</p>` : "";
          const obtainableHtml = obtainable ? `<p><b>First Obtainable:</b> ${escapeHtml(obtainable)}</p>` : "";
          const obtainmentHtml = renderObtainmentHtml(mate);
          const sequenceList = getMateSequences(mate);
          const sequenceHtml = sequenceList.length ? `<p><b>Sequences:</b> ${sequenceList.map(sequence => escapeHtml(sequence)).join(", ")}</p>` : "";
          return `<div class="mate-meta">${profileHtml()}${visualHtml}${referenceHtml}${obtainableHtml}${sequenceHtml}${obtainmentHtml}</div>`;
        }
        const biomes = getMateBiomes(mate);
        const subBiomes = getMateSubBiomes(mate);
        const biomeText = biomes.length ? biomes.map(b => escapeHtml(b)).join(", ") : "Unknown";
        const subBiomeHtml = subBiomes.length ? `<p><b>Sub-Biomes:</b> ${subBiomes.map(b => escapeHtml(b)).join(", ")}</p>` : "";
        const etymology = mate.etymology ? `<p><b>Etymology:</b> ${escapeHtml(mate.etymology)}</p>` : "";
        const firstScannable = mate.firstScannableUpdate
          ? `<p><b>First Scannable Update:</b> ${escapeHtml(mate.firstScannableUpdate)}</p>`
          : "";
        const firstWildCatchable = mate.firstWildCatchableUpdate
          ? `<p><b>First Wild-Capturable Update:</b> ${escapeHtml(mate.firstWildCatchableUpdate)}</p>`
          : "";
        const visualDescriptionText = getOptionalEntryText(mate.visualDescription);
        const visualDescription = visualDescriptionText
          ? `<p><b>Visual Description:</b> ${escapeHtml(visualDescriptionText)}</p>`
          : "";
        const sequenceList = getMateSequences(mate);
        const sequenceHtml = sequenceList.length ? `<p><b>Sequences:</b> ${sequenceList.map(sequence => escapeHtml(sequence)).join(", ")}</p>` : "";
        const paragonOf = isParagon(mate) ? getParagonOf(mate) : "";
        const paragonHtml = paragonOf ? `<p><b>Paragon of:</b> ${escapeHtml(paragonOf)}</p>` : "";
        const showDatabaseBiome = currentMode !== "database" || sequenceList.includes("Blarb Island");
        const biomeHtml = showDatabaseBiome ? `<p><b>Biomes:</b> ${biomeText}</p>${subBiomeHtml}` : "";
        return `<div class="mate-meta">${biomeHtml}${sequenceHtml}${profileHtml()}${etymology}${firstScannable}${firstWildCatchable}${visualDescription}${paragonHtml}</div>`;
      }

      function asArray(value) {
        if (Array.isArray(value)) return value;
        if (value === null || value === undefined || value === "") return [];
        return [value];
      }

      function normalizeObtainmentItems(mate) {
        const raw = mate?.obtainment;

        if (Array.isArray(raw)) return raw;
        if (raw && typeof raw === "object") return [raw];
        if (typeof raw === "string" && raw.trim()) return [raw.trim()];

        if (typeof mate?.quest === "string" && mate.quest.trim()) {
          return [{ quest: { "quest desc": mate.quest.trim() } }];
        }

        return [];
      }

      function renderObtainmentHtml(mate) {
        const items = normalizeObtainmentItems(mate);
        if (!items.length) return `<b>Obtainment:</b><div>None</div>`;

        const blocks = [];

        items.forEach(item => {
          if (typeof item === "string") {
            blocks.push(`<div>${escapeHtml(item)}</div>`);
            return;
          }

          if (!item || typeof item !== "object") return;

          if (item.quest !== undefined) {
            asArray(item.quest).forEach(quest => {
              if (typeof quest === "string") {
                blocks.push(`<div><strong>Quest:</strong> ${escapeHtml(quest)}</div>`);
                return;
              }

              if (!quest || typeof quest !== "object") return;

              const questName = quest["quest-name"] || quest.questName || quest.name || "";
              const questDesc = quest["quest desc"] || quest.questDesc || quest.description || quest.desc || "";
              const parts = [];
              if (questName) parts.push(`<div><strong>Quest:</strong> ${escapeHtml(questName)}</div>`);
              if (questDesc) parts.push(`<div>${escapeHtml(questDesc)}</div>`);
              if (!parts.length) parts.push(`<div><strong>Quest:</strong> None</div>`);
              blocks.push(parts.join(""));
            });
          }

          if (item.shop !== undefined) {
            asArray(item.shop).forEach(shop => {
              if (typeof shop === "string") {
                blocks.push(`<div><strong>Shop:</strong> ${escapeHtml(shop)}</div>`);
                return;
              }

              if (!shop || typeof shop !== "object") return;

              const shopkeeper = shop.shopkeeper || shop["shopkeeper:"] || shop.keeper || "";
              const cost = shop.cost || "";
              const shopDesc = shop["shop-desc"] || shop.shopDesc || shop.description || shop.desc || "";
              const parts = [`<div><strong>Shop:</strong> ${escapeHtml(shopkeeper || "Unknown")}</div>`];
              if (cost) parts.push(`<div><strong>Cost:</strong> ${escapeHtml(cost)}</div>`);
              if (shopDesc) parts.push(`<div>${escapeHtml(shopDesc)}</div>`);
              blocks.push(parts.join(""));
            });
          }
        });

        if (!blocks.length) return `<b>Obtainment:</b><div>None</div>`;
        return `<b>Obtainment:</b>${blocks.map(block => `<div style="margin-top:6px;">${block}</div>`).join("")}`;
      }

      gridView.addEventListener("click", () => {
        listCostumeMode = false;
        gridView.classList.add("active");
        listView.classList.remove("active");
        animatrix.className = "grid";
        document.body.classList.remove("animatrix-list-view");
        updateListModeActions();
        renderAnimatrix();
      });
      listView.addEventListener("click", () => {
        listView.classList.add("active");
        gridView.classList.remove("active");
        animatrix.className = "list";
        document.body.classList.add("animatrix-list-view");
        listCostumeMode = false;
        listCostumeSourceMate = null;
        loadMode("base");
        setMainModeButton("base");
      });

      function setSortMode(nextSortMode) {
        sortMode = nextSortMode === "appearance" ? "appearance" : "id";
        if (idSortView) idSortView.classList.toggle("active", sortMode === "id");
        if (appearanceSortView) appearanceSortView.classList.toggle("active", sortMode === "appearance");
        animatrixData.sort(compareByCurrentSortMode);
        renderAnimatrix();
      }

      idSortView.addEventListener("click", () => setSortMode("id"));
      appearanceSortView.addEventListener("click", () => setSortMode("appearance"));
      const outlineToggle = document.getElementById("outlineToggle");
      outlineToggle.onclick = () => {
        const enabled = document.body.classList.toggle("animatrix-outline");
        outlineToggle.classList.toggle("active", enabled);
        outlineToggle.setAttribute("aria-pressed", String(enabled));
      };

      search.addEventListener("input", () => {
        if (!isRightClickSearchActive()) {
          rightClickSearchId = "";
          loadMode(currentMode);
          return;
        }
        renderAnimatrix();
      });


      const randomMateBtn = document.getElementById("randomMateBtn");

      randomMateBtn.addEventListener("click", () => {
        if (!animatrixData || animatrixData.length === 0) return;

        // Rebuild the currently visible list using the same filters
        const term = (search.value || "").trim().toLowerCase();
        const selectedTypes = getCheckedValues(typeOptionsEl);
        const selectedTypes2 = getCheckedValues(type2OptionsEl);
        const selectedParas = getCheckedValues(paraOptionsEl);
        const selectedVersions = getCheckedValues(versionOptionsEl);
        const selectedBiomes = modeSupportsBiomes(currentMode) ? getCheckedValues(biomeOptionsEl) : [];
        const selectedSubBiomes = modeSupportsBiomes(currentMode) ? getCheckedValues(subBiomeOptionsEl) : [];
        

        const intersects = (a, b) =>
          Array.isArray(a) && Array.isArray(b) && a.some(x => b.includes(x));

        const visibleMates = animatrixData.filter(mate => {
          if (!mate) return false;
          if (isMode(mate)) return false;
          if (!mateMatchesSearch(mate, term)) return false;
          if (selectedTypes.length) {
            if (!mate.types || !intersects(selectedTypes, mate.types)) return false;
          }
          if (selectedTypes2.length) {
            if (!mate.types || !intersects(selectedTypes2, mate.types)) return false;
          }
          if (selectedParas.length) {
            if (!mate.paraTypes || !intersects(selectedParas, mate.paraTypes)) return false;
          }
          if (!versionsPassFilter(mate, selectedVersions)) return false;
          if (modeSupportsBiomes(currentMode)) {
            const mateBiomes = getMateBiomes(mate);
            if (!biomesPassFilter(mateBiomes, selectedBiomes)) return false;
            if (!subBiomesPassFilter(mate, selectedSubBiomes, selectedBiomes)) return false;
          }
          if (!statusPassesFilter(mate)) return false;
          if (!stagePassesFilter(mate)) return false;
          return true;
        });

        if (!visibleMates.length) return;

        const randomIndex = Math.floor(Math.random() * visibleMates.length);

        openDetails(visibleMates[randomIndex]);
      });


      // Details modal logic
      function openDetails(mate) {
        // set mode badge and activate mode button if possible
        const mateMode = mate.mode || currentMode;
        setModeBadge(mateMode, mate);

        updateDetails(mate);
        updateListSelectionClasses();
        modal.classList.remove("hidden");
        scheduleBorgoSlorViewportUpdate();
      }

      function applyMateStyle(el, mate) {
        if (!el) return;

        // reset
        el.style.backgroundColor = "";
        el.style.color = "";
        el.style.fontFamily = "";
        el.style.border = "";
        el.style.removeProperty("--outline-color");
        el.classList.remove("event-anti");
        el.classList.remove("event-fools");
        el.classList.remove("event-lost");

        // event styles
        const eventKey = getEventKey(mate);
        if (eventKey === "lost") {
          el.style.backgroundColor = "#000";
          el.style.color = "#fff";
          el.classList.add("event-lost");
        }
        else if (eventKey === "halloween") {
          el.style.backgroundColor = "#4B0082";
          el.style.color = "#ff6c1c";
        } 
        else if (eventKey === "winter") {
          el.style.backgroundColor = "#001f4d";
          el.style.color = "#cce6ff";
        } 
        else if (eventKey === "fools") {
          el.style.backgroundColor = "#fff";
          el.style.color = "#000";
          el.style.fontFamily = "Arial, sans-serif";
          el.classList.add("event-fools");
        }
        else if (eventKey === "anti") {
          el.classList.add("event-anti");
        }

        // primary type border
        const primaryType = mate.types?.[0];
        const typeObj = typesData.find(t => t.name === primaryType);
        const outlineColor = eventKey === "lost" ? "#fff" : typeObj ? typeObj.color : "#ccc";
        el.style.setProperty("--outline-color", outlineColor);
        el.style.border = `${eventKey === "lost" ? 4 : 3}px solid ${outlineColor}`;
      }


      function updateDetails(mate) {
        currentDetailMate = mate;
        updateListModeActions();
        const modalContent =
        document.querySelector("#detailsModal .modal-content") ||
        document.getElementById("detailsModal");
        const mateImage = document.getElementById("mateImage");
        applyMateStyle(modalContent, mate);
        setModeBadge(mate.mode || currentMode, mate);
        document.getElementById("mateName").textContent = mate.name || "";
        mateImage.src = mate.image || "";
        mateImage.onclick = null;
        mateImage.removeAttribute("title");
        if ((mate.name || "").toLowerCase() === "blarb") {
          mateImage.title = "Open UPROD";
          mateImage.onclick = () => {
            if (window.uproNavigate?.("/credtrix")) return;
            const basePath = window.location.pathname.toLowerCase().startsWith("/upro/")
              ? "/UPRO"
              : "";
            window.location.href = `${basePath}/credtrix`;
          };
        }
        document.getElementById("mateVitals").innerHTML = mateVitalsHtml(mate);
        const mateVitals = document.getElementById("mateVitals");
        const detailBiome = getMateBiomes(mate)[0];
        const detailBiomeImage = getBiomeImagePath(detailBiome, getMateSubBiomes(mate, detailBiome)[0]);
        mateVitals.classList.toggle("biome-bg", Boolean(detailBiomeImage));
        if (detailBiomeImage) {
          mateVitals.style.setProperty("--biome-image", cssImageUrl(detailBiomeImage));
        } else {
          mateVitals.style.removeProperty("--biome-image");
        }

        // Types
        document.getElementById("mateTypes").innerHTML = currentMode !== "costumes"
          ? (mate.types || []).map(t => typeTag(t)).join("")
          : "";

        // Tabs
        const tabsContainer = document.querySelector(".dex-tabs");
        tabsContainer.innerHTML = "";
        tabsContainer.style.display = currentMode === "costumes" ? "none" : "";
        document.getElementById("mateTypes").style.display = currentMode === "costumes" ? "none" : "";

        {
          let tabNames = ["Discovered", "First Caught", "Experienced", "Callside"];
          if (currentMode === "costumes") tabNames = ["Store", "Catalog", "Callside"];
          const knownEntryKeys = new Set(currentMode === "costumes" ? ["Store Entry", "Catalog", "Callside"] : tabNames);
          const extraEntryKeys = Object.keys(mate.entryDetails || {}).filter(name => !knownEntryKeys.has(name));
          tabNames.push(...extraEntryKeys);

          tabNames.forEach((name, idx) => {
            const tabBtn = document.createElement("button");
            tabBtn.className = "dex-tab";
            if (idx === 0) tabBtn.classList.add("active");
            tabBtn.dataset.entry = name;
            tabBtn.textContent = name;

            tabBtn.onclick = () => {
              document.querySelectorAll(".dex-tab").forEach(t => t.classList.remove("active"));
              tabBtn.classList.add("active");

              let text;
              let entryKey = name;
              if (currentMode === "costumes") {
                if (name === "Store") {
                  entryKey = "Store Entry";
                  text = mate.store || "No entry yet.";
                }
                else if (name === "Catalog") text = mate.catalog || mate.description || "No entry yet.";
                else text = mate.callside || mate.reverense || "No entry yet";
              } else {
                const legacyEntry = name === "Callside" ? mate.dexEntries?.Reverense : null;
                text = mate.dexEntries ? (mate.dexEntries[name] || legacyEntry || mate.description) : mate.description;
                if (name === "Callside" && !mate.entryDetails?.Callside && mate.entryDetails?.Reverense) entryKey = "Reverense";
              }

              document.getElementById("mateDexText").textContent = text;
              const detail = mate.entryDetails?.[entryKey];
              const metadata = typeof detail === "object" && detail ? detail : {};
              document.getElementById("mateEntryMeta").textContent =
                `Writer: ${metadata.entryWriter || "Ungathered"} | Date Origin: ${metadata.entryDateOrigin || "Ungathered"} | Entry Date: ${metadata.entryDate || "Ungathered"}`;
            };

            tabsContainer.appendChild(tabBtn);
          });

          // show first tab content immediately
          tabsContainer.querySelector(".dex-tab").click();

          // Abilities container
          const abilityContainer = document.getElementById("abilityContainer");
          abilityContainer.innerHTML = "";
          abilityContainer.style.display = currentMode === "costumes" ? "none" : "";
          if (mate.ability) {
            const ab = abilitiesData.find(a => a.name === mate.ability);
            abilityContainer.innerHTML = ab
              ? `<b>Ability:</b><div style="margin-top:6px;"><strong>${escapeHtml(ab.name)}</strong> &mdash; ${escapeHtml(ab.text)}</div>`
              : `<b>Ability:</b> <div>${escapeHtml(mate.ability)}</div>`;
          } else if (currentMode === "costumes") {
            abilityContainer.innerHTML = renderObtainmentHtml(mate);
          }

          const listTypesContainer = document.getElementById("listTypesContainer");
          if (listTypesContainer) {
            listTypesContainer.innerHTML = isListViewActive() && currentMode !== "costumes"
              ? `<b>Types:</b> ${(mate.types || []).map(t => typeTag(t)).join("")}`
              : "";
          }

          // Para types
          const paraContainer = document.getElementById("paraTypesContainer");
          paraContainer.innerHTML = mate.paraTypes ? `<b>Para Types:</b> ${mate.paraTypes.map(p => typeTag(p)).join("")}` : "";

          // Evolution line (previous + current + next, same mode)
          const evoC = document.getElementById("evolutionsContainer");
          evoC.innerHTML = "";
          if (currentMode !== "costumes") {
            const mateMode = mate.mode || currentMode;
            const modeForms = getMateEvolutionPool(mate);
            const byName = new Map(modeForms.map(m => [m.name, m]));
            if (!byName.has(mate.name)) byName.set(mate.name, mate);

            const outgoing = new Map();
            const incoming = new Map();
            modeForms.forEach(m => {
              (m.evolvesTo || []).forEach(e => {
                if (!e || !e.name) return;
                if (!outgoing.has(m.name)) outgoing.set(m.name, []);
                outgoing.get(m.name).push({
                  to: e.name,
                  level: e.level,
                  item: e.Item,
                  info: e.info || e.customInfo
                });

                if (!incoming.has(e.name)) incoming.set(e.name, []);
                incoming.get(e.name).push({
                  from: m.name,
                  level: e.level,
                  item: e.Item,
                  info: e.info || e.customInfo
                });
              });
            });

            function collectReachableAncestors(startName) {
              const seen = new Set();
              const stack = [startName];
              while (stack.length) {
                const node = stack.pop();
                if (seen.has(node)) continue;
                seen.add(node);
                const parents = incoming.get(node) || [];
                parents.forEach(p => stack.push(p.from));
              }
              return seen;
            }

            function findCandidateRoots(startName) {
              const ancestorSet = collectReachableAncestors(startName);
              const roots = [...ancestorSet].filter(name => !(incoming.get(name) || []).length);
              return roots.length ? roots : [startName];
            }

            function buildAllPathsFrom(rootName) {
              const paths = [];
              function dfs(nodeName, names, requirements, seen) {
                const edges = outgoing.get(nodeName) || [];
                if (!edges.length) {
                  paths.push({ names: [...names], requirements: [...requirements] });
                  return;
                }
                let progressed = false;
                edges.forEach(edge => {
                  if (!edge || !edge.to || seen.has(edge.to)) return;
                  progressed = true;
                  names.push(edge.to);
                  requirements.push({ level: edge.level, item: edge.item, info: edge.info });
                  seen.add(edge.to);
                  dfs(edge.to, names, requirements, seen);
                  seen.delete(edge.to);
                  names.pop();
                  requirements.pop();
                });
                if (!progressed) {
                  paths.push({ names: [...names], requirements: [...requirements] });
                }
              }
              dfs(rootName, [rootName], [], new Set([rootName]));
              return paths;
            }

            function evolutionRequirementText(requirement) {
              if (!requirement) return "";
              const parts = [];
              if (requirement.level !== null && requirement.level !== undefined && requirement.level !== "") {
                parts.push(`Lvl ${requirement.level}`);
              }
              if (requirement.item !== null && requirement.item !== undefined && String(requirement.item).trim()) {
                parts.push(`Item: ${requirement.item}`);
              }
              if (requirement.info !== null && requirement.info !== undefined && String(requirement.info).trim()) {
                parts.push(String(requirement.info).trim());
              }
              return parts.join(" | ");
            }

            const allLines = findCandidateRoots(mate.name)
              .flatMap(root => buildAllPathsFrom(root))
              .filter(path => path.names.includes(mate.name));
            const seenPathKeys = new Set();
            const lines = allLines.filter(path => {
              const key = path.names.join("->");
              if (seenPathKeys.has(key)) return false;
              seenPathKeys.add(key);
              return true;
            });
            const shouldShowLine = lines.length > 0 && (incoming.has(mate.name) || outgoing.has(mate.name) || lines.some(l => l.names.length > 1));

            if (shouldShowLine) {
              evoC.innerHTML = "<b>Evolution Line:</b><br>";
              lines.forEach(line => {
                const lineEl = document.createElement("div");
                lineEl.className = "evo-line";

                line.names.forEach((name, idx) => {
                  const nodeMate = byName.get(name);
                  const node = document.createElement("div");
                  node.className = "evo-node" + (name === mate.name ? " current" : "");

                  const img = document.createElement("img");
                  img.src = (nodeMate && nodeMate.image) || "";
                  img.alt = name;
                  img.title = name;
                  if (nodeMate) img.onclick = () => openDetails(nodeMate);

                  const label = document.createElement("div");
                  label.className = "evo-name";
                  label.textContent = name;

                  node.appendChild(img);
                  node.appendChild(label);
                  lineEl.appendChild(node);

                  if (idx < line.names.length - 1) {
                    const link = document.createElement("div");
                    link.className = "evo-link";
                    const arrow = document.createElement("div");
                    arrow.className = "evo-arrow";
                    arrow.textContent = "→";
                    const lvl = document.createElement("div");
                    lvl.className = "evo-level";
                    lvl.textContent = evolutionRequirementText(line.requirements[idx]);
                    link.appendChild(arrow);
                    link.appendChild(lvl);
                    lineEl.appendChild(link);
                  }
                });

                evoC.appendChild(lineEl);
              });
            }
          }
        }

        const sacredC = document.getElementById("sacredContainer");
        const ModeC = document.getElementById("ModeContainer");
        sacredC.innerHTML = "";
        ModeC.innerHTML = "";
        if (isListViewActive()) {
          return;
        }
        const mateMode = mate.mode || currentMode;
        const modeForms = getMateModePool(mate);
        // Event Mode formes may live in a different tab from their base animate.
        const relatedEventModes = (crossTabFormsByRef.get(getResolvedMateRef(mate)) || [])
          .filter(form => getEventKey(form) && isMode(form));
        for (const form of relatedEventModes) {
          if (!modeForms.some(existing => existing.name === form.name && existing.mode === form.mode)) {
            modeForms.push(form);
          }
        }

        // Modes: same tab + same id, Mode entries only
        {
          const alternateGroupKey = getAlternateGroupKey(mate);
          const sameSpeciesSameMode = modeForms.filter(f => getAlternateGroupKey(f) === alternateGroupKey);
          const modeOnlyForms = sameSpeciesSameMode.filter(f => {
            if (f.name === mate.name && f.image === mate.image) return false;
            if (isMode(mate)) return true;
            return isMode(f);
          });

          if (modeOnlyForms.length) {
            ModeC.innerHTML = "<b>Modes:</b><br>";
            modeOnlyForms.forEach(form => {
              const img = document.createElement("img");
              img.src = form.image || "";
              img.title = `${form.name} (${form.mode})`;
              img.onclick = () => openDetails(form);
              img.style.width = "80px";
              img.style.margin = "4px";
              img.style.border = "2px solid #0ff";
              img.style.borderRadius = "10px";
              img.style.cursor = "pointer";
              ModeC.appendChild(img);
            });
          }
        }

        // Alternate Forms: same ref across tabs, excluding ncanon and Mode entries
        {
          const mateRef = getResolvedMateRef(mate);
          // Include every loaded mode directly as a fallback. This keeps
          // alternate formes visible when a grouped dataset was rebuilt with
          // a shared evolution-line ref after the cross-tab index was made.
          const indexedForms = crossTabFormsByRef.get(mateRef) || [];
          const allLoadedForms = Object.entries(allData).flatMap(([mode, mates]) =>
            mode === "evolution" ? [] : (mates || []).map(form => ({ ...form, mode }))
          );
          const sameSpeciesAllTabs = [...indexedForms, ...allLoadedForms.filter(form =>
            sharesAlternateIdentity(form, mate)
          )].filter((form, index, forms) => forms.findIndex(other =>
            other.name === form.name && other.mode === form.mode && other.image === form.image
          ) === index).filter(form => sharesAlternateIdentity(form, mate));
          const alternateForms = sameSpeciesAllTabs.filter(f => {
            if (f.name === mate.name && f.mode === mateMode) return false;
            if (isMode(f)) return false;
            if (isMode(mate) && (f.mode || "") === mateMode) return false;
            return true;
          });

          if (alternateForms.length) {
            sacredC.innerHTML = "<b>Alternate Forms:</b><br>";
            alternateForms.forEach(form => {
              const img = document.createElement("img");
              img.src = form.image || "";
              img.title = `${form.name} (${form.mode})`;
              img.onclick = () => openDetails(form);
              img.style.width = "80px";
              img.style.margin = "4px";
              img.style.border = "2px solid #0ff";
              img.style.borderRadius = "10px";
              img.style.cursor = "pointer";
              const choice = document.createElement("button");
              choice.type = "button";
              choice.className = "alternate-form-choice";
              choice.onclick = () => openDetails(form);
              img.onclick = null;
              img.alt = "";
              const label = document.createElement("span");
              label.textContent = form.name;
              choice.append(img, label);
              sacredC.appendChild(choice);
            });
          }
        }

        scheduleBorgoSlorViewportUpdate();
      }


      // Mode badge + auto-activate mode button
      function setModeBadge(mode, mate) {
        const rarityText = getRarities(mate).join("+");
        modeBadge.textContent = mode ? `${mode.toUpperCase()} | ${rarityText}` : rarityText;
      }
      function activateModeButton(mode) {
        const match = modeButtons.find(b => b.dataset.mode === mode);
        if (match) {
          modeButtons.forEach(b => b.classList.remove("active"));
          match.classList.add("active");
          loadMode(mode);
        }
      }

      closeModal.onclick = () => {
        modal.classList.add("hidden");
        scheduleBorgoSlorViewportUpdate();
      };

      function navigateDetails(direction) {
        const displayedMates = Array.from(animatrix.querySelectorAll(".card"), card => card.__mate)
          .filter(Boolean);
        if (!displayedMates.length) return;
        const currentIndex = displayedMates.findIndex(mate => currentDetailMate &&
          mate.name === currentDetailMate.name &&
          getResolvedMateRef(mate) === getResolvedMateRef(currentDetailMate) &&
          (mate.mode || currentMode) === (currentDetailMate.mode || currentMode)
        );
        const nextIndex = currentIndex < 0
          ? (direction > 0 ? 0 : displayedMates.length - 1)
          : (currentIndex + direction + displayedMates.length) % displayedMates.length;
        openDetails(displayedMates[nextIndex]);
      }

      nextMate.onclick = () => navigateDetails(1);
      prevMate.onclick = () => navigateDetails(-1);

      function handleDetailsKeyDown(event) {
        if (modal.classList.contains("hidden") || event.defaultPrevented) return;
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.target instanceof Element &&
          (event.target.closest("input, textarea, select") || event.target.isContentEditable)) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        (event.key === "ArrowLeft" ? prevMate : nextMate).click();
      }
      document.addEventListener("keydown", handleDetailsKeyDown);

      // small HTML escape
      function escapeHtml(str) {
        if (str === null || str === undefined) return "";
        return String(str).replace(/[&<>"']/g, s => ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        }[s]));
      }

      window.addEventListener("scroll", scheduleBorgoSlorViewportUpdate, { passive: true });
      window.addEventListener("resize", scheduleBorgoSlorViewportUpdate);
      document.addEventListener("scroll", scheduleBorgoSlorViewportUpdate, true);
      borgoSlorObserver = new MutationObserver(scheduleBorgoSlorViewportUpdate);
      const animatrixPage = document.getElementById("animatrixPage");
      if (animatrixPage) {
        borgoSlorObserver.observe(animatrixPage, {
          attributes: true,
          attributeFilter: ["class", "hidden", "style", "aria-hidden"],
          childList: true,
          characterData: true,
          subtree: true
        });
      }

    return () => {
      document.removeEventListener("keydown", handleDetailsKeyDown);
      window.removeEventListener("scroll", scheduleBorgoSlorViewportUpdate);
      window.removeEventListener("resize", scheduleBorgoSlorViewportUpdate);
      document.removeEventListener("scroll", scheduleBorgoSlorViewportUpdate, true);
      borgoSlorObserver?.disconnect();
      clearBorgoSlorTextTransforms();
      document.getElementById("animatrixPage")?.classList.remove("borgo-slor-active");
      if (borgoSlorViewportFrame) {
        window.cancelAnimationFrame(borgoSlorViewportFrame);
        borgoSlorViewportFrame = 0;
      }
      document.body.classList.remove("animatrix-page", "animatrix-list-view", "animatrix-outline")
      const outlineToggle = document.getElementById("outlineToggle")
      if (outlineToggle) outlineToggle.onclick = null
      window.onload = null
    }
  }, [])

  return (
    <>
      {pageStyles && <style>{pageStyles}</style>}
      <div className="upro-page-root" id="animatrixPage"><header className="animatrix-header">
    <button
      id="searchHelpButton"
      className="search-help-button"
      type="button"
      title="Search help"
      aria-label="Show search help"
      aria-expanded="false"
      aria-controls="searchHelpModal"
    >i</button>
    <div style={{display: 'flex'}}>
      <div id="nav-btn">
        <a href="/">
          <button>Main Menu</button>
        </a>
      </div>
      <a href="/catalog">
        <button>Categories</button>
      </a>
      <a href="/vote">
        <button>Vote</button>
      </a>
      <button id="statsBtn">Stats</button>
      <button id="randomMateBtn" title="Random Mate">Random</button>
    </div>
    <h1>The Animatrix</h1>
    <p id="animatrixSubtitle" hidden />
    <div className="controls">
      <input type="text" id="search" placeholder="Search..." />
      {/* Custom checkbox-dropdown for Types */}
      <div className="multi-filter" id="typeFilterWrapper">
        <button className="filter-toggle" id="typeToggle">Types ▾</button>
        <div className="filter-panel" id="typePanel" aria-hidden="true">
          <div className="panel-actions">
            <button id="clearTypes" className="clear-btn">Clear</button>
          </div>
          <div className="options" id="typeOptions" />
        </div>
      </div>
      {/* Secondary Type parameter */}
      <div className="multi-filter" id="type2FilterWrapper">
        <button className="filter-toggle" id="type2Toggle">Other Types ▾</button>
        <div className="filter-panel" id="type2Panel" aria-hidden="true">
          <div className="panel-actions">
            <button id="clearTypes2" className="clear-btn">Clear</button>
          </div>
          <div className="options" id="type2Options" />
        </div>
      </div>
      {/* Custom checkbox-dropdown for Para Types */}
      <div className="multi-filter" id="paraFilterWrapper">
        <button className="filter-toggle" id="paraToggle">Para Types ▾</button>
        <div className="filter-panel" id="paraPanel" aria-hidden="true">
          <div className="panel-actions">
            <button id="clearParas" className="clear-btn">Clear</button>
          </div>
          <div className="options" id="paraOptions" />
        </div>
      </div>
      <div className="multi-filter" id="genderFilterWrapper">
        <button className="filter-toggle" id="genderToggle">Gender</button>
        <div className="filter-panel" id="genderPanel" aria-hidden="true">
          <div className="panel-actions">
            <button id="clearGenders" className="clear-btn">Clear</button>
          </div>
          <div className="options" id="genderOptions" />
        </div>
      </div>
      {/* Version filters */}
      <div className="multi-filter" id="versionFilterWrapper">
        <button className="filter-toggle" id="versionToggle">Versions ▾</button>
        <div className="filter-panel" id="versionPanel" aria-hidden="true">
          <div className="panel-actions">
            <button id="clearVersions" className="clear-btn">Clear</button>
            <select id="versionBasis" className="clear-btn" aria-label="Filter updates by">
              <option value="scannable">Scannable</option>
              <option value="catchable">Catchable</option>
            </select>
          </div>
          <div className="options" id="versionOptions" />
        </div>
      </div>
      {/* Database source tab filters */}
      <div className="multi-filter" id="databaseTabFilterWrapper" style={{display: 'none'}}>
        <button className="filter-toggle" id="databaseTabToggle">Tabs ▾</button>
        <div className="filter-panel" id="databaseTabPanel" aria-hidden="true">
          <div className="panel-actions">
            <button id="clearDatabaseTabs" className="clear-btn">Clear</button>
          </div>
          <div className="options" id="databaseTabOptions" />
        </div>
      </div>
      {/* Base/Event biome filters */}
      <div className="multi-filter" id="biomeFilterWrapper">
        <button className="filter-toggle" id="biomeToggle">Biome ▾</button>
        <div className="filter-panel" id="biomePanel" aria-hidden="true">
          <div className="panel-actions">
            <button id="clearBiomes" className="clear-btn">Clear</button>
          </div>
          <div className="options" id="biomeOptions" />
        </div>
      </div>
      <div className="multi-filter" id="subBiomeFilterWrapper" style={{display: 'none'}}>
        <button className="filter-toggle" id="subBiomeToggle">Sub-Biome ▾</button>
        <div className="filter-panel" id="subBiomePanel" aria-hidden="true">
          <div className="panel-actions">
            <button id="clearSubBiomes" className="clear-btn">Clear</button>
          </div>
          <div className="options" id="subBiomeOptions" />
        </div>
      </div>
      <div className="multi-filter" id="sequenceFilterWrapper">
        <button className="filter-toggle" id="sequenceToggle">Sequences ▾</button>
        <div className="filter-panel" id="sequencePanel" aria-hidden="true">
          <div className="panel-actions"><button id="clearSequences" className="clear-btn">Clear</button></div>
          <div className="options" id="sequenceOptions" />
        </div>
      </div>
      <div className="multi-filter" id="bonusFilterWrapper">
        <button className="filter-toggle" id="bonusToggle">Bonuses ▾</button>
        <div className="filter-panel" id="bonusPanel" aria-hidden="true">
          <div className="panel-actions"><button id="clearBonuses" className="clear-btn">Clear</button></div>
          <div className="options" id="bonusOptions" />
        </div>
      </div>
      {/* Status filter */}
      <div className="multi-filter" id="statusFilterWrapper">
        <button className="filter-toggle" id="statusToggle">Status ▾</button>
        <div className="filter-panel" id="statusPanel" aria-hidden="true">
          <div className="options" id="statusOptions">
            <label className="opt">
              <input type="radio" name="statusFilter" defaultValue="all" defaultChecked />
              <span>All</span>
            </label>
            <label className="opt">
              <input type="radio" name="statusFilter" defaultValue="missingno" />
              <span>MissingNos</span>
            </label>
            <label className="opt">
              <input type="radio" name="statusFilter" defaultValue="designed" />
              <span>Designed</span>
            </label>
            <label className="opt">
              <input type="radio" name="statusFilter" defaultValue="nonfinalized" />
              <span>Non-Finalized</span>
            </label>
            <label className="opt">
              <input type="radio" name="statusFilter" defaultValue="conceptualized" />
              <span>Conceptualized</span>
            </label>
            <label className="opt">
              <input type="radio" name="statusFilter" defaultValue="finalized" />
              <span>Finalized</span>
            </label>
          </div>
        </div>
      </div>
      <div className="multi-filter" id="stageFilterWrapper">
        <button className="filter-toggle" id="stageToggle">Stage ▾</button>
        <div className="filter-panel" id="stagePanel" aria-hidden="true">
          <div className="options" id="stageOptions">
            <label className="opt">
              <input type="radio" name="stageFilter" defaultValue="all" defaultChecked />
              <span>All Stages</span>
            </label>
            <label className="opt">
              <input type="radio" name="stageFilter" defaultValue="stage-1" />
              <span>Stage 1</span>
            </label>
            <label className="opt">
              <input type="radio" name="stageFilter" defaultValue="stage-2" />
              <span>Stage 2</span>
            </label>
            <label className="opt">
              <input type="radio" name="stageFilter" defaultValue="stage-3" />
              <span>Stage 3</span>
            </label>
            <label className="opt">
              <input type="radio" name="stageFilter" defaultValue="first" />
              <span>First Stage</span>
            </label>
            <label className="opt">
              <input type="radio" name="stageFilter" defaultValue="middle" />
              <span>Middle Stage</span>
            </label>
            <label className="opt">
              <input type="radio" name="stageFilter" defaultValue="final" />
              <span>Final Stage</span>
            </label>
          </div>
        </div>
      </div>
      <div className="view-toggle">
        <button id="gridView" className="active">Grid</button>
        <button id="listView">List</button>
      </div>
      <div className="view-toggle">
        <button id="appearanceSortView">Appearance</button>
        <button id="idSortView" className="active">ID</button>
        <button id="outlineToggle" type="button" aria-pressed="false">Outline</button>
      </div>
      <div className="mode-switch" id="modeSwitch">
        <button className="mode-btn active" data-mode="base">Base</button>
        <button className="mode-btn" data-mode="sacred">Sacred</button>
        <button className="mode-btn" data-mode="ace">Ace</button>
        <button className="mode-btn" data-mode="ncanon">Non-Canon</button>
        <button className="mode-btn" data-mode="goner">Goner</button>
        <button className="mode-btn" data-mode="event">Event</button>
        <button className="mode-btn" data-mode="costumes">Costumes</button>
        <button className="mode-btn" data-mode="database">Database</button>
      </div>
    </div>
  </header>
  <div id="listModeActions" className="list-mode-actions" hidden />
  <p id="searchResultCount" className="search-result-count" role="status" aria-live="polite" hidden />
  <main id="animatrix" className="grid" />
  <div id="searchHelpModal" className="modal hidden">
    <div className="modal-content search-help-content">
      <button id="closeSearchHelp" className="close-btn" aria-label="Close search guide">✕</button>
      <div className="modal-header">
        <h2>Search Guide</h2>
      </div>
      <div className="modal-body search-help-body">
        <dl>
          <div><dt>Names</dt><dd>Enter a full or partial name, like <code>Lemody</code> or <code>lem</code>.</dd></div>
          <div><dt>IDs</dt><dd>Enter an exact ID, like <code>42</code> or <code>-3</code>.</dd></div>
          <div><dt>Stage</dt><dd>Use <code>1*</code>, <code>2*</code>, or <code>3*</code>.</dd></div>
          <div><dt>Line Position</dt><dd>Use fractions such as <code>1/3</code> to ask for the first stage of a three stage line. This works for any combination of the three numbers.</dd></div>
          <div><dt>Right Click</dt><dd>Right-click an animate card to search for every variation that shares its Animatrix ID.</dd></div>
        </dl>
      </div>
    </div>
  </div>
  {/* Details Modal */}
  <div id="detailsModal" className="modal hidden">
    <div className="modal-content">
      <button id="closeModal" className="close-btn">✕</button>
      <div className="modal-header">
        <h2 id="mateName" />
        <div className="types" id="mateTypes" />
        <div id="modeBadge" className="mode-badge" />
      </div>
      <div className="modal-body">
        <div className="image-container">
          <img id="mateImage" alt="" />
        </div>
        <div className="dex-tabs">
          <button className="dex-tab active" data-entry="Discovered">Discovered</button>
          <button className="dex-tab" data-entry="First Caught">First Caught</button>
          <button className="dex-tab" data-entry="Experienced">Experienced</button>
          <button className="dex-tab" data-entry="Callside">Callside</button>
        </div>
        <p id="mateDexText" />
        <p id="mateEntryMeta" />
        <div id="mateVitals" className="mate-vitals" />
        <div id="abilityContainer" />
        <div id="listTypesContainer" />
        <div id="paraTypesContainer" />
        <div id="evolutionsContainer" />
        <div id="ModeContainer" />
        <div id="sacredContainer" />
      </div>
      <div className="modal-footer">
        <button id="prevMate" className="nav-btn">← Previous</button>
        <button id="nextMate" className="nav-btn">Next →</button>
      </div>
    </div>
  </div>
  <div id="statsModal" className="modal hidden">
    <div className="modal-content">
      <button id="closeStats" className="close-btn">✕</button>
      <h2>Animatrix Statistics</h2>
      <div id="statsContent" />
    </div>
  </div></div>
    </>
  )
}
