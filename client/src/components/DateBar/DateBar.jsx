// src/components/DateBar/DateBar.jsx
import React, { useContext, useState, useEffect } from "react";
import { AppContext } from "../../context/AppContext";
import "./DateBar.css";

export const DateBar = () => {
  const { calendarRef, currentViewRange } = useContext(AppContext);
  const [currentView, setCurrentView] = useState("timeGridWeek");
  const [dateRange, setDateRange] = useState("");
  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth < 768);

  // Track window size for responsive date format
  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Update date range when view changes
  useEffect(() => {
    const api = calendarRef.current?.getApi?.();
    if (!api) return;

    const updateDateRange = () => {
      const view = api.view;
      const start = view.activeStart;
      const end = view.activeEnd;
      
      if (isSmallScreen) {
        // Short format: "Feb 2026" (month and full year)
        const month = start.toLocaleDateString("en-US", { month: "short" });
        const year = start.getFullYear();
        setDateRange(`${month} ${year}`);
      } else {
        // Full format – reference style: "Mar 1 - 7, 2026"
        if (view.type === "timeGridWeek") {
          const year = start.getFullYear();
          const startDay = start.getDate();
          const endDate = new Date(end);
          endDate.setDate(endDate.getDate() - 1);
          const endDay = endDate.getDate();
          const startMonth = start.toLocaleDateString("en-US", { month: "short" });
          const endMonth = endDate.toLocaleDateString("en-US", { month: "short" });

          if (startMonth === endMonth) {
            setDateRange(`${startMonth} ${startDay} - ${endDay}, ${year}`);
          } else {
            setDateRange(`${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`);
          }
        } else if (view.type === "timeGridDay") {
          const month = start.toLocaleDateString("en-US", { month: "short" });
          const day = start.getDate();
          const year = start.getFullYear();
          setDateRange(`${month} ${day}, ${year}`);
        }
      }
      
      setCurrentView(view.type);
    };

    updateDateRange();
    
    // Listen for view changes
    api.on("datesSet", updateDateRange);
    api.on("viewChange", updateDateRange);

    return () => {
      api.off("datesSet", updateDateRange);
      api.off("viewChange", updateDateRange);
    };
  }, [calendarRef, currentViewRange, isSmallScreen]);

  const handlePrev = () => {
    const api = calendarRef.current?.getApi?.();
    if (api) {
      api.prev();
    }
  };

  const handleNext = () => {
    const api = calendarRef.current?.getApi?.();
    if (api) {
      api.next();
    }
  };

  const handleToday = () => {
    const api = calendarRef.current?.getApi?.();
    if (api) {
      api.today();
    }
  };

  const handleWeekView = () => {
    const api = calendarRef.current?.getApi?.();
    if (api) {
      api.changeView("timeGridWeek");
    }
  };

  const handleDayView = () => {
    const api = calendarRef.current?.getApi?.();
    if (api) {
      api.changeView("timeGridDay");
    }
  };

  return (
    <div className="date-bar">
      <div className="date-bar-left">
        <div className="date-bar-navigation">
          <button 
            className="date-bar-arrow-btn" 
            onClick={handlePrev}
            aria-label="Previous"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>
          <button 
            className="date-bar-arrow-btn" 
            onClick={handleNext}
            aria-label="Next"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        </div>
        <button className="date-bar-today-btn" onClick={handleToday}>
          Today
        </button>
        <button className="date-bar-date-range" onClick={handleToday}>
          {dateRange}
        </button>
      </div>
      <div className="date-bar-legend">
        <span className="date-bar-legend-item">
          <span className="date-bar-legend-dot date-bar-legend-dot-published" />
          <span>Published</span>
        </span>
        <span className="date-bar-legend-item">
          <span className="date-bar-legend-dot date-bar-legend-dot-unpublished" />
          <span>Not published</span>
        </span>
        <span className="date-bar-legend-item">
          <span className="date-bar-legend-dot date-bar-legend-dot-confirmed-nudges" />
          <span>Confirmed nudges</span>
        </span>
      </div>
      <div className="date-bar-right">
        <div className="date-bar-view-toggle">
        <button 
          className={`date-bar-view-btn ${currentView === "timeGridWeek" ? "active" : ""}`}
          onClick={handleWeekView}
        >
          Week
        </button>
        <button 
          className={`date-bar-view-btn ${currentView === "timeGridDay" ? "active" : ""}`}
          onClick={handleDayView}
        >
          Day
        </button>
        </div>
      </div>
    </div>
  );
};

