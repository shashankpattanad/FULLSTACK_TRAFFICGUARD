import React from "react";

/**
 * Renders a category-specific demo CCTV / traffic camera snapshot
 * based on the selected violationType.
 */
function EvidencePreview({ challan }) {
  const plate = challan.vehicle?.registrationNumber || "KA 12 AB 1234";
  const location = challan.location || "MG Road";
  const dateStr = challan.violationDate
    ? new Date(challan.violationDate).toLocaleDateString()
    : "";

  const renderScene = () => {
    switch (challan.violationType) {
      case "No Helmet":
        return (
          <>
            {/* Road */}
            <rect x="0" y="135" width="360" height="45" fill="#1e293b" />
            <line x1="15" y1="158" x2="345" y2="158" stroke="#facc15" strokeDasharray="16 12" strokeWidth="3" />
            {/* Bike */}
            <circle cx="135" cy="135" r="18" fill="none" stroke="#94a3b8" strokeWidth="5" />
            <circle cx="225" cy="135" r="18" fill="none" stroke="#94a3b8" strokeWidth="5" />
            <path d="M135 135 L170 105 L210 105 L225 135 M170 105 L160 88" stroke="#38bdf8" strokeWidth="5" fill="none" strokeLinecap="round" />
            {/* Rider without helmet */}
            <circle cx="178" cy="70" r="11" fill="#fca5a5" />
            <path d="M170 63 Q178 55 187 63" stroke="#1e293b" strokeWidth="4" fill="none" />
            <line x1="178" y1="81" x2="178" y2="108" stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round" />
            {/* Alert box around head */}
            <rect x="160" y="52" width="36" height="34" rx="4" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 2" />
            <text x="204" y="72" fontSize="10" fontWeight="bold" fill="#fca5a5">
              NO HELMET DETECTED
            </text>
          </>
        );

      case "Signal Violation":
        return (
          <>
            {/* Intersection & stop line */}
            <rect x="0" y="130" width="360" height="50" fill="#1e293b" />
            <line x1="185" y1="130" x2="185" y2="180" stroke="#ffffff" strokeWidth="5" />
            {/* Traffic Light */}
            <rect x="280" y="34" width="28" height="72" rx="6" fill="#0f172a" stroke="#475569" strokeWidth="2" />
            <circle cx="294" cy="50" r="7" fill="#ef4444" />
            <circle cx="294" cy="70" r="7" fill="#475569" />
            <circle cx="294" cy="90" r="7" fill="#475569" />
            <line x1="294" y1="106" x2="294" y2="132" stroke="#64748b" strokeWidth="4" />
            {/* Car crossing stop line */}
            <rect x="145" y="92" width="115" height="42" rx="10" fill="#38bdf8" />
            <circle cx="172" cy="135" r="12" fill="#cbd5e1" />
            <circle cx="235" cy="135" r="12" fill="#cbd5e1" />
            <text x="145" y="82" fontSize="10" fontWeight="bold" fill="#fca5a5">
              RED LIGHT CROSSED
            </text>
          </>
        );

      case "No Seat Belt":
        return (
          <>
            {/* Car cabin / windshield view */}
            <rect x="55" y="45" width="250" height="120" rx="14" fill="#1e293b" stroke="#475569" strokeWidth="3" />
            <rect x="75" y="58" width="210" height="75" rx="8" fill="#334155" />
            {/* Driver */}
            <circle cx="145" cy="84" r="13" fill="#fed7aa" />
            <rect x="128" y="99" width="34" height="34" rx="8" fill="#60a5fa" />
            {/* Red warning */}
            <line x1="128" y1="102" x2="162" y2="130" stroke="#ef4444" strokeWidth="3" strokeDasharray="5 3" />
            <rect x="180" y="78" width="95" height="36" rx="6" fill="#7f1d1d" stroke="#ef4444" />
            <text x="227" y="95" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#fecaca">
              SEAT BELT
            </text>
            <text x="227" y="107" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#fecaca">
              UNFASTENED
            </text>
          </>
        );

      case "Over-Speeding":
      default:
        return (
          <>
            {/* Highway */}
            <rect x="0" y="132" width="360" height="48" fill="#1e293b" />
            <line x1="15" y1="156" x2="345" y2="156" stroke="#facc15" strokeDasharray="16 12" strokeWidth="3" />
            {/* Speeding car + motion lines */}
            <line x1="40" y1="102" x2="85" y2="102" stroke="#38bdf8" strokeWidth="3" />
            <line x1="30" y1="114" x2="80" y2="114" stroke="#38bdf8" strokeWidth="2" />
            <rect x="95" y="88" width="145" height="44" rx="12" fill="#f97316" />
            <circle cx="128" cy="133" r="13" fill="#cbd5e1" />
            <circle cx="208" cy="133" r="13" fill="#cbd5e1" />
            {/* Speed Radar Box */}
            <rect x="255" y="42" width="90" height="46" rx="6" fill="#7f1d1d" stroke="#ef4444" strokeWidth="2" />
            <text x="300" y="62" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#ffffff">
              88 km/h
            </text>
            <text x="300" y="78" textAnchor="middle" fontSize="9" fill="#fecaca">
              LIMIT: 50 km/h
            </text>
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 360 180" className="evidence-svg">
      <rect width="360" height="180" rx="10" fill="#0f172a" />
      {renderScene()}
      {/* Top CCTV Overlay */}
      <circle cx="18" cy="18" r="5" fill="#ef4444" />
      <text x="28" y="22" fontSize="10" fill="#86efac" fontWeight="bold">
        CAM-04 • {location} {dateStr ? `• ${dateStr}` : ""}
      </text>
      {/* License Plate Badge */}
      <rect x="12" y="148" width="102" height="22" rx="4" fill="#ffffff" />
      <text x="63" y="163" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">
        {plate}
      </text>
    </svg>
  );
}

export default EvidencePreview;
