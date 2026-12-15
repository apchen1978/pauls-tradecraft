// A static compass rose with rhumb lines. Keep the surrounding chart in
// the same coordinate system so the fine linework scales with the type.
export default function TradeCompass() {
  return (
    <svg className="trade-compass" viewBox="-215 -215 430 430" aria-hidden="true" fill="none" stroke="currentColor">
      <g strokeWidth=".6" opacity=".43">
        {[106, 141, 204].map((r) => <circle key={r} r={r} />)}
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 22.5})`} d="M-258 0H258" />
        ))}
        <path d="M-290 85Q-95-150 206-109M-142 196Q33 74 266 101" />
      </g>
      <g strokeWidth=".8">
        <circle r="84" />
        <circle r="78" strokeDasharray="0.8 4.305" strokeWidth="5" />
        <circle r="72" />
        <circle r="54" opacity=".6" />
        <circle r="28" />
        {Array.from({ length: 16 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 22.5})`}>
            <path d="M0-84V-67" />
            <path d="M0-72 5-13 0-22-5-13Z" opacity=".68" />
          </g>
        ))}
        {[45, 135, 225, 315, 0, 90, 180, 270].map((angle) => (
          <g key={angle} transform={`rotate(${angle}) scale(${angle % 90 ? .67 : 1})`}>
            <path d="M0-98 11-11 0 0-11-11Z" fill="#0f2c3b" />
            <path d="M0-98 11-11 0 0Z" fill="currentColor" />
          </g>
        ))}
        <circle r="8" fill="#102538" />
        <circle r="3" fill="currentColor" />
      </g>
      <path d="M-279 138C-157 115-179-22-91-49S67 96 242-6" strokeDasharray="3 5" opacity=".6" />
      <circle cx="-91" cy="-49" r="6" />
      <circle cx="-91" cy="-49" r="2" fill="currentColor" />
    </svg>
  );
}
