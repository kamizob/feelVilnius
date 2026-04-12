import { useState, useEffect } from "react";

const API_BASE = "/api/events";

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEvents(currentPage);
  }, [currentPage]);

  const fetchEvents = async (page) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}?page=${page}`);
      if (!response.ok) {
        throw new Error("Nepavyko gauti veiklų");
      }
      const data = await response.json();
      setEvents(data.events);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.message || "Klaida kraunant veiklas");
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <div className="events-page">
      <div className="events-header">
        <h1>Veiklos Vilniuje</h1>
      </div>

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
    </div>
  );
}
