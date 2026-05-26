import { useState, useEffect } from "react";

const API_BASE = "/api/events";

function ProfilePage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedEventDetails, setSelectedEventDetails] = useState(null);
  const [userEmail, setUserEmail] = useState("");
  const [ratingLoading, setRatingLoading] = useState(false);
  const [ratingFeedback, setRatingFeedback] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      // Extract email from token (simple base64 decode)
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUserEmail(payload.sub);
      } catch (err) {
        console.error("Failed to extract email from token");
      }
    }
  }, []);

  useEffect(() => {
    const handleAuthStateChange = () => {
      // When user logs out, clear the favorites
      const hasToken = !!localStorage.getItem("authToken");
      if (!hasToken) {
        setFavorites([]);
        setError("Sesija baigėsi. Jūs buvote atsijungtas/a.");
      } else {
        // When user logs in, fetch favorites
        fetchFavorites(0);
      }
    };

    fetchFavorites(0);
    window.addEventListener("auth-state-changed", handleAuthStateChange);
    return () => window.removeEventListener("auth-state-changed", handleAuthStateChange);
  }, []);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("authToken");
    if (token) {
      return {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      };
    }
    return { "Content-Type": "application/json" };
  };

  const getImageSrc = (imageUrl) => {
    if (!imageUrl) {
      return null;
    }
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
      return imageUrl;
    }
    return `${API_BASE}/image/${encodeURIComponent(imageUrl)}`;
  };

  const fetchFavorites = async (pageNum) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/favorites/list?page=${pageNum}&size=10`,
        {
          method: "GET",
          headers: getAuthHeaders()
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          setError("Sesija baigėsi. Prašome prisijungti iš naujo.");
          localStorage.removeItem("authToken");
        } else {
          setError("Nepavyko gauti patikusių veiklų");
        }
        return;
      }

      const data = await response.json();
      setFavorites(data.content || []);
      setTotalPages(data.totalPages || 0);
      setPage(pageNum);
      setSelectedEventDetails(null);
    } catch (err) {
      setError(err.message || "Ivyko klaida gaunant patikusias veiklas");
    } finally {
      setLoading(false);
    }
  };

  const openEventDetails = async (event) => {
    setRatingFeedback("");
    setRatingLoading(false);
    try {
      const response = await fetch(`${API_BASE}/${event.id}`, {
        method: "GET",
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        setError("Nepavyko gauti veiklos detalių");
        return;
      }

      const details = await response.json();
      setSelectedEventDetails({
        ...details,
        isFavorite: event.isFavorite ?? true
      });
    } catch (err) {
      setError(err.message || "Ivyko klaida gaunant veiklos detalius");
    }
  };

  const closeEventDetails = () => {
    setSelectedEventDetails(null);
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
        headers: getAuthHeaders(),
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

  const toggleFavorite = async (eventId) => {
    try {
      const response = await fetch(`${API_BASE}/${eventId}/favorite`, {
        method: "POST",
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        setError("Nepavyko atnaujinti patikusios veiklos");
        return;
      }

      const result = await response.json();

      // Update local state
      if (selectedEventDetails && selectedEventDetails.id === eventId) {
        setSelectedEventDetails(prev => ({
          ...prev,
          isFavorite: result.isFavorite
        }));
      }

      // Refresh favorites list
      fetchFavorites(page);
    } catch (err) {
      setError(err.message || "Ivyko klaida atnaujinant svarbą");
    }
  };

  const goToPage = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      fetchFavorites(newPage);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1>Mano paskyrа</h1>
        <div className="profile-info">
          <span className="user-email">{userEmail}</span>
        </div>
      </div>

      <section className="favorites-section">
        <h2>Patikusios veiklos</h2>

        {error && <p className="error-message">{error}</p>}

        {loading ? (
          <div className="loading-state">
            <p>Kraunasi patikusios veiklos...</p>
          </div>
        ) : favorites.length === 0 ? (
          <div className="empty-state">
            <p>Neturite patikusių veiklų</p>
            <small>Pridėkite veiklas į patikusias, norėdami jas pamatyti čia</small>
          </div>
        ) : (
          <>
            <div className="favorites-grid">
              {favorites.map((event) => (
                <div
                  key={event.id}
                  className="event-card"
                  onClick={() => openEventDetails(event)}
                >
                  <div className="event-card-header">
                    <button
                      className={`favorite-heart ${event.isFavorite ? "active" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(event.id);
                      }}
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
                    <div className="event-emotion">
                      <span className="emotion-emoji">{event.emotionEmoji}</span>
                      <small className="emotion-name">{event.emotionName}</small>
                    </div>
                    <h3 className="event-name">{event.name}</h3>
                    <div className="event-meta">
                      <span className="event-date">
                        {new Date(event.startTime).toLocaleDateString("lt-LT")}
                      </span>
                      <span className="event-time">
                        {new Date(event.startTime).toLocaleTimeString("lt-LT", {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </span>
                    </div>
                    <small className="event-address">{event.address}</small>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => goToPage(page - 1)}
                  disabled={page === 0}
                  className="pagination-btn"
                >
                  ← Atgal
                </button>
                <span className="pagination-info">
                  Puslapis {page + 1} iš {totalPages}
                </span>
                <button
                  onClick={() => goToPage(page + 1)}
                  disabled={page === totalPages - 1}
                  className="pagination-btn"
                >
                  Pirmyn →
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {selectedEventDetails && (
        <>
          <div className="overlay" onClick={closeEventDetails} />
          <div className="event-details-modal">
            <div className="event-details-head">
              <h2>{selectedEventDetails.name}</h2>
              <div className="event-details-head-actions">
                <button
                  className={`favorite-heart event-details-favorite ${
                    selectedEventDetails.isFavorite ? "active" : ""
                  }`}
                  onClick={() => toggleFavorite(selectedEventDetails.id)}
                >
                  {selectedEventDetails.isFavorite ? "♥" : "♡"}
                </button>
                <button
                  type="button"
                  className="modal-close"
                  onClick={closeEventDetails}
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="event-details-top">
              <div className="event-details-image-wrap">
                {selectedEventDetails.imageUrl ? (
                  <img
                    src={getImageSrc(selectedEventDetails.imageUrl)}
                    alt={selectedEventDetails.name}
                    className="event-details-image"
                  />
                ) : (
                  <div className="event-details-image-placeholder">Nuotraukos nėra</div>
                )}
              </div>

              <div className="event-details-grid">
                <div><strong>Vieta:</strong> {selectedEventDetails.address || "Nenurodyta"}</div>
                <div><strong>Rajonas:</strong> {selectedEventDetails.district || "Nenurodyta"}</div>
                <div>
                  <strong>Laikas:</strong> {new Date(selectedEventDetails.startTime).toLocaleDateString("lt-LT")} {new Date(selectedEventDetails.startTime).toLocaleTimeString("lt-LT", { hour: "2-digit", minute: "2-digit" })}
                </div>
                <div><strong>Trukmė:</strong> {selectedEventDetails.duration || "Nenurodyta"}</div>
                <div><strong>Kaina:</strong> {selectedEventDetails.isPaid ? "Mokama" : "Nemokama"}</div>
                <div><strong>Emocija:</strong> {selectedEventDetails.emotionName ? `${selectedEventDetails.emotionName} ${selectedEventDetails.emotionEmoji || ""}` : "Nenurodyta"}</div>
                <div><strong>Žmonių kiekis:</strong> {selectedEventDetails.peopleCount || "Nenurodyta"}</div>
                <div><strong>Amžiaus cenzas:</strong> {selectedEventDetails.ageLimit || "Nenurodyta"}</div>
                <div><strong>Aplinka:</strong> {selectedEventDetails.environment || "Nenurodyta"}</div>
              </div>
            </div>

            {selectedEventDetails.description && (
              <div className="event-details-description">
                <h3>Aprašymas</h3>
                <p>{selectedEventDetails.description}</p>
              </div>
            )}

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
          </div>
        </>
      )}
    </div>
  );
}

export default ProfilePage;
