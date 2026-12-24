/**
 * NWT Bible Tracker — Logique Interactive
 * Compagnon de lecture quotidien NWT
 */

document.addEventListener('DOMContentLoaded', () => {
  // =========================================================================
  // Constantes & Paramètres de calcul
  // =========================================================================
  const TARGET_VERSES = 29; // ~28-29 versets par portion pour le plan 3 ans (1096 jours)

  // Langue & Thème
  let currentLang = localStorage.getItem('bibleLang') || 'fr';
  let currentTheme = localStorage.getItem('bibleTheme') || 'dark';
  let currentPlan = localStorage.getItem('biblePlanYears') || '3'; // '1', '2', '3' ans

  // Données de lecture & annotations
  let savedProgress = {}; // { [portionId]: "YYYY-MM-DD" }
  let savedNotes = {};    // { [portionId]: { text: string, isFav: boolean, date: string } }
  let lastReadBookSlug = null;
  let currentDetailBook = null;
  let editingPortionId = null;

  // Cache des portions générées pour tous les livres
  const portionsCache = new Map();

  // Traductions de l'interface
  const i18n = {
    fr: {
      brandTagline: "Compagnon d'étude & lecture",
      tabReading: "Lecture",
      tabLibrary: "Bibliothèque",
      tabStats: "Statistiques",
      tabNotes: "Mes Notes",
      heroNext: "Prochaine étape",
      heroEstimate: "⏱️ ~5-7 min",
      heroReadJw: "Lire sur JW.org",
      heroMarkRead: "Marquer comme lu",
      heroMarked: "Terminé aujourd'hui !",
      heroOfBible: "de la Bible lue",
      heroSeeBook: "Voir le livre →",
      goalTitle: "Objectif",
      plan1Yr: "Plan 1 an (~3 portions/j)",
      plan2Yrs: "Plan 2 ans (~1.5 portions/j)",
      plan3Yrs: "Plan 3 ans (1 portion/j)",
      progTitle: "Progression",
      portionsRemaining: "portions restantes",
      streakTitle: "Régularité",
      daysStreak: "jours",
      dayStreak: "jour",
      streakDoneToday: "Objectif du jour accompli ! 🔥",
      streakPending: "Lecture aujourd'hui en attente",
      thisMonthTitle: "Ce mois-ci",
      monthSpeed: "Moyenne :",
      perDay: "/ jour",
      heatmapHeading: "🗓️ Calendrier d'Activité",
      heatmapSubtext: "Vos lectures sur les 365 derniers jours",
      legendLess: "Moins",
      legendMore: "Plus",
      sectionsHeading: "📑 Progression par Ensembles",
      sectionsSubtext: "Loi, Histoire, Poésie, Prophètes, Évangiles, Épîtres",
      searchPlaceholder: "Rechercher un livre, une portion (ex: Genèse, Luc 4, Psaumes)...",
      filterAll: "Tous (66)",
      filterHebrew: "Écritures Hébraïques (39)",
      filterGreek: "Écritures Grecques (27)",
      filterCompleted: "Terminés",
      filterInProgress: "En cours",
      filterNotStarted: "Non commencés",
      statsOverview: "📊 Synthèse de Progression",
      totalBible: "Bible globale",
      otLabel: "Écritures Hébraïques",
      ntLabel: "Écritures Grecques",
      booksDone: "Livres achevés",
      projTitle: "Estimation d'achèvement",
      badgesHeading: "🏆 Succès & Jalons",
      badgesSubtext: "Célébrez vos étapes régulières de méditation",
      notesHeading: "📝 Mes Notes & Versets Clés",
      notesSubtext: "Toutes vos réflexions et favoris associés à vos portions de lecture",
      notesSearchPlaceholder: "Filtrer dans mes notes...",
      notesEmpty: "Aucune note pour le moment. Cliquez sur l'icône 📝 d'une portion pour noter un verset marquant !",
      readOnJw: "Lire",
      btnBack: "← Retour",
      btnPrev: "← Précédent",
      btnNext: "Suivant →",
      btnMarkAll: "Tout cocher",
      btnUnmarkAll: "Tout décocher",
      portionLabelCh: "Ch.",
      modalNoteTitle: "Note pour",
      modalFavLabel: "⭐ Ajouter aux portions favorites",
      modalTextLabel: "Notes personnelles :",
      modalSave: "Enregistrer",
      modalCancel: "Annuler",
      modalDelete: "Supprimer",
      backupTitle: "📦 Sauvegarde des données",
      backupSuccess: "Données exportées avec succès !",
      importSuccess: "Données importées avec succès !",
      importError: "Erreur lors de l'importation. Format non reconnu.",
      resetConfirm: "Êtes-vous sûr de vouloir réinitialiser toute votre progression ?",
      resetDone: "Progression réinitialisée."
    },
    en: {
      brandTagline: "Study & Bible reading companion",
      tabReading: "Reading",
      tabLibrary: "Library",
      tabStats: "Statistics",
      tabNotes: "My Notes",
      heroNext: "Next portion",
      heroEstimate: "⏱️ ~5-7 min",
      heroReadJw: "Read on JW.org",
      heroMarkRead: "Mark as read",
      heroMarked: "Completed today!",
      heroOfBible: "of the Bible completed",
      heroSeeBook: "View book →",
      goalTitle: "Goal",
      plan1Yr: "1-year plan (~3 portions/day)",
      plan2Yrs: "2-year plan (~1.5 portions/day)",
      plan3Yrs: "3-year plan (1 portion/day)",
      progTitle: "Progress",
      portionsRemaining: "portions remaining",
      streakTitle: "Consistency",
      daysStreak: "days",
      dayStreak: "day",
      streakDoneToday: "Daily goal completed! 🔥",
      streakPending: "Today's reading pending",
      thisMonthTitle: "This month",
      monthSpeed: "Average:",
      perDay: "/ day",
      heatmapHeading: "🗓️ Activity Heatmap",
      heatmapSubtext: "Your reading activity over the past 365 days",
      legendLess: "Less",
      legendMore: "More",
      sectionsHeading: "📑 Progress by Sections",
      sectionsSubtext: "Law, History, Poetry, Prophets, Gospels, Epistles",
      searchPlaceholder: "Search book or chapter (e.g. Genesis, Luke 4, Psalms)...",
      filterAll: "All (66)",
      filterHebrew: "Hebrew-Aramaic (39)",
      filterGreek: "Christian Greek (27)",
      filterCompleted: "Completed",
      filterInProgress: "In progress",
      filterNotStarted: "Not started",
      statsOverview: "📊 Reading Synthesis",
      totalBible: "Entire Bible",
      otLabel: "Hebrew Scriptures",
      ntLabel: "Greek Scriptures",
      booksDone: "Books completed",
      projTitle: "Estimated completion",
      badgesHeading: "🏆 Milestones & Badges",
      badgesSubtext: "Celebrate your regular meditation milestones",
      notesHeading: "📝 My Notes & Key Verses",
      notesSubtext: "All your thoughts and favorites attached to reading portions",
      notesSearchPlaceholder: "Filter through notes...",
      notesEmpty: "No notes yet. Click the 📝 icon on any portion to write down a key verse or thought!",
      readOnJw: "Read",
      btnBack: "← Back",
      btnPrev: "← Previous",
      btnNext: "Next →",
      btnMarkAll: "Check all",
      btnUnmarkAll: "Uncheck all",
      portionLabelCh: "Ch.",
      modalNoteTitle: "Note for",
      modalFavLabel: "⭐ Add to favorite portions",
      modalTextLabel: "Personal reflections:",
      modalSave: "Save",
      modalCancel: "Cancel",
      modalDelete: "Delete",
      backupTitle: "📦 Data Backup",
      backupSuccess: "Data exported successfully!",
      importSuccess: "Data imported successfully!",
      importError: "Error importing file. Invalid format.",
      resetConfirm: "Are you sure you want to reset all your reading progress?",
      resetDone: "Progress reset successfully."
    }
  };

  // Liste des succès / badges
  const BADGES = [
    { id: 'first_step', icon: '🌱', titleFr: 'Premier pas', titleEn: 'First Step', descFr: 'Terminer votre toute première portion', descEn: 'Complete your very first portion', check: (c) => c.totalCompleted >= 1 },
    { id: 'streak_3', icon: '🔥', titleFr: 'Étincelle', titleEn: 'Spark', descFr: 'Maintenir une série de 3 jours consécutifs', descEn: 'Maintain a 3-day reading streak', check: (c) => c.streak >= 3 },
    { id: 'streak_7', icon: '⚡', titleFr: 'Flamme solide', titleEn: 'Solid Flame', descFr: 'Maintenir une série de 7 jours consécutifs', descEn: 'Maintain a 7-day reading streak', check: (c) => c.streak >= 7 },
    { id: 'streak_30', icon: '🌟', titleFr: 'Habitude ancrée', titleEn: 'Habit Master', descFr: '30 jours consécutifs de méditation', descEn: '30 consecutive days of meditation', check: (c) => c.streak >= 30 },
    { id: 'first_book', icon: '📖', titleFr: 'Premier Livre', titleEn: 'First Book', descFr: 'Achever un livre biblique entier', descEn: 'Complete any full Bible book', check: (c) => c.completedBooksCount >= 1 },
    { id: 'pentateuch_done', icon: '📜', titleFr: 'La Loi', titleEn: 'The Law', descFr: 'Achever les 5 livres du Pentateuque', descEn: 'Complete all 5 Pentateuch books', check: (c) => c.isGroupDone('pentateuch') },
    { id: 'gospels_done', icon: '✨', titleFr: 'Bonne Nouvelle', titleEn: 'Good News', descFr: 'Achever les 4 Évangiles et les Actes', descEn: 'Complete all Gospels and Acts', check: (c) => c.isGroupDone('gospels_acts') },
    { id: 'halfway', icon: '🎯', titleFr: 'Mi-parcours', titleEn: 'Halfway Hero', descFr: 'Atteindre 50% de la Bible complète', descEn: 'Reach 50% of the entire Bible', check: (c) => c.percentage >= 50 }
  ];

  // =========================================================================
  // Synchronisation Directe Sans Dépendance Externe (Lien Magique & QR Code)
  // Toutes les données sont compressées directement dans le lien ou QR Code
  // Zéro panne, zéro serveur tiers, fonctionne à 100% hors-ligne et en ligne
  // =========================================================================
  // =========================================================================
  // Synchronisation Directe Sans Dépendance Externe (QR Code & Lien)
  // Format JSON pur en Base64 standard (sans dépendance d'encodage URI)
  // =========================================================================
  function generateSyncPayloadString() {
    // S'assurer que les données en mémoire et locales sont synchronisées
    const currentProgressFr = currentLang === 'fr' ? savedProgress : (JSON.parse(localStorage.getItem('bibleReadingProgress_fr') || '{}'));
    const currentProgressEn = currentLang === 'en' ? savedProgress : (JSON.parse(localStorage.getItem('bibleReadingProgress_en') || '{}'));

    const payload = {
      nwt: 1,
      pf: currentProgressFr,
      pe: currentProgressEn,
      nf: currentLang === 'fr' ? savedNotes : (JSON.parse(localStorage.getItem('bibleNotes_fr') || '{}')),
      ne: currentLang === 'en' ? savedNotes : (JSON.parse(localStorage.getItem('bibleNotes_en') || '{}')),
      lf: currentLang === 'fr' ? (lastReadBookSlug || '') : (localStorage.getItem('lastReadBook_fr') || ''),
      le: currentLang === 'en' ? (lastReadBookSlug || '') : (localStorage.getItem('lastReadBook_en') || ''),
      p: currentPlan
    };

    const jsonStr = JSON.stringify(payload);
    // Base64 standard sécurisé UTF-8
    return "NWT:" + btoa(encodeURIComponent(jsonStr).replace(/%([0-9A-F]{2})/g, (match, p1) => {
      return String.fromCharCode('0x' + p1);
    }));
  }

  function generateSyncUrl() {
    const encodedData = generateSyncPayloadString();
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    return `${baseUrl}#import=${encodedData}`;
  }

  function applyImportData(rawScanned) {
    if (!rawScanned) return false;
    let raw = rawScanned.trim();

    // Si c'est une URL complète qui a été scannée
    if (raw.includes('#import=')) {
      raw = raw.split('#import=')[1];
    }

    try {
      let jsonStr = '';

      if (raw.startsWith('NWT:')) {
        const b64 = raw.slice(4);
        jsonStr = decodeURIComponent(Array.prototype.map.call(atob(b64), (c) => {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
      } else if (raw.startsWith('NWT1:') && typeof LZString !== 'undefined') {
        jsonStr = LZString.decompressFromEncodedURIComponent(raw.slice(5));
      } else {
        // Essai direct Base64 ou LZString
        try {
          jsonStr = decodeURIComponent(Array.prototype.map.call(atob(raw), (c) => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(''));
        } catch {
          if (typeof LZString !== 'undefined') {
            jsonStr = LZString.decompressFromEncodedURIComponent(raw);
          }
        }
      }

      if (!jsonStr) return false;
      const data = JSON.parse(jsonStr);

      if (data && (data.pf || data.p_fr || data.nwt)) {
        // Sauvegarder les données
        if (data.pf) localStorage.setItem('bibleReadingProgress_fr', JSON.stringify(data.pf));
        if (data.pe) localStorage.setItem('bibleReadingProgress_en', JSON.stringify(data.pe));
        if (data.nf) localStorage.setItem('bibleNotes_fr', JSON.stringify(data.nf));
        if (data.ne) localStorage.setItem('bibleNotes_en', JSON.stringify(data.ne));
        if (data.lf) localStorage.setItem('lastReadBook_fr', data.lf);
        if (data.le) localStorage.setItem('lastReadBook_en', data.le);
        if (data.p) {
          currentPlan = data.p;
          localStorage.setItem('biblePlanYears', currentPlan);
        }

        // Ancien format rétrocompatible
        if (data.p_fr) localStorage.setItem('bibleReadingProgress_fr', JSON.stringify(data.p_fr));
        if (data.p_en) localStorage.setItem('bibleReadingProgress_en', JSON.stringify(data.p_en));
        if (data.n_fr) localStorage.setItem('bibleNotes_fr', JSON.stringify(data.n_fr));
        if (data.n_en) localStorage.setItem('bibleNotes_en', JSON.stringify(data.n_en));
        if (data.lr_fr) localStorage.setItem('lastReadBook_fr', data.lr_fr);
        if (data.lr_en) localStorage.setItem('lastReadBook_en', data.lr_en);
        if (data.plan) {
          currentPlan = data.plan;
          localStorage.setItem('biblePlanYears', currentPlan);
        }

        loadLocalData();
        refreshAllViews();
        return true;
      }
    } catch (err) {
      console.error("Erreur de décodage:", err);
    }
    return false;
  }

  function checkUrlForImportData() {
    const hash = window.location.hash;
    if (hash && hash.startsWith('#import=')) {
      const encoded = hash.replace('#import=', '');
      if (applyImportData(encoded)) {
        history.replaceState(null, null, ' ');
        alert("✅ Synchronisation réussie ! Toutes vos lectures et notes ont été importées sur cet appareil.");
      }
    }
  }

  let html5QrScanner = null;

  function setupSyncSystem() {
    const syncModal = document.getElementById('sync-modal');
    const syncBtn = document.getElementById('sync-modal-btn');
    const closeBtn = document.getElementById('sync-modal-close-btn');
    const qrContainer = document.getElementById('qrcode-container');
    const magicUrlInput = document.getElementById('sync-magic-url');
    const copyUrlBtn = document.getElementById('btn-copy-magic-url');

    const tabBtnShow = document.getElementById('tab-btn-show-qr');
    const tabBtnScan = document.getElementById('tab-btn-scan-qr');
    const viewShow = document.getElementById('sync-view-show');
    const viewScan = document.getElementById('sync-view-scan');
    const stopCameraBtn = document.getElementById('btn-stop-camera');

    // Vérifier à l'ouverture de page si l'URL contient des données importées
    checkUrlForImportData();

    function renderQrAndUrl() {
      const syncPayload = generateSyncPayloadString();
      const syncUrl = `${window.location.origin}${window.location.pathname}#import=${syncPayload}`;
      if (magicUrlInput) magicUrlInput.value = syncUrl;

      if (qrContainer) {
        qrContainer.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
          // Utiliser directement le payload compact NWT1:... dans le QR Code pour une lecture instantanée
          new QRCode(qrContainer, {
            text: syncPayload,
            width: 220,
            height: 220,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.M
          });
        }
      }
    }

    function stopCamera() {
      if (html5QrScanner) {
        html5QrScanner.stop().then(() => {
          html5QrScanner.clear();
          html5QrScanner = null;
          if (stopCameraBtn) stopCameraBtn.style.display = 'none';
        }).catch(() => {
          html5QrScanner = null;
          if (stopCameraBtn) stopCameraBtn.style.display = 'none';
        });
      }
    }

    function startCamera() {
      if (typeof Html5Qrcode === 'undefined') {
        alert("Le module de caméra n'a pas pu être chargé. Vérifiez votre connexion internet.");
        return;
      }

      const readerEl = document.getElementById('qr-reader');
      if (!readerEl) return;
      readerEl.innerHTML = '';

      html5QrScanner = new Html5Qrcode("qr-reader");

      // Sur iPad/iOS Safari, facingMode "environment" ou sélection automatique de caméra
      const config = {
        fps: 15,
        qrbox: (viewfinderWidth, viewfinderHeight) => {
          const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
          return {
            width: Math.floor(minEdge * 0.85),
            height: Math.floor(minEdge * 0.85)
          };
        }
      };

      let hasScanned = false;

      const onScanSuccess = (decodedText) => {
        if (hasScanned) return;
        hasScanned = true;

        if (navigator.vibrate) navigator.vibrate(200);
        stopCamera();

        if (applyImportData(decodedText)) {
          if (syncModal) syncModal.style.display = 'none';
          alert("✅ Synchronisation réussie ! Toutes vos lectures et notes ont été importées.");
        } else {
          hasScanned = false;
          alert("Le code scanné n'est pas un code de synchronisation NWT valide.");
        }
      };

      // Tenter d'abord la caméra arrière ("environment"), puis caméra par défaut si iPad/tablette
      html5QrScanner.start({ facingMode: "environment" }, config, onScanSuccess, () => {})
        .then(() => {
          if (stopCameraBtn) stopCameraBtn.style.display = 'block';
        })
        .catch((err) => {
          console.warn("Retrying default camera for iPad/tablet:", err);
          // Fallback caméra iPad/Safari
          html5QrScanner.start({ facingMode: "user" }, config, onScanSuccess, () => {})
            .then(() => {
              if (stopCameraBtn) stopCameraBtn.style.display = 'block';
            })
            .catch((err2) => {
              console.error("Camera fail iPad:", err2);
              alert("Impossible d'activer la caméra sur cet iPad. Vérifiez Réglages iPad -> Safari -> Caméra (Autoriser), ou collez directement la clé sous le QR Code.");
            });
        });
    }

    const pasteKeyInput = document.getElementById('input-paste-key');
    const applyPasteKeyBtn = document.getElementById('btn-apply-paste-key');

    if (applyPasteKeyBtn && pasteKeyInput) {
      applyPasteKeyBtn.onclick = () => {
        const val = pasteKeyInput.value.trim();
        if (!val) return;
        if (applyImportData(val)) {
          if (syncModal) syncModal.style.display = 'none';
          alert("✅ Synchronisation réussie ! Vos données ont été importées.");
        } else {
          alert("Clé de synchronisation invalide.");
        }
      };
    }

    if (tabBtnShow && tabBtnScan) {
      tabBtnShow.onclick = () => {
        tabBtnShow.classList.add('active');
        tabBtnScan.classList.remove('active');
        viewShow.style.display = 'block';
        viewScan.style.display = 'none';
        stopCamera();
      };

      tabBtnScan.onclick = () => {
        tabBtnScan.classList.add('active');
        tabBtnShow.classList.remove('active');
        viewShow.style.display = 'none';
        viewScan.style.display = 'block';
        startCamera();
      };
    }

    if (stopCameraBtn) {
      stopCameraBtn.onclick = stopCamera;
    }

    if (syncBtn) {
      syncBtn.onclick = () => {
        tabBtnShow.click();
        renderQrAndUrl();
        syncModal.style.display = 'flex';
      };
    }

    if (closeBtn) {
      closeBtn.onclick = () => {
        stopCamera();
        syncModal.style.display = 'none';
      };
    }

    if (copyUrlBtn) {
      copyUrlBtn.onclick = () => {
        if (magicUrlInput) {
          navigator.clipboard.writeText(magicUrlInput.value).then(() => {
            copyUrlBtn.textContent = "Copié !";
            setTimeout(() => { copyUrlBtn.textContent = "Copier"; }, 2000);
          });
        }
      };
    }
  }

  // =========================================================================
  // Initialisation & Persistance Locale
  // =========================================================================
  function initTheme() {
    document.documentElement.setAttribute('data-theme', currentTheme);
    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) {
      themeIcon.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
    }
  }

  function toggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('bibleTheme', currentTheme);
    initTheme();
  }

  function loadLocalData() {
    const progressKey = `bibleReadingProgress_${currentLang}`;
    const notesKey = `bibleNotes_${currentLang}`;
    const lastReadKey = `lastReadBook_${currentLang}`;

    // Migration depuis l'ancien format si disponible
    if (currentLang === 'fr' && !localStorage.getItem(progressKey)) {
      const oldProgress = localStorage.getItem('bibleReadingProgress');
      if (oldProgress) localStorage.setItem(progressKey, oldProgress);
      const oldLastRead = localStorage.getItem('lastReadBook');
      if (oldLastRead) localStorage.setItem(lastReadKey, oldLastRead);
    }

    try {
      savedProgress = JSON.parse(localStorage.getItem(progressKey)) || {};
    } catch {
      savedProgress = {};
    }

    try {
      savedNotes = JSON.parse(localStorage.getItem(notesKey)) || {};
    } catch {
      savedNotes = {};
    }

    lastReadBookSlug = localStorage.getItem(lastReadKey) || 'genese';
    currentPlan = localStorage.getItem('biblePlanYears') || '3';
  }

  function persistProgress() {
    localStorage.setItem(`bibleReadingProgress_${currentLang}`, JSON.stringify(savedProgress));
    if (lastReadBookSlug) {
      localStorage.setItem(`lastReadBook_${currentLang}`, lastReadBookSlug);
    }
  }

  function persistNotes() {
    localStorage.setItem(`bibleNotes_${currentLang}`, JSON.stringify(savedNotes));
    updateNotesBadge();
  }

  function getTodayString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // =========================================================================
  // Algorithme de découpage des portions bibliques
  // =========================================================================
  function getBookPortions(book) {
    if (portionsCache.has(book.slug)) {
      return portionsCache.get(book.slug);
    }

    const portions = [];
    let currentPortion = {
      startChapter: 1,
      endChapter: 1,
      startVerse: 1,
      endVerse: 0,
      totalVerses: 0
    };

    book.chapters.forEach((verseCount, index) => {
      const chapterNum = index + 1;

      // Si un chapitre seul dépasse 1.5x le seuil (ex: Psaume 119 ou Matthieu 26), le scinder
      if (verseCount > TARGET_VERSES * 1.5) {
        if (currentPortion.totalVerses > 0) {
          currentPortion.endChapter = chapterNum - 1;
          currentPortion.endVerse = book.chapters[index - 1];
          portions.push({ ...currentPortion });
          currentPortion = {
            startChapter: chapterNum,
            endChapter: chapterNum,
            startVerse: 1,
            endVerse: 0,
            totalVerses: 0
          };
        }

        let versesRemaining = verseCount;
        let currentVerse = 1;

        while (versesRemaining > 0) {
          let versesInChunk = Math.min(versesRemaining, TARGET_VERSES);
          if (versesRemaining - versesInChunk < 20 && versesRemaining > TARGET_VERSES) {
            versesInChunk = Math.ceil(versesRemaining / 2);
          }

          portions.push({
            startChapter: chapterNum,
            endChapter: chapterNum,
            startVerse: currentVerse,
            endVerse: Math.min(verseCount, currentVerse + versesInChunk - 1),
            totalVerses: versesInChunk
          });

          currentVerse += versesInChunk;
          versesRemaining -= versesInChunk;
        }

        if (index < book.chapters.length - 1) {
          currentPortion.startChapter = chapterNum + 1;
          currentPortion.startVerse = 1;
        }
      } else {
        if (currentPortion.totalVerses + verseCount > TARGET_VERSES * 1.2) {
          currentPortion.endChapter = chapterNum - 1;
          currentPortion.endVerse = book.chapters[index - 1];
          portions.push({ ...currentPortion });

          currentPortion = {
            startChapter: chapterNum,
            endChapter: chapterNum,
            startVerse: 1,
            endVerse: verseCount,
            totalVerses: verseCount
          };
        } else {
          currentPortion.endChapter = chapterNum;
          currentPortion.endVerse = verseCount;
          currentPortion.totalVerses += verseCount;
        }
      }
    });

    if (currentPortion.totalVerses > 0) {
      portions.push(currentPortion);
    }

    portionsCache.set(book.slug, portions);
    return portions;
  }

  function getPortionLabel(portion, book) {
    const t = i18n[currentLang];
    if (portion.startChapter === portion.endChapter) {
      const chapterVerseCount = book.chapters[portion.startChapter - 1];
      if (portion.startVerse === 1 && portion.endVerse === chapterVerseCount) {
        return `${t.portionLabelCh} ${portion.startChapter}`;
      }
      return `${t.portionLabelCh} ${portion.startChapter}:${portion.startVerse}-${portion.endVerse}`;
    }
    return `${t.portionLabelCh} ${portion.startChapter}-${portion.endChapter}`;
  }

  function getPortionJwUrl(book, portion) {
    if (currentLang === 'en') {
      return `https://www.jw.org/en/library/bible/study-bible/books/${book.slugEn}/${portion.startChapter}/`;
    }
    return `https://www.jw.org/fr/biblioth%C3%A8que/bible/bible-d-etude/livres/${book.slug}/${portion.startChapter}/`;
  }

  // =========================================================================
  // Calculs Globaux (Streak, Progrès, Totaux)
  // =========================================================================
  function calculateStreak() {
    const dates = Object.values(savedProgress)
      .filter(val => typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val))
      .sort();

    if (dates.length === 0) return 0;

    const uniqueDates = [...new Set(dates)];
    const today = getTodayString();
    const yesterdayDate = new Date(Date.now() - 86400000);
    const yYear = yesterdayDate.getFullYear();
    const yMonth = String(yesterdayDate.getMonth() + 1).padStart(2, '0');
    const yDay = String(yesterdayDate.getDate()).padStart(2, '0');
    const yesterday = `${yYear}-${yMonth}-${yDay}`;

    const lastDate = uniqueDates[uniqueDates.length - 1];
    if (lastDate !== today && lastDate !== yesterday) {
      return 0;
    }

    let streak = 1;
    let curr = new Date(lastDate);

    for (let i = uniqueDates.length - 2; i >= 0; i--) {
      const prev = new Date(uniqueDates[i]);
      const diffTime = Math.abs(curr - prev);
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        streak++;
        curr = prev;
      } else {
        break;
      }
    }
    return streak;
  }

  function getGlobalStats() {
    let totalPortions = 0;
    let totalCompleted = 0;
    let otTotal = 0;
    let otCompleted = 0;
    let ntTotal = 0;
    let ntCompleted = 0;
    let completedBooksCount = 0;

    bibleData.forEach((book, index) => {
      const portions = getBookPortions(book);
      const isOt = index < 39;
      let bookDone = 0;

      portions.forEach((_, pIdx) => {
        totalPortions++;
        if (isOt) otTotal++; else ntTotal++;

        const id = `${book.slug}-${pIdx}`;
        if (savedProgress[id]) {
          totalCompleted++;
          bookDone++;
          if (isOt) otCompleted++; else ntCompleted++;
        }
      });

      if (bookDone === portions.length && portions.length > 0) {
        completedBooksCount++;
      }
    });

    const streak = calculateStreak();
    const percentage = totalPortions === 0 ? 0 : Math.round((totalCompleted / totalPortions) * 100);

    return {
      totalPortions,
      totalCompleted,
      otTotal,
      otCompleted,
      ntTotal,
      ntCompleted,
      completedBooksCount,
      streak,
      percentage
    };
  }

  // =========================================================================
  // Recherche de la prochaine portion à lire (Hero Card)
  // =========================================================================
  function findNextPortionToRead() {
    // 1. Chercher en priorité dans le dernier livre consulté / lu
    if (lastReadBookSlug) {
      const lastBook = bibleData.find(b => b.slug === lastReadBookSlug);
      if (lastBook) {
        const portions = getBookPortions(lastBook);
        for (let i = 0; i < portions.length; i++) {
          const id = `${lastBook.slug}-${i}`;
          if (!savedProgress[id]) {
            return { book: lastBook, portion: portions[i], index: i, portionId: id };
          }
        }
      }
    }

    // 2. Parcourir séquentiellement depuis le début de la Bible
    for (const book of bibleData) {
      const portions = getBookPortions(book);
      for (let i = 0; i < portions.length; i++) {
        const id = `${book.slug}-${i}`;
        if (!savedProgress[id]) {
          return { book, portion: portions[i], index: i, portionId: id };
        }
      }
    }

    // Si tout est lu : renvoyer la dernière portion
    const lastBook = bibleData[bibleData.length - 1];
    const portions = getBookPortions(lastBook);
    const lastIdx = portions.length - 1;
    return {
      book: lastBook,
      portion: portions[lastIdx],
      index: lastIdx,
      portionId: `${lastBook.slug}-${lastIdx}`,
      allCompleted: true
    };
  }

  // =========================================================================
  // Rendu de la Hero Card (Accueil)
  // =========================================================================
  function renderHeroCard() {
    const nextItem = findNextPortionToRead();
    const heroTitle = document.getElementById('hero-portion-title');
    const heroContext = document.getElementById('hero-portion-context');
    const heroReadBtn = document.getElementById('hero-read-btn');
    const heroMarkBtn = document.getElementById('hero-mark-btn');
    const heroMarkText = document.getElementById('hero-mark-text');
    const heroProgressFill = document.getElementById('hero-progress-fill');
    const heroProgressLabel = document.getElementById('hero-progress-label');
    const heroOpenBookBtn = document.getElementById('hero-open-book-btn');

    if (!nextItem || !heroTitle) return;

    const t = i18n[currentLang];
    const bookName = currentLang === 'en' ? nextItem.book.nameEn : nextItem.book.name;
    const label = getPortionLabel(nextItem.portion, nextItem.book);

    heroTitle.textContent = `${bookName} ${label}`;

    // Section canonique
    const group = bibleSections.find(s => s.books.includes(nextItem.book.slug));
    const groupName = group ? (currentLang === 'en' ? group.nameEn : group.nameFr) : '';
    heroContext.textContent = `${groupName} • Portion ${nextItem.index + 1}`;

    // Liens & Boutons
    heroReadBtn.href = getPortionJwUrl(nextItem.book, nextItem.portion);

    const isAlreadyRead = !!savedProgress[nextItem.portionId];
    if (isAlreadyRead) {
      heroMarkText.textContent = t.heroMarked;
      heroMarkBtn.classList.add('btn-primary');
      heroMarkBtn.classList.remove('btn-outline');
    } else {
      heroMarkText.textContent = t.heroMarkRead;
      heroMarkBtn.classList.remove('btn-primary');
      heroMarkBtn.classList.add('btn-outline');
    }

    heroMarkBtn.onclick = () => {
      const today = getTodayString();
      if (savedProgress[nextItem.portionId]) {
        delete savedProgress[nextItem.portionId];
      } else {
        savedProgress[nextItem.portionId] = today;
        lastReadBookSlug = nextItem.book.slug;
      }
      persistProgress();
      refreshAllViews();
    };

    heroOpenBookBtn.onclick = () => {
      openBookDetail(nextItem.book);
    };

    const stats = getGlobalStats();
    heroProgressFill.style.width = `${stats.percentage}%`;
    heroProgressLabel.textContent = `${stats.percentage}% ${t.heroOfBible}`;
  }

  // =========================================================================
  // Rendu du Ruban des Statistiques (Dashboard)
  // =========================================================================
  function renderStatsRibbon() {
    const stats = getGlobalStats();
    const t = i18n[currentLang];

    // Progression
    const portionsVal = document.getElementById('stat-portions-val');
    const portionsRem = document.getElementById('stat-portions-remaining');
    if (portionsVal) {
      portionsVal.innerHTML = `${stats.totalCompleted} <span class="stat-sub">/ ${stats.totalPortions}</span>`;
    }
    if (portionsRem) {
      const rem = stats.totalPortions - stats.totalCompleted;
      portionsRem.textContent = `${rem} ${t.portionsRemaining}`;
    }

    // Streak
    const streakVal = document.getElementById('stat-streak-val');
    const streakStatus = document.getElementById('stat-streak-status');
    const headerStreakCount = document.getElementById('header-streak-count');

    if (streakVal) {
      streakVal.innerHTML = `${stats.streak} <span class="stat-sub">${stats.streak > 1 ? t.daysStreak : t.dayStreak}</span>`;
    }
    if (headerStreakCount) {
      headerStreakCount.textContent = stats.streak;
    }

    const today = getTodayString();
    const hasReadToday = Object.values(savedProgress).includes(today);
    if (streakStatus) {
      streakStatus.textContent = hasReadToday ? t.streakDoneToday : t.streakPending;
      streakStatus.style.color = hasReadToday ? 'var(--success)' : 'var(--text-dim)';
    }

    // Ce mois-ci
    const now = new Date();
    const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const thisMonthCompleted = Object.values(savedProgress).filter(
      d => typeof d === 'string' && d.startsWith(currentMonthPrefix)
    ).length;

    const daysSoFar = now.getDate();
    const avgPerDay = daysSoFar > 0 ? (thisMonthCompleted / daysSoFar).toFixed(1) : '0.0';

    const monthVal = document.getElementById('stat-month-val');
    const monthSpeed = document.getElementById('stat-month-speed');
    if (monthVal) {
      monthVal.innerHTML = `${thisMonthCompleted} <span class="stat-sub">portions</span>`;
    }
    if (monthSpeed) {
      monthSpeed.textContent = `${t.monthSpeed} ${avgPerDay} ${t.perDay}`;
    }

    // Projection & Sélecteur de Plan
    updatePlanEtaProjection(stats);
  }

  function updatePlanEtaProjection(stats) {
    const targetEtaEl = document.getElementById('stat-target-eta');
    const projMainText = document.getElementById('proj-main-text');
    const projSubText = document.getElementById('proj-sub-text');

    const portionsRemaining = stats.totalPortions - stats.totalCompleted;
    const planYears = parseInt(currentPlan, 10) || 3;
    const portionsPerDay = (stats.totalPortions / (planYears * 365.25));

    const daysNeeded = Math.ceil(portionsRemaining / portionsPerDay);
    const finishDate = new Date(Date.now() + daysNeeded * 86400000);

    const dateOptions = { year: 'numeric', month: 'long' };
    const dateFormatted = finishDate.toLocaleDateString(currentLang === 'fr' ? 'fr-FR' : 'en-US', dateOptions);

    if (targetEtaEl) {
      targetEtaEl.textContent = `Fin estimée : ${dateFormatted}`;
    }

    if (projMainText && projSubText) {
      projMainText.textContent = `Achèvement estimé : ${dateFormatted}`;
      projSubText.textContent = `Basé sur votre plan de ${planYears} an(s) (${portionsPerDay.toFixed(1)} portion/j). ${portionsRemaining} portions restantes.`;
    }
  }

  // =========================================================================
  // Rendu de la Heatmap Annuelle (365 jours)
  // =========================================================================
  function renderHeatmap() {
    const grid = document.getElementById('heatmap-grid');
    const tooltip = document.getElementById('heatmap-tooltip');
    if (!grid) return;

    grid.innerHTML = '';

    // Décompte des lectures par jour
    const countByDate = {};
    Object.values(savedProgress).forEach(val => {
      if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
        countByDate[val] = (countByDate[val] || 0) + 1;
      }
    });

    // Générer les 365 derniers jours jusqu'à aujourd'hui
    const today = new Date();
    const days = [];
    for (let i = 364; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      days.push(`${y}-${m}-${day}`);
    }

    days.forEach(dateStr => {
      const count = countByDate[dateStr] || 0;
      const cell = document.createElement('div');
      cell.className = 'heatmap-cell';

      // Niveaux d'intensité
      if (count === 0) cell.classList.add('lvl-0');
      else if (count <= 1) cell.classList.add('lvl-1');
      else if (count <= 3) cell.classList.add('lvl-2');
      else cell.classList.add('lvl-3');

      // Tooltip interactif
      cell.addEventListener('mouseenter', (e) => {
        if (!tooltip) return;
        const rect = cell.getBoundingClientRect();
        tooltip.textContent = `${dateStr} : ${count} portion(s)`;
        tooltip.style.left = `${rect.left + window.scrollX - 20}px`;
        tooltip.style.top = `${rect.top + window.scrollY - 32}px`;
        tooltip.style.opacity = '1';
      });

      cell.addEventListener('mouseleave', () => {
        if (tooltip) tooltip.style.opacity = '0';
      });

      grid.appendChild(cell);
    });
  }

  // =========================================================================
  // Répartition par Ensembles Bibliques (Loi, Histoire, etc.)
  // =========================================================================
  function renderSectionsOverview() {
    const container = document.getElementById('sections-overview-grid');
    if (!container) return;

    container.innerHTML = '';

    bibleSections.forEach(section => {
      let sectionPortions = 0;
      let sectionCompleted = 0;

      section.books.forEach(slug => {
        const book = bibleData.find(b => b.slug === slug);
        if (book) {
          const portions = getBookPortions(book);
          portions.forEach((_, idx) => {
            sectionPortions++;
            if (savedProgress[`${book.slug}-${idx}`]) {
              sectionCompleted++;
            }
          });
        }
      });

      const pct = sectionPortions === 0 ? 0 : Math.round((sectionCompleted / sectionPortions) * 100);
      const name = currentLang === 'en' ? section.nameEn : section.nameFr;

      const card = document.createElement('div');
      card.className = 'section-group-card';
      card.innerHTML = `
        <div class="section-group-top">
          <span class="section-group-icon">${section.icon}</span>
          <span class="section-group-name">${name}</span>
          <span class="section-group-badge">${pct}%</span>
        </div>
        <div class="section-group-track">
          <div class="section-group-bar" style="width: ${pct}%; background: ${section.color};"></div>
        </div>
      `;

      card.addEventListener('click', () => {
        // Basculer vers l'onglet Bibliothèque avec filtre
        switchTab('library');
        const firstBookSlug = section.books[0];
        const targetCard = document.getElementById(`book-card-${firstBookSlug}`);
        if (targetCard) {
          targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });

      container.appendChild(card);
    });
  }

  // =========================================================================
  // Bibliothèque Complète & Recherche Instantanée
  // =========================================================================
  let activeLibraryFilter = 'all';
  let librarySearchQuery = '';

  function renderLibrary() {
    const container = document.getElementById('library-groups-container');
    if (!container) return;

    container.innerHTML = '';

    const query = librarySearchQuery.trim().toLowerCase();

    bibleSections.forEach(section => {
      // Filtrer les livres du groupe
      const groupBooks = section.books
        .map(slug => bibleData.find(b => b.slug === slug))
        .filter(Boolean);

      const matchingBooks = groupBooks.filter(book => {
        const bookName = (currentLang === 'en' ? book.nameEn : book.name).toLowerCase();
        const matchesQuery = query === '' || bookName.includes(query) || book.slug.includes(query);

        if (!matchesQuery) return false;

        // Filtres par statut ou testament
        if (activeLibraryFilter === 'hebrew' && section.test !== 'hebrew') return false;
        if (activeLibraryFilter === 'greek' && section.test !== 'greek') return false;

        const portions = getBookPortions(book);
        let completed = 0;
        portions.forEach((_, idx) => {
          if (savedProgress[`${book.slug}-${idx}`]) completed++;
        });

        if (activeLibraryFilter === 'completed' && completed < portions.length) return false;
        if (activeLibraryFilter === 'in_progress' && (completed === 0 || completed === portions.length)) return false;
        if (activeLibraryFilter === 'not_started' && completed > 0) return false;

        return true;
      });

      if (matchingBooks.length === 0) return;

      const groupBlock = document.createElement('div');
      groupBlock.className = 'group-block';

      const groupTitle = currentLang === 'en' ? section.nameEn : section.nameFr;
      groupBlock.innerHTML = `
        <div class="group-block-header">
          <span style="font-size: 1.1rem;">${section.icon}</span>
          <h3 class="group-block-title">${groupTitle}</h3>
          <span class="group-block-count">(${matchingBooks.length})</span>
        </div>
        <div class="books-grid" id="grid-${section.id}"></div>
      `;

      const grid = groupBlock.querySelector(`#grid-${section.id}`);

      matchingBooks.forEach(book => {
        const portions = getBookPortions(book);
        let completed = 0;
        portions.forEach((_, idx) => {
          if (savedProgress[`${book.slug}-${idx}`]) completed++;
        });

        const isFullyRead = completed === portions.length && portions.length > 0;
        const isLastRead = lastReadBookSlug === book.slug;
        const bookName = currentLang === 'en' ? book.nameEn : book.name;
        const pct = portions.length === 0 ? 0 : Math.round((completed / portions.length) * 100);

        const card = document.createElement('div');
        card.className = `book-card ${isFullyRead ? 'is-completed' : ''} ${isLastRead ? 'is-last-read' : ''}`;
        card.id = `book-card-${book.slug}`;

        card.innerHTML = `
          <div>
            <div class="book-card-name">${bookName}</div>
            <div class="book-card-progress-text">${completed}/${portions.length} (${pct}%)</div>
          </div>
          <div class="book-card-track">
            <div class="book-card-bar" style="width: ${pct}%;"></div>
          </div>
          ${isFullyRead ? '<span class="book-card-completed-badge">✓</span>' : ''}
        `;

        card.addEventListener('click', () => {
          openBookDetail(book);
        });

        grid.appendChild(card);
      });

      container.appendChild(groupBlock);
    });
  }

  // =========================================================================
  // Vue Détail d'un Livre
  // =========================================================================
  function openBookDetail(book) {
    currentDetailBook = book;
    lastReadBookSlug = book.slug;
    persistProgress();

    // Masquer les onglets et afficher la vue détaillée
    document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('active'));
    const detailView = document.getElementById('book-detail-view');
    detailView.style.display = 'block';

    const group = bibleSections.find(s => s.books.includes(book.slug));
    const groupName = group ? (currentLang === 'en' ? group.nameEn : group.nameFr) : '';
    const bookName = currentLang === 'en' ? book.nameEn : book.name;

    const groupTag = document.getElementById('detail-group-tag');
    const bookTitle = document.getElementById('detail-book-title');
    const bookMeta = document.getElementById('detail-book-meta');
    const prevBtn = document.getElementById('detail-prev-book-btn');
    const nextBtn = document.getElementById('detail-next-book-btn');

    if (groupTag) groupTag.textContent = groupName;
    if (bookTitle) bookTitle.textContent = bookName;

    const portions = getBookPortions(book);
    const totalVerses = book.chapters.reduce((a, b) => a + b, 0);

    if (bookMeta) {
      bookMeta.textContent = `${book.chapters.length} chapitres • ${totalVerses} versets • ${portions.length} portions`;
    }

    // Gestion boutons précédent / suivant
    const bookIndex = bibleData.findIndex(b => b.slug === book.slug);
    prevBtn.disabled = bookIndex <= 0;
    nextBtn.disabled = bookIndex >= bibleData.length - 1;

    prevBtn.onclick = () => {
      if (bookIndex > 0) openBookDetail(bibleData[bookIndex - 1]);
    };
    nextBtn.onclick = () => {
      if (bookIndex < bibleData.length - 1) openBookDetail(bibleData[bookIndex + 1]);
    };

    renderPortionsGrid(book);
    updateDetailProgress(book);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderPortionsGrid(book) {
    const grid = document.getElementById('book-portions-grid');
    if (!grid) return;

    grid.innerHTML = '';
    const portions = getBookPortions(book);
    const t = i18n[currentLang];

    portions.forEach((portion, idx) => {
      const portionId = `${book.slug}-${idx}`;
      const isChecked = !!savedProgress[portionId];
      const completedDate = typeof savedProgress[portionId] === 'string' ? savedProgress[portionId] : '';
      const hasNote = !!savedNotes[portionId];
      const isFav = hasNote && savedNotes[portionId].isFav;

      const label = getPortionLabel(portion, book);
      const url = getPortionJwUrl(book, portion);

      const card = document.createElement('div');
      card.className = `portion-card ${isChecked ? 'is-read' : ''}`;
      card.id = `portion-card-${portionId}`;

      card.innerHTML = `
        <div class="portion-card-header">
          <input type="checkbox" class="custom-checkbox" id="chk-${portionId}" ${isChecked ? 'checked' : ''}>
          <div class="portion-title-wrap">
            <div class="portion-range-label ${isChecked ? 'completed' : ''}">${label}</div>
            <div class="portion-read-date">${completedDate ? `Lu le ${completedDate}` : ''}</div>
          </div>
        </div>
        <div class="portion-actions-row">
          <a href="${url}" target="_blank" rel="noopener noreferrer" class="btn-read-jw">
            <span>${t.readOnJw}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          </a>
          <button class="btn-portion-note ${hasNote ? 'has-note' : ''}" id="btn-note-${portionId}" title="Notes & favoris">
            ${isFav ? '⭐' : (hasNote ? '📝' : '✏️')}
          </button>
        </div>
      `;

      // Checkbox event
      const chk = card.querySelector(`#chk-${portionId}`);
      chk.addEventListener('change', (e) => {
        const today = getTodayString();
        if (e.target.checked) {
          savedProgress[portionId] = today;
          card.classList.add('is-read');
          card.querySelector('.portion-range-label').classList.add('completed');
          card.querySelector('.portion-read-date').textContent = `Lu le ${today}`;
        } else {
          delete savedProgress[portionId];
          card.classList.remove('is-read');
          card.querySelector('.portion-range-label').classList.remove('completed');
          card.querySelector('.portion-read-date').textContent = '';
        }
        persistProgress();
        updateDetailProgress(book);
        renderHeroCard();
        renderStatsRibbon();
        renderHeatmap();
      });

      // Bouton Note
      const noteBtn = card.querySelector(`#btn-note-${portionId}`);
      noteBtn.addEventListener('click', () => {
        openNoteModal(portionId, `${book.name} ${label}`);
      });

      grid.appendChild(card);
    });

    // Tout cocher / décocher
    const markAllBtn = document.getElementById('btn-mark-all-book');
    if (markAllBtn) {
      const allRead = portions.every((_, idx) => savedProgress[`${book.slug}-${idx}`]);
      markAllBtn.textContent = allRead ? t.btnUnmarkAll : t.btnMarkAll;
      markAllBtn.onclick = () => {
        const today = getTodayString();
        portions.forEach((_, idx) => {
          const pid = `${book.slug}-${idx}`;
          if (allRead) {
            delete savedProgress[pid];
          } else {
            savedProgress[pid] = today;
          }
        });
        persistProgress();
        renderPortionsGrid(book);
        updateDetailProgress(book);
        renderHeroCard();
        renderStatsRibbon();
        renderHeatmap();
      };
    }
  }

  function updateDetailProgress(book) {
    const portions = getBookPortions(book);
    let completed = 0;
    portions.forEach((_, idx) => {
      if (savedProgress[`${book.slug}-${idx}`]) completed++;
    });

    const pct = portions.length === 0 ? 0 : Math.round((completed / portions.length) * 100);
    const bar = document.getElementById('detail-progress-bar');
    const label = document.getElementById('detail-progress-text');

    if (bar) bar.style.width = `${pct}%`;
    if (label) label.textContent = `${completed} / ${portions.length} portions (${pct}%)`;
  }

  // =========================================================================
  // Modal Notes & Favoris
  // =========================================================================
  function openNoteModal(portionId, portionTitle) {
    editingPortionId = portionId;
    const modal = document.getElementById('note-modal');
    const titleEl = document.getElementById('modal-portion-title');
    const textarea = document.getElementById('modal-note-text');
    const favChk = document.getElementById('modal-note-favorite-checkbox');
    const deleteBtn = document.getElementById('modal-delete-note-btn');

    if (!modal) return;

    titleEl.textContent = `${i18n[currentLang].modalNoteTitle} ${portionTitle}`;

    const existing = savedNotes[portionId];
    if (existing) {
      textarea.value = existing.text || '';
      favChk.checked = !!existing.isFav;
      deleteBtn.style.display = 'block';
    } else {
      textarea.value = '';
      favChk.checked = false;
      deleteBtn.style.display = 'none';
    }

    modal.style.display = 'flex';
    textarea.focus();
  }

  function closeNoteModal() {
    const modal = document.getElementById('note-modal');
    if (modal) modal.style.display = 'none';
    editingPortionId = null;
  }

  function saveCurrentNote() {
    if (!editingPortionId) return;

    const textarea = document.getElementById('modal-note-text');
    const favChk = document.getElementById('modal-note-favorite-checkbox');
    const text = textarea.value.trim();
    const isFav = favChk.checked;

    if (text === '' && !isFav) {
      delete savedNotes[editingPortionId];
    } else {
      savedNotes[editingPortionId] = {
        text,
        isFav,
        date: getTodayString()
      };
    }

    persistNotes();
    closeNoteModal();

    if (currentDetailBook) {
      renderPortionsGrid(currentDetailBook);
    }
    renderNotesTab();
  }

  function deleteCurrentNote() {
    if (!editingPortionId) return;
    delete savedNotes[editingPortionId];
    persistNotes();
    closeNoteModal();

    if (currentDetailBook) {
      renderPortionsGrid(currentDetailBook);
    }
    renderNotesTab();
  }

  // =========================================================================
  // Onglet "Mes Notes"
  // =========================================================================
  function renderNotesTab() {
    const container = document.getElementById('notes-list-container');
    const searchInput = document.getElementById('notes-search-input');
    if (!container) return;

    container.innerHTML = '';
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';

    const noteKeys = Object.keys(savedNotes).filter(key => {
      const item = savedNotes[key];
      if (query === '') return true;
      return (item.text && item.text.toLowerCase().includes(query)) || key.toLowerCase().includes(query);
    });

    if (noteKeys.length === 0) {
      container.innerHTML = `
        <div class="notes-empty-state">
          <div class="empty-state-icon">📝</div>
          <p>${i18n[currentLang].notesEmpty}</p>
        </div>
      `;
      return;
    }

    noteKeys.sort((a, b) => (savedNotes[b].date || '').localeCompare(savedNotes[a].date || ''));

    noteKeys.forEach(portionId => {
      const note = savedNotes[portionId];
      const [bookSlug, pIdxStr] = portionId.split('-');
      const pIdx = parseInt(pIdxStr, 10);
      const book = bibleData.find(b => b.slug === bookSlug);

      if (!book) return;

      const portions = getBookPortions(book);
      const portion = portions[pIdx];
      const label = portion ? getPortionLabel(portion, book) : '';
      const bookName = currentLang === 'en' ? book.nameEn : book.name;

      const card = document.createElement('div');
      card.className = 'note-item-card';

      card.innerHTML = `
        <div class="note-item-header">
          <span class="note-item-portion">${note.isFav ? '⭐ ' : ''}${bookName} ${label}</span>
          <span class="note-item-date">${note.date || ''}</span>
        </div>
        <div class="note-item-text">${note.text || '<em>(Portion marquée en favori)</em>'}</div>
        <div class="note-item-actions">
          <button class="btn-ghost-sm" id="edit-note-${portionId}">Modifier</button>
        </div>
      `;

      card.querySelector(`#edit-note-${portionId}`).onclick = () => {
        openNoteModal(portionId, `${bookName} ${label}`);
      };

      container.appendChild(card);
    });
  }

  function updateNotesBadge() {
    const badge = document.getElementById('notes-badge');
    if (!badge) return;
    const count = Object.keys(savedNotes).length;
    if (count > 0) {
      badge.textContent = count;
      badge.style.display = 'inline-block';
    } else {
      badge.style.display = 'none';
    }
  }

  // =========================================================================
  // Onglet Statistiques & Badges
  // =========================================================================
  function renderStatsTab() {
    const stats = getGlobalStats();

    const totalPct = document.getElementById('stats-total-pct');
    const otPct = document.getElementById('stats-ot-pct');
    const ntPct = document.getElementById('stats-nt-pct');
    const booksDone = document.getElementById('stats-books-done');

    const otPercentage = stats.otTotal === 0 ? 0 : Math.round((stats.otCompleted / stats.otTotal) * 100);
    const ntPercentage = stats.ntTotal === 0 ? 0 : Math.round((stats.ntCompleted / stats.ntTotal) * 100);

    if (totalPct) totalPct.textContent = `${stats.percentage}%`;
    if (otPct) otPct.textContent = `${otPercentage}%`;
    if (ntPct) ntPct.textContent = `${ntPercentage}%`;
    if (booksDone) booksDone.textContent = `${stats.completedBooksCount} / 66`;

    renderBadges(stats);
  }

  function renderBadges(stats) {
    const grid = document.getElementById('badges-grid');
    const countPill = document.getElementById('unlocked-badges-count');
    if (!grid) return;

    grid.innerHTML = '';

    const context = {
      ...stats,
      isGroupDone: (groupId) => {
        const group = bibleSections.find(s => s.id === groupId);
        if (!group) return false;
        return group.books.every(slug => {
          const book = bibleData.find(b => b.slug === slug);
          if (!book) return false;
          const portions = getBookPortions(book);
          return portions.every((_, idx) => savedProgress[`${book.slug}-${idx}`]);
        });
      }
    };

    let unlockedCount = 0;

    BADGES.forEach(badge => {
      const isUnlocked = badge.check(context);
      if (isUnlocked) unlockedCount++;

      const title = currentLang === 'en' ? badge.titleEn : badge.titleFr;
      const desc = currentLang === 'en' ? badge.descEn : badge.descFr;

      const card = document.createElement('div');
      card.className = `badge-card ${isUnlocked ? 'unlocked' : ''}`;
      card.innerHTML = `
        <span class="badge-icon">${badge.icon}</span>
        <div>
          <div class="badge-title">${title}</div>
          <div class="badge-desc">${desc}</div>
        </div>
      `;
      grid.appendChild(card);
    });

    if (countPill) {
      countPill.textContent = `${unlockedCount} / ${BADGES.length}`;
    }
  }

  // =========================================================================
  // Gestion de la Sauvegarde & Restauration (Drawer)
  // =========================================================================
  function exportDataAsJson() {
    const data = {
      app: "NWT-Bible-Tracker",
      version: 2,
      exportDate: new Date().toISOString(),
      lang: currentLang,
      plan: currentPlan,
      lastReadBook: lastReadBookSlug,
      progress: savedProgress,
      notes: savedNotes
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nwt-tracker-backup-${currentLang}-${getTodayString()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    showBackupNotification(i18n[currentLang].backupSuccess, 'success');
  }

  function importDataFromJson(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.progress) {
          savedProgress = data.progress;
          if (data.notes) savedNotes = data.notes;
          if (data.lastReadBook) lastReadBookSlug = data.lastReadBook;
          if (data.plan) currentPlan = data.plan;

          persistProgress();
          persistNotes();
          refreshAllViews();
          showBackupNotification(i18n[currentLang].importSuccess, 'success');
        } else {
          showBackupNotification(i18n[currentLang].importError, 'error');
        }
      } catch {
        showBackupNotification(i18n[currentLang].importError, 'error');
      }
    };
    reader.readAsText(file);
  }

  function showBackupNotification(msg, type) {
    const box = document.getElementById('backup-notification');
    if (!box) return;
    box.textContent = msg;
    box.style.display = 'block';
    box.style.borderColor = type === 'error' ? 'var(--danger)' : 'var(--success)';
    box.style.color = type === 'error' ? 'var(--danger)' : 'var(--success)';
    setTimeout(() => { box.style.display = 'none'; }, 4000);
  }

  // =========================================================================
  // Gestion des Onglets & Navigation
  // =========================================================================
  function switchTab(tabId) {
    // Masquer la vue de détail du livre si ouverte
    const detailView = document.getElementById('book-detail-view');
    if (detailView) detailView.style.display = 'none';

    // Onglets
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.classList.toggle('active', tab.getAttribute('data-tab') === tabId);
    });

    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.remove('active');
    });

    const activePane = document.getElementById(`tab-${tabId}-content`);
    if (activePane) activePane.classList.add('active');

    if (tabId === 'reading') {
      renderHeroCard();
      renderStatsRibbon();
      renderHeatmap();
      renderSectionsOverview();
    } else if (tabId === 'library') {
      renderLibrary();
    } else if (tabId === 'stats') {
      renderStatsTab();
    } else if (tabId === 'notes') {
      renderNotesTab();
    }
  }

  // =========================================================================
  // Rafraîchissement Global de l'Interface
  // =========================================================================
  function refreshAllViews() {
    renderHeroCard();
    renderStatsRibbon();
    renderHeatmap();
    renderSectionsOverview();
    renderLibrary();
    renderStatsTab();
    renderNotesTab();
    updateNotesBadge();
  }

  function updateLanguageTexts() {
    const t = i18n[currentLang];

    document.getElementById('brand-tagline').textContent = t.brandTagline;
    document.getElementById('tab-label-reading').textContent = t.tabReading;
    document.getElementById('tab-label-library').textContent = t.tabLibrary;
    document.getElementById('tab-label-stats').textContent = t.tabStats;
    document.getElementById('tab-label-notes').textContent = t.tabNotes;

    document.getElementById('btn-lang-fr').classList.toggle('active', currentLang === 'fr');
    document.getElementById('btn-lang-en').classList.toggle('active', currentLang === 'en');

    // Mettre à jour les labels des filtres
    const pills = document.querySelectorAll('.filter-pill');
    pills.forEach(pill => {
      const f = pill.getAttribute('data-filter');
      if (f === 'all') pill.textContent = t.filterAll;
      if (f === 'hebrew') pill.textContent = t.filterHebrew;
      if (f === 'greek') pill.textContent = t.filterGreek;
      if (f === 'completed') pill.textContent = t.filterCompleted;
      if (f === 'in_progress') pill.textContent = t.filterInProgress;
      if (f === 'not_started') pill.textContent = t.filterNotStarted;
    });

    const searchInput = document.getElementById('bible-search-input');
    if (searchInput) searchInput.placeholder = t.searchPlaceholder;

    loadLocalData();
    refreshAllViews();
  }

  // =========================================================================
  // Attachement des Événements DOM
  // =========================================================================
  function setupEventListeners() {
    // Onglets
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const tabId = tab.getAttribute('data-tab');
        switchTab(tabId);
      });
    });

    // Bouton retour dans la vue livre
    const backBtn = document.getElementById('book-detail-back-btn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        switchTab('library');
      });
    }

    // Bascule Langue
    document.getElementById('btn-lang-fr').addEventListener('click', () => {
      currentLang = 'fr';
      localStorage.setItem('bibleLang', 'fr');
      updateLanguageTexts();
    });

    document.getElementById('btn-lang-en').addEventListener('click', () => {
      currentLang = 'en';
      localStorage.setItem('bibleLang', 'en');
      updateLanguageTexts();
    });

    // Bascule Thème
    document.getElementById('theme-toggle-btn').addEventListener('click', toggleTheme);

    // Plan de lecture selector
    const planSelect = document.getElementById('reading-plan-select');
    if (planSelect) {
      planSelect.value = currentPlan;
      planSelect.addEventListener('change', (e) => {
        currentPlan = e.target.value;
        localStorage.setItem('biblePlanYears', currentPlan);
        const stats = getGlobalStats();
        updatePlanEtaProjection(stats);
      });
    }

    // Recherche Bibliothèque
    const searchInput = document.getElementById('bible-search-input');
    const searchClear = document.getElementById('search-clear-btn');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        librarySearchQuery = e.target.value;
        if (searchClear) searchClear.style.display = librarySearchQuery ? 'block' : 'none';
        renderLibrary();
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', () => {
        searchInput.value = '';
        librarySearchQuery = '';
        searchClear.style.display = 'none';
        renderLibrary();
        searchInput.focus();
      });
    }

    // Filtres Bibliothèque
    document.querySelectorAll('.filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeLibraryFilter = pill.getAttribute('data-filter');
        renderLibrary();
      });
    });

    // Recherche Notes
    const notesSearchInput = document.getElementById('notes-search-input');
    if (notesSearchInput) {
      notesSearchInput.addEventListener('input', () => {
        renderNotesTab();
      });
    }

    // Modal Note
    document.getElementById('modal-close-btn').onclick = closeNoteModal;
    document.getElementById('modal-cancel-btn').onclick = closeNoteModal;
    document.getElementById('modal-save-note-btn').onclick = saveCurrentNote;
    document.getElementById('modal-delete-note-btn').onclick = deleteCurrentNote;

    // Drawer Sauvegarde
    const drawer = document.getElementById('settings-drawer');
    document.getElementById('data-drawer-btn').onclick = () => {
      drawer.style.display = 'flex';
    };
    document.getElementById('drawer-close-btn').onclick = () => {
      drawer.style.display = 'none';
    };

    // Export / Import
    document.getElementById('btn-export-json').onclick = exportDataAsJson;
    const importInput = document.getElementById('import-json-file');
    document.getElementById('btn-import-json').onclick = () => importInput.click();
    importInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        importDataFromJson(e.target.files[0]);
      }
    });

    // Réinitialisation
    document.getElementById('btn-reset-data').onclick = () => {
      if (confirm(i18n[currentLang].resetConfirm)) {
        savedProgress = {};
        persistProgress();
        refreshAllViews();
        alert(i18n[currentLang].resetDone);
      }
    };
  }

  // =========================================================================
  // Lancement
  // =========================================================================
  initTheme();
  loadLocalData();
  setupEventListeners();
  setupSyncSystem();
  updateLanguageTexts();
  refreshAllViews();
});
