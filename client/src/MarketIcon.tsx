function juice(apple: boolean) {
  return (
    <>
      <path d="M2 1h6v2h2v3h9v7h-1v8h-1v3H6v-3H5v-8H4V6h3V5H6V4H2z" />
      <path fill="#3bb7bc" d="M3 2h4v1H3zM7 3h1v1H7zM8 4h1v2H8z" />
      <path fill="#c1edec" d="M5 7h13v5h-1v8h-1v3H7v-3H6v-8H5z" />
      <path fill={apple ? '#83a732' : '#ed781e'} d="M6 10h11v2h-1v8h-1v2H8v-2H7v-8H6z" />
      <path fill={apple ? '#cde446' : '#ffb72c'} d="M6 10h10v2h-1v6h-2v2H7v-8H6z" />
      <path fill="#fffdf2" d="M6 7h9v1H6zM7 9h1v3H7zM8 12h1v4H8zM8 17h1v1H8zM9 21h3v1H9z" />
      {apple ? (
        <>
          <path d="M18 11h2v2h1v-2h3v3h-2v1h2v2h1v4h-1v2h-2v1h-6v-1h-2v-2h-1v-4h1v-2h2v-1h3v-1h-1z" />
          <path fill="#92bc36" d="M21 12h2v1h-2z" />
          <path fill="#c72c28" d="M16 15h2v1h2v-1h2v1h1v1h1v4h-1v1h-1v1h-2v-1h-2v1h-2v-1h-1v-1h-1v-4h1v-1h1z" />
          <path fill="#f85836" d="M16 15h2v1h2v1h1v3h-2v1h-4v-1h-1v-3h1v-1h1z" />
          <path fill="#fff4c0" d="M16 16h2v1h-2zM15 17h1v2h-1z" />
        </>
      ) : (
        <>
          <path d="M16 2h5v1h2v2h1v5h-1v2h-2v1h-5v-1h-2v-2h-1V5h1V3h2z" />
          <path fill="#ff8b15" d="M16 3h5v1h1v1h1v5h-1v1h-1v1h-5v-1h-1v-1h-1V5h1V4h1z" />
          <path fill="#fff7c1" d="M16 4h5v1h1v5h-1v1h-5v-1h-1V5h1z" />
          <path fill="#ffad24" d="M16 5h2v2h-2zM19 5h2v2h-2zM16 8h2v2h-2zM19 8h2v2h-2z" />
        </>
      )}
    </>
  )
}

function burger(bean: boolean) {
  return (
    <>
      {bean && (
        <>
          <path d="M12 1h7v4h-5v2h-2z" />
          <path fill="#3aab75" d="M13 2h5v2h-5z" />
        </>
      )}
      <path d="M8 5h10v1h3v2h2v2h1v3h-1v2h1v4h-1v2h-1v1h-2v1H6v-1H4v-1H3v-2H2v-4h1v-2H2v-3h1V8h2V6h3z" />
      <path
        fill={bean ? '#b86131' : '#e38724'}
        d="M8 6h10v1h2v1h1v1h1v2h1v1H3v-1h1V9h1V8h1V7h2zM4 19h18v1h-1v1h-2v1H7v-1H5v-1H4z"
      />
      <path fill={bean ? '#ef9844' : '#ffc249'} d="M8 6h9v1h2v2h1v1h-3v1H4V9h1V8h1V7h2zM5 19h14v1H5z" />
      <path fill="#fff3bd" d="M7 8h2v1H7zM12 7h2v1h-2zM10 9h1v1h-1zM16 8h1v1h-1z" />
      <path fill="#78a730" d="M3 16h20v2h-3v-1h-3v1h-7v-1H7v1H3z" />
      <path fill="#b8dc43" d="M3 16h16v1H3z" />
      {bean ? (
        <>
          <path fill="#932d46" d="M4 13h18v2H4z" />
          <path fill="#e57e52" d="M5 14h2v1H5zM11 14h1v1h-1zM18 14h2v1h-2z" />
          <path fill="#cb387e" d="M3 12h2v-1h4v1h3v-1h3v1h5v-1h3v2h-6v1h-4v-1H8v1H4v-1H3z" />
          <path fill="#ffb2bb" d="M5 11h3v1H5zM8 12h5v1H8zM15 12h3v1h-3zM20 11h2v1h-2z" />
        </>
      ) : (
        <>
          <path fill="#8c4323" d="M4 14h18v1H4z" />
          <path fill="#ff8323" d="M3 12h20v1h-4v2h-3v-2h-5v2h-1v1H8v-1H7v-2H3z" />
          <path fill="#ffe24a" d="M3 12h19v1h-4v1h-2v-1h-6v2H8v-1H7v-1H3z" />
        </>
      )}
    </>
  )
}

function wrap(halloumi: boolean) {
  return (
    <>
      <path d="M8 3h4V2h4v2h4v2h2v6h-1v3h-1v3h-1v3h-1v3H8v-3H7v-3H6v-3H5v-3H4V6h2V4h2z" />
      <path fill="#d78b39" d="M8 5h11v2h2v5h-1v3h-1v3H7v-3H6v-3H5V7h3z" />
      <path fill="#80b332" d="M5 7h2V5h2v1h3V3h3v3h2V5h2v2h2v3h-3v3H8V9H5z" />
      <path fill="#e34527" d="M6 8h4v3H6zM15 6h4v3h-4z" />
      {halloumi ? (
        <>
          <path d="M7 4h7v1h1v4h4v5H9v-4H7z" />
          <path fill="#ffcd59" d="M8 5h6v4H8zM10 10h8v3h-8z" />
          <path fill="#fff5ad" d="M8 5h6v2H8zM10 10h8v2h-8z" />
          <path fill="#b25e2c" d="M9 5h1v2H9zM12 5h1v2h-1zM12 10h1v2h-1zM15 10h1v2h-1z" />
        </>
      ) : (
        <>
          <path d="M8 4h4v1h1v3h1V7h4v1h1v4h-1v1h-4v1H9v-1H8V9H7V5h1z" />
          <path fill="#af5021" d="M8 5h4v4H8zM14 8h4v4h-4zM9 10h4v3H9z" />
          <path fill="#ee942d" d="M8 5h3v1h-1v1H8zM14 8h3v1h-1v1h-2zM9 10h3v1h-2v1H9z" />
        </>
      )}
      <path fill="#fff0ba" d="M5 10h2v1h2v1h2v1h3v1h3v-2h2v-1h2v1h-1v3h-1v2H7v-2H6v-3H5z" />
      <path
        fill="#ca7330"
        d="M20 10h1v1h-1zM18 11h2v1h-2zM16 12h2v1h-2zM14 13h2v1h-2zM12 14h2v1h-2zM10 15h2v1h-2z"
      />
      <path fill={halloumi ? '#168578' : '#d43e2a'} d="M7 16h12v2h-1v3h-1v2H9v-2H8v-3H7z" />
      <path fill={halloumi ? '#45cbb0' : '#fc7543'} d="M7 16h9v2h-1v3H8v-3H7z" />
      <path fill="#fff4ce" d="M8 18h10v1H8zM9 21h8v1H9z" />
    </>
  )
}

function dish(id: string) {
  switch (id) {
    case 'orange':
    case 'apple':
      return juice(id === 'apple')
    case 'cheese':
    case 'bean':
      return burger(id === 'bean')
    case 'falafel':
    case 'halloumi':
      return wrap(id === 'halloumi')
    case 'tea':
      return (
        <>
          <path fill="#c58e68" d="M8 2h2v2H9v1h1v2H8V5H7V4h1zM13 1h2v2h-1v2h1v1h-2V5h-1V3h1z" />
          <path d="M7 8h10v1h3v2h4v1h1v6h-1v1h-2v1h-3v2h-2v1H7v-1H5v-2H4V9h3zM20 14v3h2v-3z" />
          <path
            fill="#227593"
            d="M5 11h14v9h-1v1h-2v1H8v-1H6v-1H5zM20 12h3v1h1v4h-1v1h-2v1h-1v-1h2v-1h1v-4h-3z"
          />
          <path fill="#49bfbe" d="M5 11h11v8h-2v2H8v-1H6v-1H5z" />
          <path fill="#fff5cb" d="M7 9h10v1h2v2h-2v1H7v-1H5v-2h2zM6 13h1v4H6z" />
          <path fill="#ab5529" d="M7 10h10v2H7z" />
          <path d="M14 11h1v4h2v5h-5v-5h2z" />
          <path fill="#ffce46" d="M13 16h3v3h-3z" />
        </>
      )
    case 'coffee':
      return (
        <>
          <path d="M7 5h10v1h3v2h2v2h2v1h1v5h-1v1h-2v1h-3v1h4v1h1v1h-2v1h-3v1H7v-1H4v-1H2v-1h1v-1h3v-1H5v-2H4v-2H3V8h1V7h1V6h2zM21 12v2h-1v1h3v-3z" />
          <path
            fill="#cba47e"
            d="M4 20h18v1h-4v1H8v-1H4zM4 11h16v3h-1v3h-1v1h-1v1h-2v1H9v-1H7v-2H6v-2H5v-2H4zM21 11h3v4h-1v1h-3v-1h3v-3h-2z"
          />
          <path
            fill="#fff8dd"
            d="M7 6h10v1h2v1h1v1h1v3h-2v1h-1v1h-1v1h-2v3h-5v-1H8v-1H7v-2H6v-1H5v-1H4V9h1V8h1V7h1zM4 20h4v1H4zM16 20h6v1h-6z"
          />
          <path fill="#8a4025" d="M8 7h9v1h2v1h1v3h-3v1H8v-1H6v-1H5V9h1V8h2z" />
          <path fill="#d88b43" d="M8 8h9v1h2v3h-2v1H8v-1H6v-2h2z" />
          <path fill="#fff7d6" d="M9 8h2v1h3V8h2v1h1v1h-1v1h-2v1h-3v-1H9v-1H8V9h1z" />
        </>
      )
    case 'bun':
      return (
        <>
          <path d="M8 4h10v1h3v2h2v2h1v9h-1v2h-2v2h-4v1H9v-1H5v-2H3v-2H2V9h1V7h2V5h3z" />
          <path fill="#a95023" d="M3 10h20v7h-1v2h-2v2h-3v1H9v-1H6v-2H4v-2H3z" />
          <path fill="#e78a2f" d="M8 5h10v1h2v2h2v1h1v6h-1v2h-3v2H8v-1H6v-1H4v-2H3V9h1V8h2V6h2z" />
          <path fill="#ffc654" d="M8 5h9v1h3v2h1v2h1v3h-1v2h-2v2H8v-1H6v-2H4V9h1V8h1V6h2z" />
          <path
            fill="#9d4522"
            d="M6 9h2V8h2V7h7v1h2v1h1v4h-1v1h-2v1h-7v-1H8v-1H7v-2h2v-1h7v2h-2v-1h-3v2h5v-1h2v-2h-2V9h-6v1H6zM3 14h2v2h2v1h10v1H7v-1H5v-1H3z"
          />
          <path d="M4 11h2v2H4zM12 6h2v2h-2zM10 13h2v2h-2zM19 15h2v2h-2zM7 18h2v2H7zM15 19h2v2h-2z" />
          <path fill="#fff5c1" d="M6 7h2v1H6zM8 6h3v1H8zM9 10h2v1H9zM14 15h3v1h-3zM17 14h2v1h-2z" />
        </>
      )
    case 'croissant':
      return (
        <>
          <path d="M9 4h8v1h1v1h3v2h2v3h1v3h1v7h-1v1h-4v-1h-1v-3h-2v-2h-2v-1h-4v1H9v2H7v3H6v1H2v-1H1v-7h1v-3h1V8h2V6h3V5h1z" />
          <path
            fill="#c06225"
            d="M9 6h8v1h3v2h2v2h1v3h1v6h-4v-3h-2v-2h-2v-1h-6v1H8v2H6v3H2v-6h1v-3h1V9h2V7h3z"
          />
          <path
            fill="#ffb335"
            d="M10 5h6v1h1v3h-1v3h-1v1h-4v-1h-1V9H9V6h1zM6 7h2v3h1v3H7v2H6v-2H5v-2H4V9h2zM18 7h2v2h2v2h-1v2h-2v1h-2v-4h1zM3 13h1v2h1v1H4v1H2v-2h1zM22 13h1v2h1v2h-2v-1h-2v-1h2z"
          />
          <path d="M2 18h2v-1h2v4H2zM20 17h2v1h2v3h-4zM8 6h1v3h1v3H9v-2H8zM17 6h1v4h-1v2h-1V9h1z" />
          <path fill="#fff09e" d="M10 6h5v1h-4v1h-1zM6 8h2v1H6v2H5V9h1zM19 9h2v1h-2z" />
        </>
      )
  }
}

export function MarketIcon({ id }: { id: string }) {
  return (
    <svg
      width="52"
      height="52"
      viewBox="0 0 26 26"
      fill="#512e23"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path opacity=".16" d="M5 23h17v1h-2v1H7v-1H5z" />
      {dish(id)}
    </svg>
  )
}
