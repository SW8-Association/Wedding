/** Original mirrored leaf, flame and lotus linework for the foil dies. */
export function Lotus() {
  return (
    <g fillRule="evenodd">
      <path d="M0-27C-1-21-13-13 0-2C13-13 1-21 0-27ZM0-20Q-6-12 0-6Q6-12 0-20Z" />
      {[-1,1].map(s => <g key={s} transform={`scale(${s} 1)`}>
        <path d="M1 0C10-9 6-14 17-17C13-13 20-3 1 0ZM6-3Q14-6 14-13Q11-12 6-3ZM5 1C13 0 17-5 19-9Q22-10 27-9C20-7 22 3 5 1Z" />
        <path d="M0 3Q16 2 18 6Q9 4 3 7L0 11Z" />
      </g>)}
    </g>
  );
}

export function Vine({ fine = false }: { fine?: boolean }) {
  return (
    <g fillRule="evenodd">
      <path d="M0 0C19-2 22-24 43-24C67-24 62 5 46-1C35-5 43-17 49-12C52-9 49-6 47-7C49-9 46-12 44-9C40-2 54 2 56-10C57-20 44-26 32-18C21-11 17 1 0 0Z"/>
      <path d="M5-3Q14-13 12-18Q20-17 23-23Q23-15 5-3ZM18-21Q22-26 21-30C26-27 33-35 44-27Q30-29 18-21ZM40-1Q33-3 33-11Q26-3 18-3C23 0 33 2 40-1Z"/>
      <path d="M48-27C64-27 64-9 85-20C75-18 65-34 48-27ZM58-26Q67-26 75-21Q65-21 58-26ZM60-14C77-16 76-6 94-8Q88-5 82-5Q84-3 84-1Q68-1 60-14ZM66-12Q75-10 79-5Q72-6 66-12Z"/>
      {!fine && <>
        <path d="M0-3C12-18 5-25 19-33C10-31 9-29 6-26L5-30Q-3-22 0-3ZM2-11Q0-21 9-27Q4-21 2-11ZM61-8Q69 1 77 1C69 4 63 2 61-8Z"/>
        <path d="M26-32C37-45 55-27 66-34Q62-29 53-30Q38-36 26-32Z"/>
      </>}
      <circle cx="29" cy="-10" r="1.7"/><circle cx="92" cy="-12" r="1.3"/>
    </g>
  );
}
