import { useState, useEffect } from "react";

const API_BASE = "/api/events";
const DURATION_OPTIONS = ["iki 1", "1-3", "3+"];
const ENVIRONMENT_OPTIONS = ["laukas", "vidus", "mišriai"];
const AGE_LIMIT_OPTIONS = ["vaikams", "paaugliams", "suaugusiems"];
const PEOPLE_COUNT_OPTIONS = ["vienas", "dviese", "3-5 žmonių", "5 ir daugiau žmonių"];
const PRICE_OPTIONS = [
  { label: "nemokama", value: "free" },
  { label: "mokama", value: "paid" }
];

const EMOTION_CATEGORIES = [
  {
    key: "ramybe-ir-poilsis",
    label: "Ramybė ir poilsis",
    emotions: ["Ramus", "Atsipalaidavęs", "Jaukumas", "Lėtumas", "Atsijungimas nuo rutinos"]
  },
  {
    key: "aktyvus-sportas",
    label: "Aktyvus sportas",
    emotions: ["Energija", "Adrenalinas", "Iššūkis", "Judėjimas", "Konkurencija"]
  },
  {
    key: "rysys-ir-artumas",
    label: "Ryšys ir artumas",
    emotions: ["Bendrystė", "Meilė", "Romantika", "Pažintys", "Šeimos laikas"]
  },
  {
    key: "kuryba-ir-ikvepimas",
    label: "Kūryba ir įkvėpimas",
    emotions: ["Įkvėpimas", "Kūrybiškumas", "Smalsumas", "Vaizduotė"]
  },
  {
    key: "prasiblaškymas-ir-dziaugsmas",
    label: "Prasiblaškymas ir džiaugsmas",
    emotions: ["Linksmybės", "Juokas", "Pramoga", "Laisvumas", "Geros emocijos", "Nuotykis"]
  }
];

const createEmptyFilters = () => ({
  emotionIds: [],
  districts: [],
  startFrom: "",
  duration: "",
  environment: "",
  peopleCount: "",
  ageLimits: [],
  price: ""
});

const cloneFilters = (filters) => ({
  ...filters,
  emotionIds: [...filters.emotionIds],
  districts: [...filters.districts],
  ageLimits: [...filters.ageLimits]
});

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [filterOptions, setFilterOptions] = useState({ emotions: [], districts: [] });
  const [pendingFilters, setPendingFilters] = useState(createEmptyFilters());
  const [appliedFilters, setAppliedFilters] = useState(createEmptyFilters());
  const [emotionInfo, setEmotionInfo] = useState("");
  const [hoveredEmotionCategory, setHoveredEmotionCategory] = useState(EMOTION_CATEGORIES[0].key);
  const [previewCount, setPreviewCount] = useState(0);
  const [previewCountLoading, setPreviewCountLoading] = useState(false);
  const [selectedEventDetails, setSelectedEventDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [ratingLoading, setRatingLoading] = useState(false);
  const [ratingFeedback, setRatingFeedback] = useState("");
  const [authPromptVisible, setAuthPromptVisible] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("authToken"));

  useEffect(() => {
    fetchFilterOptions();
  }, []);

  useEffect(() => {
    fetchEvents(currentPage);
  }, [currentPage, appliedFilters]);

  useEffect(() => {
    const handleAuthStateChange = () => {
      const hasToken = !!localStorage.getItem("authToken");
      setIsAuthenticated(hasToken);
      // Re-fetch events to refresh favorite states
      fetchEvents(1);
      setCurrentPage(1);
    };

    window.addEventListener("auth-state-changed", handleAuthStateChange);
    // Also listen for storage changes (for multi-tab scenarios)
    window.addEventListener("storage", handleAuthStateChange);
    return () => {
      window.removeEventListener("auth-state-changed", handleAuthStateChange);
      window.removeEventListener("storage", handleAuthStateChange);
    };
  }, []);

  useEffect(() => {
    if (!filterModalOpen) {
      return;
    }

    const timeoutId = setTimeout(() => {
      fetchPreviewCount(pendingFilters);
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [pendingFilters, filterModalOpen]);

  const fetchFilterOptions = async () => {
    try {
      const response = await fetch(`${API_BASE}/filter-options`);
      if (!response.ok) {
        throw new Error();
      }
      const data = await response.json();
      setFilterOptions({
        emotions: data.emotions || [],
        districts: data.districts || []
      });
    } catch {
      setFilterOptions({ emotions: [], districts: [] });
    }
  };

  const getAuthToken = () => localStorage.getItem("authToken") || "";

  const getAuthHeaders = () => {
    const token = getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const buildFilterPayload = (filters) => {
    const payload = {};

    if (filters.emotionIds.length > 0) {
      payload.emotionIds = filters.emotionIds;
    }
    if (filters.districts.length > 0) {
      payload.districts = filters.districts;
    }
    if (filters.startFrom) {
      payload.startFrom = `${filters.startFrom}:00`;
    }
    if (filters.duration) {
      payload.duration = filters.duration;
    }
    if (filters.environment) {
      payload.environment = filters.environment;
    }
    if (filters.peopleCount) {
      payload.peopleCount = filters.peopleCount;
    }
    if (filters.ageLimits.length > 0) {
      payload.ageLimits = filters.ageLimits;
    }
    if (filters.price) {
      payload.isPaid = filters.price === "paid";
    }

    return payload;
  };

  const buildSearchPayload = (filters, page) => ({
    ...buildFilterPayload(filters),
    page: page - 1,
    size: 9
  });

  const fetchPreviewCount = async (filters) => {
    setPreviewCountLoading(true);
    try {
      const response = await fetch(`${API_BASE}/count`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(buildFilterPayload(filters))
      });

      if (!response.ok) {
        throw new Error();
      }

      const data = await response.json();
      setPreviewCount(data.total ?? 0);
    } catch {
      setPreviewCount(0);
    } finally {
      setPreviewCountLoading(false);
    }
  };

  const fetchEvents = async (page) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(buildSearchPayload(appliedFilters, page)),
      });
      if (!response.ok) {
        throw new Error("Nepavyko gauti veiklų");
      }
      const data = await response.json();
      setEvents(data.content);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.message || "Klaida kraunant veiklas");
    } finally {
      setLoading(false);
    }
  };

  const openEventDetails = async (eventId) => {
    setDetailsLoading(true);
    setDetailsError("");
    setRatingFeedback("");
    const currentEvent = events.find((event) => event.id === eventId);
    setSelectedEventDetails(currentEvent ? { ...currentEvent } : null);

    try {
      const response = await fetch(`${API_BASE}/${eventId}`, {
        headers: { ...getAuthHeaders() }
      });
      if (!response.ok) {
        throw new Error("Nepavyko gauti veiklos detaliu");
      }
      const data = await response.json();
      setSelectedEventDetails((prev) => ({
        ...data,
        isFavorite: prev?.isFavorite ?? false
      }));
    } catch (err) {
      setDetailsError(err.message || "Ivyko klaida");
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeEventDetails = () => {
    setSelectedEventDetails(null);
    setDetailsError("");
    setRatingFeedback("");
    setRatingLoading(false);
  };

  const submitRating = async (isPositive) => {
    if (!selectedEventDetails) {
      return;
    }

    setRatingLoading(true);
    setRatingFeedback("");
    try {
      const response = await fetch(`${API_BASE}/${selectedEventDetails.id}/rating`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ isPositive })
      });

      if (!response.ok) {
        throw new Error("Nepavyko issaugoti ivertinimo");
      }

      const data = await response.json();
      setSelectedEventDetails((prev) => ({
        ...prev,
        userRating: data.isPositive
      }));
      setRatingFeedback(data.message || "Ačiū už įvertinimą");
    } catch (err) {
      setRatingFeedback(err.message || "Iškilo klaida vertinant");
    } finally {
      setRatingLoading(false);
    }
  };


  const handleEmotionToggle = (emotionId) => {
    setEmotionInfo("");
    setPendingFilters((prev) => {
      return {
        ...prev,
        emotionIds: getNextEmotionIds(prev.emotionIds, emotionId)
      };
    });
  };

  const openAuthPrompt = () => {
    setAuthPromptVisible(true);
  };

  const triggerAuthModal = (type) => {
    window.dispatchEvent(new CustomEvent("events-auth-action", { detail: type }));
    setAuthPromptVisible(false);
  };

  const toggleFavorite = async (eventId) => {
    const token = getAuthToken();
    if (!token) {
      openAuthPrompt();
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/${eventId}/favorite`, {
        method: "POST",
        headers: { ...getAuthHeaders() }
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          openAuthPrompt();
          return;
        }
        throw new Error();
      }

      const data = await response.json();
      setEvents((prev) => prev.map((event) =>
        event.id === eventId ? { ...event, isFavorite: data.isFavorite } : event
      ));

      if (selectedEventDetails?.id === eventId) {
        setSelectedEventDetails((prev) => prev ? { ...prev, isFavorite: data.isFavorite } : prev);
      }
    } catch {
      openAuthPrompt();
    }
  };

  const normalizeEmotionName = (name) =>
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "")
      .trim();

  const getCategoryEmotions = (categoryKey) => {
    const category = EMOTION_CATEGORIES.find((item) => item.key === categoryKey);
    if (!category) {
      return [];
    }

    const allowed = new Set(category.emotions.map(normalizeEmotionName));
    return filterOptions.emotions.filter((emotion) => allowed.has(normalizeEmotionName(emotion.name)));
  };

  const openFilters = () => {
    const nextFilters = cloneFilters(appliedFilters);
    setPendingFilters(nextFilters);
    setEmotionInfo("");
    setHoveredEmotionCategory(EMOTION_CATEGORIES[0].key);
    setFilterModalOpen(true);
    fetchPreviewCount(nextFilters);
  };

  const closeFilters = () => {
    setFilterModalOpen(false);
    setEmotionInfo("");
  };

  const syncFilters = (nextFilters) => {
    const normalizedFilters = cloneFilters(nextFilters);
    setPendingFilters(normalizedFilters);
    setAppliedFilters(cloneFilters(normalizedFilters));
    setEmotionInfo("");
    setCurrentPage(1);
  };

  const applyFilters = () => {
    syncFilters(pendingFilters);
    closeFilters();
  };

  const clearAllFilters = () => {
    const emptyFilters = createEmptyFilters();
    syncFilters(emptyFilters);
    fetchPreviewCount(emptyFilters);
  };

  const applyQuickFilterChanges = (changes) => {
    syncFilters({
      ...appliedFilters,
      emotionIds: [...appliedFilters.emotionIds],
      ...changes
    });
  };

  const getNextEmotionIds = (selectedEmotionIds, emotionId) => {
    const alreadySelected = selectedEmotionIds.includes(emotionId);
    if (alreadySelected) {
      return selectedEmotionIds.filter((id) => id !== emotionId);
    }

    if (selectedEmotionIds.length >= 3) {
      setEmotionInfo("Galima pasirinkti tik 3 emocijas");
      return selectedEmotionIds;
    }

    return [...selectedEmotionIds, emotionId];
  };

  const handleQuickEmotionToggle = (emotionId) => {
    setEmotionInfo("");
    applyQuickFilterChanges({
      emotionIds: getNextEmotionIds(appliedFilters.emotionIds, emotionId)
    });
  };

  const toggleFilterValue = (selectedValues, value) =>
    selectedValues.includes(value)
      ? selectedValues.filter((item) => item !== value)
      : [...selectedValues, value];

  const getMultiSelectLabel = (selectedValues, options, emptyLabel) => {
    if (selectedValues.length === 0) {
      return emptyLabel;
    }

    const labels = options
      .filter((option) => selectedValues.includes(option.value))
      .map((option) => option.label);

    if (labels.length <= 2) {
      return labels.join(", ");
    }

    return `${labels.slice(0, 2).join(", ")} +${labels.length - 2}`;
  };

  const removeAppliedFilter = (tag) => {
    setAppliedFilters((prev) => {
      const next = { ...prev, emotionIds: [...prev.emotionIds] };

      if (tag.type === "emotion") {
        next.emotionIds = next.emotionIds.filter((id) => id !== tag.value);
      }
      if (tag.type === "district") {
        next.districts = next.districts.filter((district) => district !== tag.value);
      }
      if (tag.type === "startFrom") {
        next.startFrom = "";
      }
      if (tag.type === "duration") {
        next.duration = "";
      }
      if (tag.type === "environment") {
        next.environment = "";
      }
      if (tag.type === "peopleCount") {
        next.peopleCount = "";
      }
      if (tag.type === "ageLimit") {
        next.ageLimits = next.ageLimits.filter((ageLimit) => ageLimit !== tag.value);
      }
      if (tag.type === "price") {
        next.price = "";
      }

      setPendingFilters({ ...next, emotionIds: [...next.emotionIds] });
      fetchPreviewCount(next);
      return next;
    });

    setCurrentPage(1);
  };

  const activeFilterCount = [
    appliedFilters.emotionIds.length > 0,
    appliedFilters.districts.length > 0,
    Boolean(appliedFilters.startFrom),
    Boolean(appliedFilters.duration),
    Boolean(appliedFilters.environment),
    Boolean(appliedFilters.peopleCount),
    appliedFilters.ageLimits.length > 0,
    Boolean(appliedFilters.price)
  ].filter(Boolean).length;
  const districtOptions = filterOptions.districts.map((district) => ({
    value: district,
    label: district
  }));
  const emotionFilterOptions = filterOptions.emotions.map((emotion) => ({
    value: emotion.id,
    label: `${emotion.name} ${emotion.emoji}`
  }));
  const ageLimitFilterOptions = AGE_LIMIT_OPTIONS.map((option) => ({
    value: option,
    label: option
  }));
  const quickEmotionLabel = getMultiSelectLabel(appliedFilters.emotionIds, emotionFilterOptions, "Visos emocijos");
  const quickDistrictLabel = getMultiSelectLabel(appliedFilters.districts, districtOptions, "Visi mikrorajonai");
  const pendingDistrictLabel = getMultiSelectLabel(pendingFilters.districts, districtOptions, "Pasirinkti");
  const pendingAgeLimitLabel = getMultiSelectLabel(pendingFilters.ageLimits, ageLimitFilterOptions, "Pasirinkti");

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("lt-LT", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatFilterDateTime = (dateTimeValue) => {
    if (!dateTimeValue) {
      return "";
    }
    return dateTimeValue.replace("T", " ");
  };

  const getPriceLabel = (isPaid) => {
    if (isPaid === true) {
      return "mokama";
    }
    if (isPaid === false) {
      return "nemokama";
    }
    return "Nenurodyta";
  };

  const getImageSrc = (imageUrl) => {
    if (!imageUrl) {
      return "";
    }
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
      return imageUrl;
    }
    return `${API_BASE}/image/${encodeURIComponent(imageUrl)}`;
  };

  const appliedFilterTags = (() => {
    const tags = [];

    if (appliedFilters.emotionIds.length > 0) {
      const selectedEmotions = filterOptions.emotions
        .filter((emotion) => appliedFilters.emotionIds.includes(emotion.id))
        .map((emotion) => ({
          key: `emotion-${emotion.id}`,
          label: `${emotion.name} ${emotion.emoji}`,
          type: "emotion",
          value: emotion.id
        }));

      if (selectedEmotions.length > 0) {
        tags.push(...selectedEmotions);
      }
    }

    appliedFilters.districts.forEach((district) => {
      tags.push({ key: `district-${district}`, label: district, type: "district", value: district });
    });
    if (appliedFilters.startFrom) {
      tags.push({ key: "startFrom", label: formatFilterDateTime(appliedFilters.startFrom), type: "startFrom", value: null });
    }
    if (appliedFilters.duration) {
      tags.push({ key: "duration", label: `${appliedFilters.duration} val`, type: "duration", value: null });
    }
    if (appliedFilters.environment) {
      tags.push({ key: "environment", label: appliedFilters.environment, type: "environment", value: null });
    }
    if (appliedFilters.peopleCount) {
      tags.push({ key: "peopleCount", label: appliedFilters.peopleCount, type: "peopleCount", value: null });
    }
    appliedFilters.ageLimits.forEach((ageLimit) => {
      tags.push({ key: `ageLimit-${ageLimit}`, label: ageLimit, type: "ageLimit", value: ageLimit });
    });
    if (appliedFilters.price) {
      tags.push({ key: "price", label: appliedFilters.price === "free" ? "nemokama" : "mokama", type: "price", value: null });
    }

    return tags;
  })();

  return (
    <div className="events-page">
      <div className="events-header">
        <h1>Veiklos Vilniuje</h1>
      </div>

      <div className="quick-filters-bar">
        <div className="quick-filter-group">
          <span>Emocija</span>
          <details className="multi-select-dropdown quick-emotion-dropdown">
            <summary>{quickEmotionLabel}</summary>
            <div className="checkbox-dropdown multi-select-panel">
              <div className="emotion-categories-layout">
                <div className="emotion-categories-list">
                  {EMOTION_CATEGORIES.map((category) => (
                    <button
                      key={category.key}
                      type="button"
                      className={`emotion-category-btn ${hoveredEmotionCategory === category.key ? "active" : ""}`}
                      onMouseEnter={() => setHoveredEmotionCategory(category.key)}
                      onFocus={() => setHoveredEmotionCategory(category.key)}
                    >
                      <span>{category.label}</span>
                      <span>&gt;</span>
                    </button>
                  ))}
                </div>
                <div className="checkbox-dropdown emotion-options-panel quick-emotion-options-panel">
                  {getCategoryEmotions(hoveredEmotionCategory).map((emotion) => (
                    <label key={emotion.id} className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={appliedFilters.emotionIds.includes(emotion.id)}
                        onChange={() => handleQuickEmotionToggle(emotion.id)}
                      />
                      <span>{emotion.name} {emotion.emoji}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </details>
          {emotionInfo && <p className="filter-info">{emotionInfo}</p>}
        </div>

        <div className="quick-filter-group">
          <span>Mikrorajonas</span>
          <details className="multi-select-dropdown quick-district-dropdown">
            <summary>{quickDistrictLabel}</summary>
            <div className="checkbox-dropdown multi-select-panel">
              {districtOptions.map((district) => (
                <label key={district.value} className="checkbox-option">
                  <input
                    type="checkbox"
                    checked={appliedFilters.districts.includes(district.value)}
                    onChange={() =>
                      applyQuickFilterChanges({
                        districts: toggleFilterValue(appliedFilters.districts, district.value)
                      })
                    }
                  />
                  <span>{district.label}</span>
                </label>
              ))}
            </div>
          </details>
        </div>

        <label className="quick-filter-group">
          <span>Data ir laikas</span>
          <input
            type="datetime-local"
            value={appliedFilters.startFrom}
            onChange={(e) => applyQuickFilterChanges({ startFrom: e.target.value })}
          />
        </label>

        <div className="quick-filter-actions">
          <span>Visi filtrai</span>
          <button className="filters-btn quick-filters-open-btn" type="button" onClick={openFilters}>
            Filtrai {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
          </button>
        </div>
      </div>

      {activeFilterCount > 0 && (
        <div className="applied-filters-bar">
          <div className="applied-filters-head">
            <p className="applied-filters-title">Pasirinkti filtrai:</p>
            <button type="button" className="applied-filters-clear" onClick={clearAllFilters}>
              Išvalyti filtrus
            </button>
          </div>
          <div className="applied-filters-tags">
            {appliedFilterTags.map((tag) => (
              <span key={tag.key} className="applied-filter-tag">
                <span>{tag.label}</span>
                <button
                  type="button"
                  className="applied-filter-remove"
                  onClick={() => removeAppliedFilter(tag)}
                  aria-label={`Pašalinti filtrą ${tag.label}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {authPromptVisible && (
        <div className="auth-like-prompt">
          <button
            type="button"
            className="auth-like-close"
            onClick={() => setAuthPromptVisible(false)}
            aria-label="Uždaryti pranešimą"
          >
            ×
          </button>
          <span>Norėdami pažymėti „patinka“, prisijunkite arba užsiregistruokite.</span>
          <div className="auth-like-actions">
            <button type="button" className="btn-secondary" onClick={() => triggerAuthModal("login")}>Prisijungti</button>
            <button type="button" className="btn-primary" onClick={() => triggerAuthModal("register")}>Registruotis</button>
          </div>
        </div>
      )}

      {error && <p className="events-error">{error}</p>}

      {loading ? (
        <p className="events-loading">Kraunamos veiklos...</p>
      ) : events.length === 0 ? (
        <p className="events-empty">Veiklų nerasta</p>
      ) : (
        <>
          <div className="events-grid">
            {events.map((event) => (
              <div
                key={event.id}
                className="event-card"
                onClick={() => openEventDetails(event.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openEventDetails(event.id);
                  }
                }}
                role="button"
                tabIndex={0}
              >
                <div className="event-card-header">
                  <button
                    type="button"
                    className={`favorite-heart ${event.isFavorite ? "active" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(event.id);
                    }}
                    aria-label={event.isFavorite ? "Pašalinti iš patikusių" : "Pažymėti kaip patikusią"}
                  >
                    {event.isFavorite ? "♥" : "♡"}
                  </button>
                  {event.imageUrl && (
                    <img
                      src={getImageSrc(event.imageUrl)}
                      alt={event.name}
                      className="event-image"
                    />
                  )}
                </div>

                <div className="event-card-body">
                  <h3 className="event-title">{event.name}</h3>
                  <span className="event-emotion">
                    {event.emotionEmoji} {event.emotionName}
                  </span>

                  <div className="event-info">
                    <span className="label">Laikas:</span>
                    <span className="value">{formatDateTime(event.startTime)}</span>
                  </div>

                  <div className="event-info">
                    <span className="label">Trukmė:</span>
                    <span className="value">{event.duration || "Nenurodyta"} val.</span>
                  </div>

                  <div className="event-info">
                    <span className="label">Vieta:</span>
                    <span className="value">{event.address || "Nenurodyta"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pagination">
            <button
              className="pagination-btn"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              ← Ankstesnis
            </button>

            <span className="pagination-info">
              {currentPage} iš {totalPages}
            </span>

            <button
              className="pagination-btn"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Kitas →
            </button>
          </div>
        </>
      )}

      {(selectedEventDetails || detailsLoading || detailsError) && <div className="overlay" onClick={closeEventDetails} />}
      {(selectedEventDetails || detailsLoading || detailsError) && (
        <div className="event-details-modal" role="dialog" aria-modal="true">
          <div className="event-details-head">
            <h2>{selectedEventDetails?.name || "Veiklos informacija"}</h2>
            <div className="event-details-head-actions">
              {selectedEventDetails && (
                <button
                  type="button"
                  className={`favorite-heart event-details-favorite ${selectedEventDetails.isFavorite ? "active" : ""}`}
                  onClick={() => toggleFavorite(selectedEventDetails.id)}
                  aria-label={selectedEventDetails.isFavorite ? "Pašalinti iš patikusių" : "Pažymėti kaip patikusią"}
                >
                  {selectedEventDetails.isFavorite ? "♥" : "♡"}
                </button>
              )}
              <button type="button" className="modal-close" onClick={closeEventDetails}>✕</button>
            </div>
          </div>

          {detailsLoading && <p className="events-loading">Kraunama detali informacija...</p>}
          {detailsError && <p className="events-error">{detailsError}</p>}

          {selectedEventDetails && (
            <>
              <div className="event-details-top">
                <div className="event-details-image-wrap">
                  {selectedEventDetails.imageUrl ? (
                    <img
                      className="event-details-image"
                      src={getImageSrc(selectedEventDetails.imageUrl)}
                      alt={selectedEventDetails.name}
                    />
                  ) : (
                    <div className="event-details-image-placeholder">Nuotraukos nera</div>
                  )}
                </div>

                <div className="event-details-grid">
                  <div><strong>Vieta:</strong> {selectedEventDetails.address || "Nenurodyta"}</div>
                  <div><strong>Rajonas:</strong> {selectedEventDetails.district || "Nenurodyta"}</div>
                  <div><strong>Laikas:</strong> {selectedEventDetails.startTime ? formatDateTime(selectedEventDetails.startTime) : "Nenurodyta"}</div>
                  <div><strong>Trukmė:</strong> {selectedEventDetails.duration || "Nenurodyta"}</div>
                  <div><strong>Kaina:</strong> {getPriceLabel(selectedEventDetails.isPaid)}</div>
                  <div><strong>Emocija:</strong> {selectedEventDetails.emotionName ? `${selectedEventDetails.emotionName} ${selectedEventDetails.emotionEmoji || ""}` : "Nenurodyta"}</div>
                  <div><strong>Žmonių kiekis:</strong> {selectedEventDetails.peopleCount || "Nenurodyta"}</div>
                  <div><strong>Amžiaus cenzas:</strong> {selectedEventDetails.ageLimit || "Nenurodyta"}</div>
                  <div><strong>Aplinka:</strong> {selectedEventDetails.environment || "Nenurodyta"}</div>
                </div>
              </div>

              <div className="event-details-description">
                <h3>Aprašymas</h3>
                <p>{selectedEventDetails.description || "Aprašymas nepateiktas."}</p>
              </div>

              <div className="event-rating-box">
                <h3>Įvertinimas</h3>
                <p>Ar ši veikla atitiko jūsų pasirinktas emocijas?</p>
                <div className="event-rating-actions">
                  <button
                    type="button"
                    className={`rating-btn ${selectedEventDetails.userRating === true ? "active" : ""}`}
                    disabled={ratingLoading}
                    onClick={() => submitRating(true)}
                  >
                    Taip 👍
                  </button>
                  <button
                    type="button"
                    className={`rating-btn ${selectedEventDetails.userRating === false ? "active" : ""}`}
                    disabled={ratingLoading}
                    onClick={() => submitRating(false)}
                  >
                    Ne 👎
                  </button>
                </div>
                {ratingFeedback && <p className="rating-feedback">{ratingFeedback}</p>}
              </div>
            </>
          )}
        </div>
      )}

      {filterModalOpen && <div className="overlay" onClick={closeFilters} />}
      {filterModalOpen && (
        <div className="filters-modal" role="dialog" aria-modal="true">
          <div className="filters-modal-header">
            <h2>Filtrai</h2>
            <button type="button" className="modal-close" onClick={closeFilters}>✕</button>
          </div>

          <div className="filters-body">
            <section className={`filter-group emotion-group ${pendingFilters.emotionIds.length > 0 ? 'active' : ''}`}>
              <label>Emocijos</label>
              <div className="emotion-categories-layout">
                <div className="emotion-categories-list">
                  {EMOTION_CATEGORIES.map((category) => (
                    <button
                      key={category.key}
                      type="button"
                      className={`emotion-category-btn ${hoveredEmotionCategory === category.key ? "active" : ""}`}
                      onMouseEnter={() => setHoveredEmotionCategory(category.key)}
                      onFocus={() => setHoveredEmotionCategory(category.key)}
                    >
                      <span>{category.label}</span>
                      <span>&gt;</span>
                    </button>
                  ))}
                </div>
                <div className="checkbox-dropdown emotion-options-panel">
                  {getCategoryEmotions(hoveredEmotionCategory).map((emotion) => (
                    <label key={emotion.id} className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={pendingFilters.emotionIds.includes(emotion.id)}
                        onChange={() => handleEmotionToggle(emotion.id)}
                      />
                      <span>{emotion.name} {emotion.emoji}</span>
                    </label>
                  ))}
                </div>
              </div>
              {emotionInfo && <p className="filter-info">{emotionInfo}</p>}
            </section>

            <section className={`filter-group ${pendingFilters.districts.length > 0 ? 'active' : ''}`}>
              <label>Mikrorajonas</label>
              <details className="multi-select-dropdown">
                <summary>{pendingDistrictLabel}</summary>
                <div className="checkbox-dropdown multi-select-panel">
                  {districtOptions.map((district) => (
                    <label key={district.value} className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={pendingFilters.districts.includes(district.value)}
                        onChange={() =>
                          setPendingFilters((prev) => ({
                            ...prev,
                            districts: toggleFilterValue(prev.districts, district.value)
                          }))
                        }
                      />
                      <span>{district.label}</span>
                    </label>
                  ))}
                </div>
              </details>
            </section>

            <section className={`filter-group ${pendingFilters.startFrom ? 'active' : ''}`}>
              <label>Data ir laikas</label>
              <input
                type="datetime-local"
                value={pendingFilters.startFrom}
                onChange={(e) => setPendingFilters((prev) => ({ ...prev, startFrom: e.target.value }))}
              />
            </section>

            <section className={`filter-group ${pendingFilters.duration ? 'active' : ''}`}>
              <label>Trukmė</label>
              <select
                value={pendingFilters.duration}
                onChange={(e) => setPendingFilters((prev) => ({ ...prev, duration: e.target.value }))}
              >
                <option value="">Pasirinkti</option>
                {DURATION_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option} val</option>
                ))}
              </select>
            </section>

            <section className={`filter-group ${pendingFilters.environment ? 'active' : ''}`}>
              <label>Aplinka</label>
              <select
                value={pendingFilters.environment}
                onChange={(e) => setPendingFilters((prev) => ({ ...prev, environment: e.target.value }))}
              >
                <option value="">Pasirinkti</option>
                {ENVIRONMENT_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </section>

            <section className={`filter-group ${pendingFilters.peopleCount ? 'active' : ''}`}>
              <label>Žmonių kiekis</label>
              <select
                value={pendingFilters.peopleCount}
                onChange={(e) => setPendingFilters((prev) => ({ ...prev, peopleCount: e.target.value }))}
              >
                <option value="">Pasirinkti</option>
                {PEOPLE_COUNT_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </section>

            <section className={`filter-group ${pendingFilters.ageLimits.length > 0 ? 'active' : ''}`}>
              <label>Amžiaus cenzas</label>
              <details className="multi-select-dropdown">
                <summary>{pendingAgeLimitLabel}</summary>
                <div className="checkbox-dropdown multi-select-panel">
                  {ageLimitFilterOptions.map((option) => (
                    <label key={option.value} className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={pendingFilters.ageLimits.includes(option.value)}
                        onChange={() =>
                          setPendingFilters((prev) => ({
                            ...prev,
                            ageLimits: toggleFilterValue(prev.ageLimits, option.value)
                          }))
                        }
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </details>
            </section>

            <section className={`filter-group ${pendingFilters.price ? 'active' : ''}`}>
              <label>Kaina</label>
              <select
                value={pendingFilters.price}
                onChange={(e) => setPendingFilters((prev) => ({ ...prev, price: e.target.value }))}
              >
                <option value="">Pasirinkti</option>
                {PRICE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </section>
          </div>

          <div className="filters-actions">
            <button type="button" className="btn-secondary" onClick={clearAllFilters}>
              Išvalyti visus filtrus
            </button>
            <button type="button" className="btn-primary" onClick={applyFilters}>
              Taikyti filtrus {previewCountLoading ? "(...)" : `(${previewCount})`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
