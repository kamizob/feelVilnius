import { useState, useEffect } from "react";

const API_BASE = "/api/events";
const DURATION_OPTIONS = ["iki 1", "1–3", "3+"];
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
  district: "",
  startFrom: "",
  duration: "",
  environment: "",
  peopleCount: "",
  ageLimit: "",
  price: ""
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

  useEffect(() => {
    fetchFilterOptions();
  }, []);

  useEffect(() => {
    fetchEvents(currentPage);
  }, [currentPage, appliedFilters]);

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

  const buildFilterPayload = (filters) => {
    const payload = {};

    if (filters.emotionIds.length > 0) {
      payload.emotionIds = filters.emotionIds;
    }
    if (filters.district) {
      payload.districts = [filters.district];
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
    if (filters.ageLimit) {
      payload.ageLimits = [filters.ageLimit];
    }
    if (filters.price) {
      payload.isPaid = filters.price === "paid";
    }

    return payload;
  };

  const buildSearchPayload = (filters, page) => ({
    ...buildFilterPayload(filters),
    page: page - 1,
    size: 10
  });

  const fetchPreviewCount = async (filters) => {
    setPreviewCountLoading(true);
    try {
      const response = await fetch(`${API_BASE}/count`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
        headers: { "Content-Type": "application/json" },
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


  const handleEmotionToggle = (emotionId) => {
    setEmotionInfo("");
    setPendingFilters((prev) => {
      const alreadySelected = prev.emotionIds.includes(emotionId);
      if (alreadySelected) {
        return {
          ...prev,
          emotionIds: prev.emotionIds.filter((id) => id !== emotionId)
        };
      }

      if (prev.emotionIds.length >= 3) {
        setEmotionInfo("Galima pasirinkti tik 3 emocijas");
        return prev;
      }

      return {
        ...prev,
        emotionIds: [...prev.emotionIds, emotionId]
      };
    });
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
    const nextFilters = {
      ...appliedFilters,
      emotionIds: [...appliedFilters.emotionIds]
    };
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

  const applyFilters = () => {
    setAppliedFilters(pendingFilters);
    setCurrentPage(1);
    closeFilters();
  };

  const clearAllFilters = () => {
    const emptyFilters = createEmptyFilters();
    setPendingFilters(emptyFilters);
    setAppliedFilters(createEmptyFilters());
    setEmotionInfo("");
    setCurrentPage(1);
    fetchPreviewCount(emptyFilters);
  };

  const activeFilterCount = [
    appliedFilters.emotionIds.length > 0,
    Boolean(appliedFilters.district),
    Boolean(appliedFilters.startFrom),
    Boolean(appliedFilters.duration),
    Boolean(appliedFilters.environment),
    Boolean(appliedFilters.peopleCount),
    Boolean(appliedFilters.ageLimit),
    Boolean(appliedFilters.price)
  ].filter(Boolean).length;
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

  const appliedFilterTags = (() => {
    const tags = [];

    if (appliedFilters.emotionIds.length > 0) {
      const selectedEmotions = filterOptions.emotions
        .filter((emotion) => appliedFilters.emotionIds.includes(emotion.id))
        .map((emotion) => `${emotion.name} ${emotion.emoji}`);

      if (selectedEmotions.length > 0) {
        tags.push(...selectedEmotions);
      }
    }

    if (appliedFilters.district) {
      tags.push(appliedFilters.district);
    }
    if (appliedFilters.startFrom) {
      tags.push(formatFilterDateTime(appliedFilters.startFrom));
    }
    if (appliedFilters.duration) {
      tags.push(`${appliedFilters.duration} val`);
    }
    if (appliedFilters.environment) {
      tags.push(appliedFilters.environment);
    }
    if (appliedFilters.peopleCount) {
      tags.push(appliedFilters.peopleCount);
    }
    if (appliedFilters.ageLimit) {
      tags.push(appliedFilters.ageLimit);
    }
    if (appliedFilters.price) {
      tags.push(appliedFilters.price === "free" ? "nemokama" : "mokama");
    }

    return tags;
  })();

  return (
    <div className="events-page">
      <div className="events-header">
        <h1>Veiklos Vilniuje</h1>
        <button className="filters-btn" type="button" onClick={openFilters}>
          Filtrai {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
        </button>
      </div>

      {activeFilterCount > 0 && (
        <div className="applied-filters-bar">
          <p className="applied-filters-title">Pasirinkti filtrai:</p>
          <div className="applied-filters-tags">
            {appliedFilterTags.map((tag) => (
              <span key={tag} className="applied-filter-tag">{tag}</span>
            ))}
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
              <div key={event.id} className="event-card">
                <div className="event-card-header">
                  <h3 className="event-title">{event.name}</h3>
                  <span className="event-emotion">
                    {event.emotionEmoji} {event.emotionName}
                  </span>
                </div>

                <div className="event-card-body">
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

      {filterModalOpen && <div className="overlay" onClick={closeFilters} />}
      {filterModalOpen && (
        <div className="filters-modal" role="dialog" aria-modal="true">
          <div className="filters-modal-header">
            <h2>Filtrai</h2>
            <button type="button" className="modal-close" onClick={closeFilters}>✕</button>
          </div>

          <div className="filters-body">
            <section className="filter-group emotion-group">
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

            <section className="filter-group">
              <label>Rajonas</label>
              <select
                value={pendingFilters.district}
                onChange={(e) => setPendingFilters((prev) => ({ ...prev, district: e.target.value }))}
              >
                <option value="">Pasirinkti</option>
                {filterOptions.districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </section>

            <section className="filter-group">
              <label>Data ir laikas</label>
              <input
                type="datetime-local"
                value={pendingFilters.startFrom}
                onChange={(e) => setPendingFilters((prev) => ({ ...prev, startFrom: e.target.value }))}
              />
            </section>

            <section className="filter-group">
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

            <section className="filter-group">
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

            <section className="filter-group">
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

            <section className="filter-group">
              <label>Amžiaus cenzas</label>
              <select
                value={pendingFilters.ageLimit}
                onChange={(e) => setPendingFilters((prev) => ({ ...prev, ageLimit: e.target.value }))}
              >
                <option value="">Pasirinkti</option>
                {AGE_LIMIT_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </section>

            <section className="filter-group">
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
