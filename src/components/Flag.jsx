

export default function Flag({ country }) {
  if (country === 'fr') {
    return (
      <svg aria-hidden="true" className="flag" viewBox="0 0 30 20">
        <rect width="10" height="20" fill="#1f3f95" />
        <rect x="10" width="10" height="20" fill="#fff" />
        <rect x="20" width="10" height="20" fill="#ed2939" />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" className="flag" viewBox="0 0 30 20">
      <rect width="30" height="20" fill="#fff" />
      {[0, 3.08, 6.16, 9.24, 12.32, 15.4, 18.48].map((y) => (
        <rect fill="#b22234" height="1.54" key={y} width="30" y={y} />
      ))}
      <rect width="12" height="10.77" fill="#3c3b6e" />
      {[
        [2.4, 2.1], [6, 2.1], [9.6, 2.1],
        [4.2, 4.1], [7.8, 4.1],
        [2.4, 6.1], [6, 6.1], [9.6, 6.1],
        [4.2, 8.1], [7.8, 8.1],
      ].map(([cx, cy], index) => (
        <circle cx={cx} cy={cy} fill="#fff" key={index} r="0.55" />
      ))}
    </svg>
  )
}
