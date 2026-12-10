import type { ReactNode } from "react";

// Object illustrations share the same upper-left light source and material palette.
export function iconArtwork(
  name: string,
  paint: (material: string) => string,
): ReactNode {
  const green = paint("green"),
    gold = paint("gold"),
    red = paint("red"),
    blue = paint("blue"),
    metal = paint("metal"),
    paper = paint("paper"),
    skin = paint("skin");
  const heart = (
    <>
      <path
        d="M24 40C18 36 6 28 6 18a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 10-12 18-18 22Z"
        fill={red}
      />
      <path
        d="M11 18c0-4 3-7 7-6"
        stroke="#fff"
        opacity=".55"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </>
  );
  const person = (x: number, y: number, color: string) => (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-9 17c0-7 3-11 9-11s9 4 9 11v3H-9Z" fill={color} />
      <path d="m-3 6 3 5 3-5" fill="#fff" opacity=".7" />
      <ellipse cy="-2" rx="5.5" ry="6.5" fill={skin} />
      <path d="M-5.5-3c-1-8 12-9 11 1C2-3 1-6-2-3Z" fill={metal} />
    </g>
  );
  switch (name) {
    case "heart":
      return heart;
    case "heart-pulse":
      return (
        <>
          {heart}
          <path
            d="M9 25h8l3-8 5 14 4-8h10"
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </>
      );
    case "hand-heart":
      return (
        <>
          <g transform="translate(11 0) scale(.62)">{heart}</g>
          <path
            d="m5 30 7-6c3-2 6-2 10 0l7 3c4 1 3 6-1 6h-8l12 1 9-7c4-2 6 2 3 5L31 42H18L6 36Z"
            fill={skin}
          />
          <path d="m2 28 7-2 5 14-8 3Z" fill={green} />
          <path d="M19 31h9" stroke="#9b5c3c" strokeWidth="1" />
        </>
      );
    case "handshake":
      return (
        <>
          <path d="m9 16 8-4 8 3 7-1 8 7-6 13-8 5L9 28Z" fill={skin} />
          <path
            d="m37 18-8-7-8 2-7 7c-2 3 2 6 5 4l6-4 12 10 5-9"
            fill={skin}
            stroke="#b77d53"
            strokeWidth="1.2"
          />
          <path
            d="m19 28 10 8m-5-12 10 8m-19 0 9 6"
            stroke="#a26343"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path d="m2 15 8-3 7 19-9 4Z" fill={green} />
          <path d="m46 15-8-3-7 19 9 4Z" fill={blue} />
          <path d="m9 15 5 14m25-14-5 14" stroke="#fff" opacity=".5" />
          <circle cx="9" cy="30" r="1" fill={gold} />
          <circle cx="39" cy="30" r="1" fill={gold} />
        </>
      );
    case "users":
      return (
        <>
          {person(10, 20, blue)}
          {person(38, 20, gold)}
          {person(24, 23, green)}
        </>
      );
    case "user":
      return person(24, 19, green);
    case "leaf":
      return (
        <>
          <path d="M40 5C16 6 4 17 10 35c16 10 31-7 30-30Z" fill={green} />
          <path
            d="M8 43 34 12"
            stroke="#b9df8d"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="m15 34-1-11m8 2-1-10m-6 19 12-1m-4-8 10-1m-4-7 7-1"
            stroke="#d3e8a2"
            strokeWidth="1"
            opacity=".65"
          />
          <path
            d="M13 26C15 15 26 10 36 9"
            fill="none"
            stroke="#e0f8b1"
            opacity=".4"
          />
        </>
      );
    case "sprout":
      return (
        <>
          <ellipse cx="24" cy="41" rx="17" ry="4" fill="#6c4c30" />
          <path d="M24 40V18" stroke="#367445" strokeWidth="3" />
          <path
            d="M24 28C7 30 6 20 5 13c13 0 21 3 19 15Zm0-9C23 7 33 5 43 5c-1 11-6 18-19 14Z"
            fill={green}
          />
          <path d="m11 18 13 10m0-9L37 9" stroke="#c7e8a4" strokeWidth="1.3" />
          <ellipse cx="20" cy="40" rx="8" ry="1" fill="#cba477" opacity=".5" />
        </>
      );
    case "globe":
      return (
        <>
          <circle cx="24" cy="24" r="20" fill={blue} />
          <path
            d="m14 7 8 1 3 6-5 4 2 5-5 2-2 10-5-6-3-10Zm17 2 8 7-3 5-8-2-2-6Zm-3 17 10-2 3 7-8 10-5-7Z"
            fill={green}
          />
          <path
            d="M10 17C13 9 20 6 28 7"
            fill="none"
            stroke="#fff"
            strokeWidth="2.2"
            opacity=".5"
          />
          <path
            d="M9 33c7 10 23 14 33-3"
            fill="none"
            stroke="#092c58"
            strokeWidth="2"
            opacity=".35"
          />
        </>
      );
    case "target":
      return (
        <>
          <ellipse cx="23" cy="25" rx="19" ry="20" fill={red} />
          <ellipse cx="23" cy="25" rx="14" ry="15" fill={paper} />
          <ellipse cx="23" cy="25" rx="9" ry="10" fill={red} />
          <ellipse cx="23" cy="25" rx="4" ry="4.5" fill={gold} />
          <path d="m23 25 17-18" stroke="#263d42" strokeWidth="2.6" />
          <path d="m34 6 5 1 5-1-2 6-6 2Z" fill={blue} />
        </>
      );
    case "graduation-cap":
      return (
        <>
          <path d="M12 22v12c5 7 19 7 24 0V22Z" fill={metal} />
          <path
            d="m3 18 21-10 21 10-21 11Z"
            fill={metal}
            stroke="#71858c"
            strokeWidth=".8"
          />
          <path d="m24 18 16 5v12" fill="none" stroke={gold} strokeWidth="2" />
          <path d="m40 32-3 9h6Z" fill={gold} />
          <path d="m8 18 16-7 13 6" fill="none" stroke="#fff" opacity=".25" />
        </>
      );
    case "book-open":
      return (
        <>
          <path
            d="M3 11c8-3 14-1 21 3 7-4 13-6 21-3v29c-8-3-14-2-21 2-7-4-13-5-21-2Z"
            fill={green}
          />
          <path
            d="M6 9c7-2 13 0 18 4v26c-6-4-12-5-18-3Zm36 0c-7-2-13 0-18 4v26c6-4 12-5 18-3Z"
            fill={paper}
          />
          <path d="M24 14v24" stroke="#c6b995" strokeWidth="1.8" />
          <path
            d="m10 17 10 3m-10 3 10 3m-10 3 10 3m8-12 10-3m-10 9 10-3m-10 9 10-3"
            stroke="#a89b7d"
            strokeWidth="1.2"
            opacity=".7"
          />
        </>
      );
    case "shield-check":
      return (
        <>
          <path
            d="m24 3 18 7v14c0 11-10 18-18 21C16 42 6 35 6 24V10Z"
            fill={metal}
          />
          <path
            d="m24 6 15 6v12c0 9-8 16-15 18C17 40 9 33 9 24V12Z"
            fill={green}
          />
          <path
            d="m24 8-13 5v11c0 5 3 10 7 13"
            fill="none"
            stroke="#d9f5cd"
            opacity=".5"
          />
          <path
            d="m16 24 6 6 11-12"
            fill="none"
            stroke="#fff"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      );
    case "calendar":
      return (
        <>
          <rect x="6" y="9" width="36" height="35" rx="5" fill={metal} />
          <rect x="6" y="7" width="36" height="35" rx="5" fill={paper} />
          <path d="M11 7h26a5 5 0 0 1 5 5v7H6v-7a5 5 0 0 1 5-5Z" fill={green} />
          <path
            d="M15 4v8m18-8v8"
            stroke={metal}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {[14, 24, 34].flatMap((x) =>
            [25, 33].map((y) => (
              <rect
                key={`${x}-${y}`}
                x={x - 2}
                y={y - 2}
                width="4"
                height="4"
                rx="1"
                fill={x === 24 && y === 25 ? red : "#9dada8"}
              />
            )),
          )}
        </>
      );
    case "map-pin":
      return (
        <>
          <path
            d="M24 44C20 37 8 26 8 18a16 16 0 1 1 32 0c0 8-12 19-16 26Z"
            fill={red}
          />
          <circle cx="24" cy="18" r="7" fill={paper} />
          <path
            d="M12 17c0-7 5-12 12-12"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            opacity=".5"
          />
        </>
      );
    case "mail":
      return (
        <>
          <rect x="4" y="10" width="40" height="30" rx="4" fill={gold} />
          <path d="m5 37 16-14h6l16 14" fill={paper} />
          <path
            d="m4 13 20 16 20-16v-3H4Z"
            fill={paper}
            stroke="#d3c8ab"
            strokeWidth=".8"
          />
          <path
            d="m7 13 17 13 17-13"
            fill="none"
            stroke="#fff"
            strokeWidth="1.4"
          />
        </>
      );
    case "phone":
      return (
        <>
          <path
            d="m12 4 8 10-6 6c3 6 8 11 14 14l6-6 10 8c-1 8-6 11-13 8C17 39 8 30 4 17 1 10 5 5 12 4Z"
            fill={green}
          />
          <path
            d="m11 8 5 6-6 6c4 9 10 15 18 19"
            fill="none"
            stroke="#e2f8ce"
            strokeWidth="1.5"
            opacity=".5"
          />
        </>
      );
    case "home":
      return (
        <>
          <path d="M10 22h28v21H10Z" fill={paper} />
          <path d="M7 25 3 20 24 3l21 17-4 5L24 11Z" fill={green} />
          <path d="M19 28h10v15H19Z" fill={metal} />
          <path d="M13 24h6v6h-6Zm17 0h5v6h-5Z" fill={blue} />
          <path
            d="m7 20 17-14 17 14"
            stroke="#d1ecc4"
            fill="none"
            opacity=".6"
          />
          <circle cx="26" cy="36" r="1" fill={gold} />
        </>
      );
    case "search":
      return (
        <>
          <path
            d="m31 31 12 12"
            stroke="#203e3d"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="m32 31 11 11"
            stroke={gold}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="20" cy="20" r="15" fill={metal} />
          <circle cx="20" cy="20" r="11.5" fill={blue} />
          <path
            d="M12 21a9 9 0 0 1 10-10"
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
            opacity=".75"
            strokeLinecap="round"
          />
        </>
      );
    case "clock":
      return (
        <>
          <circle cx="24" cy="24" r="21" fill={metal} />
          <circle cx="24" cy="24" r="17.5" fill={paper} />
          <path
            d="M24 10v3m14 11h-3M24 38v-3M10 24h3"
            stroke="#76867e"
            strokeWidth="1.5"
          />
          <path
            d="M24 15v10l8 5"
            fill="none"
            stroke="#284c3f"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="2" fill={gold} />
        </>
      );
    case "trophy":
      return (
        <>
          <path
            d="M13 9H5v8c0 7 5 11 12 11m18-19h8v8c0 7-5 11-12 11"
            fill="none"
            stroke={gold}
            strokeWidth="4"
          />
          <path d="M12 5h24v13c0 8-5 13-12 13S12 26 12 18Z" fill={gold} />
          <path d="M24 30v9m-8 2h16" stroke={gold} strokeWidth="5" />
          <path d="M14 40h20v5H14Z" fill={metal} />
          <path
            d="M16 9v10c0 4 1 6 4 8"
            stroke="#fff2bc"
            fill="none"
            strokeWidth="2"
            opacity=".7"
          />
        </>
      );
    case "palette":
      return (
        <>
          <path
            d="M24 4C12 4 3 13 3 25s9 19 20 19c8 0 8-5 5-9-2-3 0-6 4-5 9 3 13-1 13-7C45 11 35 4 24 4Z"
            fill={paper}
          />
          <ellipse cx="32" cy="14" rx="4" ry="5" fill="#274c3e" />
          {[
            [13, 15, red],
            [10, 25, blue],
            [17, 35, green],
            [23, 12, gold],
          ].map(([x, y, c]) => (
            <circle key={String(x)} cx={x} cy={y} r="3.5" fill={String(c)} />
          ))}
        </>
      );
    case "lightbulb":
      return (
        <>
          <path
            d="M14 31C13 24 7 22 8 15a16 16 0 0 1 32 0c1 7-5 9-6 16Z"
            fill={gold}
          />
          <path
            d="m19 20 5 5 5-5m-5 5v8"
            fill="none"
            stroke="#fff4bd"
            strokeWidth="2"
          />
          <path d="M15 32h18v8H15Z" fill={metal} />
          <path d="M19 41h10l-3 4h-4Z" fill={metal} />
          <path
            d="M13 16c0-5 3-8 7-9"
            stroke="#fff"
            strokeWidth="2"
            fill="none"
            opacity=".6"
          />
        </>
      );
    case "shopping-bag":
      return (
        <>
          <path d="m8 15-3 29h38l-3-29Z" fill={green} />
          <path
            d="M16 18V12a8 8 0 0 1 16 0v6"
            fill="none"
            stroke={gold}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="m10 18-2 22h7V18Z" fill="#fff" opacity=".12" />
          <path d="m35 17 3 24h4" fill="none" stroke="#043b2b" opacity=".5" />
        </>
      );
    case "file":
      return (
        <>
          <path
            d="M9 4h22l9 10v30H9Z"
            fill={paper}
            stroke="#c8cdbf"
            strokeWidth=".7"
          />
          <path d="M31 4v11h9" fill={blue} />
          <path
            d="M16 23h17m-17 6h17m-17 6h11"
            stroke="#6d9687"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      );
    case "wallet":
      return (
        <>
          <rect x="4" y="10" width="38" height="31" rx="5" fill={green} />
          <path d="m9 10 25-6 3 6" fill={paper} />
          <rect x="27" y="21" width="18" height="12" rx="3" fill={gold} />
          <circle cx="33" cy="27" r="2" fill={metal} />
          <path
            d="M8 16h29M8 36h17"
            stroke="#b3d7b0"
            strokeDasharray="2 2"
            opacity=".6"
          />
        </>
      );
    case "credit-card":
      return (
        <>
          <rect x="3" y="9" width="42" height="31" rx="5" fill={blue} />
          <path d="M3 16h42v6H3Z" fill={metal} />
          <rect x="9" y="27" width="8" height="6" rx="1" fill={gold} />
          <path d="M23 32h7m3 0h5" stroke="#fff" strokeWidth="2" opacity=".7" />
        </>
      );
    case "laptop":
      return (
        <>
          <rect x="7" y="5" width="34" height="29" rx="3" fill={metal} />
          <rect x="10" y="8" width="28" height="22" rx="1" fill={blue} />
          <path d="M7 33h34l6 8c0 3-4 3-7 3H8c-3 0-7 0-7-3Z" fill={metal} />
          <path d="M10 35h28l3 5H7Z" fill="#8d9c9e" />
          <path d="m12 10 20 0-20 16Z" fill="#fff" opacity=".15" />
        </>
      );
    case "smartphone":
      return (
        <>
          <rect x="11" y="2" width="26" height="44" rx="5" fill={metal} />
          <rect x="14" y="6" width="20" height="34" rx="2" fill={blue} />
          <path
            d="M20 7h8"
            stroke="#1c393d"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="24" cy="43" r="1" fill="#a7b8b6" />
          <path d="m15 11 17-2-17 23Z" fill="#fff" opacity=".15" />
        </>
      );
    case "scale":
      return (
        <>
          <path
            d="M24 7v32m-12 4h24M7 15h34"
            fill="none"
            stroke={gold}
            strokeWidth="3"
          />
          <circle cx="24" cy="8" r="4" fill={gold} />
          <path
            d="m10 16-6 14h12Zm28 0-6 14h12Z"
            fill="none"
            stroke="#9a7843"
            strokeWidth="1.3"
          />
          <path
            d="M2 30h16c-1 10-15 10-16 0Zm28 0h16c-1 10-15 10-16 0Z"
            fill={gold}
          />
          <path d="M13 41h22v4H13Z" fill={metal} />
        </>
      );
    case "flower":
      return (
        <>
          <path d="M24 25v20" stroke="#397b4e" strokeWidth="3" />
          <path d="M24 40C11 41 9 35 8 30c10 0 15 2 16 10Z" fill={green} />
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <ellipse
              key={angle}
              cx="24"
              cy="11"
              rx="6"
              ry="9"
              transform={`rotate(${angle} 24 22)`}
              fill={red}
            />
          ))}
          <circle cx="24" cy="22" r="6" fill={gold} />
        </>
      );
    case "package":
      return (
        <>
          <path d="m4 13 20-9 20 9v26l-20 8-20-8Z" fill={gold} />
          <path
            d="m4 13 20 9 20-9M24 22v25"
            fill="none"
            stroke="#93652c"
            strokeWidth="1"
          />
          <path d="m14 8 20 9v8l-7 3v-9L7 11Z" fill={paper} />
          <path d="m30 35 9-4" stroke="#805f38" strokeWidth="2" />
        </>
      );
    case "coins":
      return (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(0 ${-i * 7})`}>
              <path d="M4 31h25v7c0 7-25 7-25 0Z" fill={gold} />
              <ellipse
                cx="16.5"
                cy="31"
                rx="12.5"
                ry="5"
                fill={gold}
                stroke="#f3da8d"
                strokeWidth="1"
              />
            </g>
          ))}
          <ellipse
            cx="35"
            cy="29"
            rx="10"
            ry="15"
            fill={gold}
            stroke="#f3da8d"
            strokeWidth="1.5"
          />
          <path
            d="M36 20v18m4-15c-8-5-12 5-5 6s7 9-1 6"
            fill="none"
            stroke="#946022"
            strokeWidth="1.5"
          />
        </>
      );
    case "building":
      return (
        <>
          <path d="M7 11 28 4v40H7Z" fill={paper} />
          <path d="M28 17h13v27H28Z" fill={metal} />
          {[13, 22].flatMap((x) =>
            [16, 25, 34].map((y) => (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width="4"
                height="5"
                fill={blue}
              />
            )),
          )}
          <path
            d="M32 23h5m-5 7h5m-5 7h5M4 44h40"
            stroke="#a6bab4"
            strokeWidth="2"
          />
        </>
      );
    case "landmark":
      return (
        <>
          <path d="m3 14 21-11 21 11v4H3Z" fill={paper} />
          <path d="M5 40h38v5H5Z" fill={metal} />
          {[10, 22, 34].map((x) => (
            <path key={x} d={`M${x} 19h5v20h-5Z`} fill={paper} />
          ))}
          <path
            d="m9 13 15-7 15 7"
            fill="none"
            stroke="#c4b590"
            strokeWidth="1.2"
          />
          <path d="M5 18h38" stroke={gold} strokeWidth="2" />
        </>
      );
    case "message":
      return (
        <>
          <path
            d="M24 4C11 4 3 12 3 23c0 6 3 10 7 14L7 45l13-5c15 2 25-6 25-17C45 12 37 4 24 4Z"
            fill={green}
          />
          <path
            d="M10 17c2-5 7-8 13-8"
            fill="none"
            stroke="#d5eac6"
            strokeWidth="1.5"
            opacity=".6"
          />
          {[14, 24, 34].map((x) => (
            <circle key={x} cx={x} cy="23" r="2.5" fill={paper} />
          ))}
        </>
      );
    case "lock":
      return (
        <>
          <path
            d="M13 22V14a11 11 0 0 1 22 0v8"
            fill="none"
            stroke={metal}
            strokeWidth="5"
          />
          <rect x="7" y="20" width="34" height="25" rx="4" fill={gold} />
          <circle cx="24" cy="30" r="3" fill={metal} />
          <path d="M24 31v6" stroke={metal} strokeWidth="3" />
          <path d="M10 24h27" stroke="#fff4cd" strokeWidth="1.5" opacity=".6" />
        </>
      );
    case "bell":
      return (
        <>
          <circle cx="24" cy="40" r="5" fill={metal} />
          <path d="M20 7V5a4 4 0 0 1 8 0v2" fill={metal} />
          <path
            d="M8 35c5-5 4-13 5-18 2-14 20-14 22 0 1 5 0 13 5 18l3 4H5Z"
            fill={gold}
          />
          <path
            d="M17 24c0-9 1-13 6-15"
            fill="none"
            stroke="#fff4c9"
            opacity=".65"
            strokeWidth="2"
          />
          <path d="M9 35h30" stroke="#8b612b" opacity=".4" />
        </>
      );
    case "folder":
      return (
        <>
          <path
            d="M4 10a4 4 0 0 1 4-4h10l5 6h17a4 4 0 0 1 4 4v25H4Z"
            fill={gold}
          />
          <path d="M7 17h32v20H7Z" fill={paper} />
          <path d="M3 21h42l-5 22H6Z" fill={gold} />
          <path d="M7 23h33" stroke="#fff0bb" strokeWidth="1.5" />
        </>
      );
    case "shirt":
      return (
        <>
          <path
            d="m16 5-13 9 6 11 6-3v23h18V22l6 3 6-11-13-9c-2 6-14 6-16 0Z"
            fill={green}
          />
          <path
            d="M16 5c0 11 16 11 16 0"
            fill="none"
            stroke={paper}
            strokeWidth="2"
          />
          <path d="M17 19v22m14-20v20" stroke="#d7edc8" opacity=".25" />
          <path d="m5 14 5 8m28 0 5-8" stroke="#d7edc8" opacity=".6" />
        </>
      );
    case "truck":
      return (
        <>
          <path d="M3 9h27v27H3Z" fill={green} />
          <path d="M30 18h9l7 11v9H30Z" fill={gold} />
          <path d="M33 21h5l5 9H33Z" fill={blue} />
          <path d="M1 35h45v5H1Z" fill={metal} />
          {[12, 37].map((x) => (
            <g key={x}>
              <circle cx={x} cy="39" r="6" fill={metal} />
              <circle cx={x} cy="39" r="3" fill={paper} />
            </g>
          ))}
          <path d="M6 12h21" stroke="#d0e8bd" opacity=".65" />
        </>
      );
    case "gem":
      return (
        <>
          <path d="m12 5-10 13 22 27 22-27L36 5Z" fill={blue} />
          <path
            d="m12 5 5 13L24 5l7 13 5-13M2 18h44M17 18l7 27 7-27"
            fill="none"
            stroke="#e0f6f8"
            strokeWidth="1.2"
          />
          <path d="M2 18h15l7 27Z" fill="#184e77" opacity=".45" />
          <path d="m24 5 7 13h15L36 5Z" fill="#fff" opacity=".25" />
        </>
      );
    case "pencil":
      return (
        <>
          <path d="m8 30 24-26 11 10-24 26-15 5Z" fill={gold} />
          <path d="m8 30 11 10-15 5Z" fill={paper} />
          <path d="m4 45 3-9 6 6Z" fill={metal} />
          <path d="m32 4 3-2c3-2 13 7 11 10l-3 2Z" fill={red} />
          <path d="m12 32 22-23m-17 27 23-23" stroke="#fff0b2" opacity=".65" />
          <path d="m30 6 11 10" stroke={metal} strokeWidth="3" />
        </>
      );
    case "image":
      return (
        <>
          <rect
            x="3"
            y="5"
            width="42"
            height="38"
            rx="3"
            fill={paper}
            stroke="#c3cbbf"
            strokeWidth=".7"
          />
          <path d="M7 9h34v30H7Z" fill={blue} />
          <circle cx="32" cy="17" r="4" fill={gold} />
          <path d="m7 31 11-15 13 23H7Z" fill={green} />
          <path d="m23 39 10-14 8 7v7Z" fill={green} />
        </>
      );
    case "video":
      return (
        <>
          <rect x="3" y="10" width="29" height="30" rx="5" fill={metal} />
          <path d="m32 20 13-8v26l-13-8Z" fill={gold} />
          <circle cx="17" cy="25" r="8" fill={blue} />
          <circle cx="17" cy="25" r="4" fill={metal} />
          <circle cx="24" cy="15" r="1.5" fill={red} />
          <path d="M7 14h10" stroke="#d4e1de" opacity=".5" />
        </>
      );
    case "clipboard":
      return (
        <>
          <rect x="7" y="6" width="34" height="40" rx="3" fill={gold} />
          <path d="M11 11h26v30H11Z" fill={paper} />
          <rect x="16" y="4" width="16" height="10" rx="3" fill={metal} />
          <circle cx="24" cy="5" r="3" fill={metal} />
          <path
            d="M17 22h14m-14 7h14m-14 7h8"
            stroke="#6b9686"
            strokeWidth="2"
          />
        </>
      );
    case "save":
      return (
        <>
          <path d="M5 4h31l7 7v33H5Z" fill={blue} />
          <path d="M12 4h22v15H12Z" fill={metal} />
          <path d="M15 27h20v17H15Z" fill={paper} />
          <path d="M26 7h5v9h-5Z" fill={paper} />
          <path d="M19 32h12m-12 6h12" stroke="#b7c1b8" strokeWidth="1" />
        </>
      );
    case "trash":
      return (
        <>
          <path d="m10 13 3 32h22l3-32Z" fill={metal} />
          <path d="M7 10h34v5H7Z" fill={metal} />
          <path d="M18 10V5h12v5" fill="none" stroke={metal} strokeWidth="3" />
          <path
            d="m17 19 1 20m6-20v20m7-20-1 20"
            stroke="#afc5c1"
            strokeWidth="2"
            opacity=".6"
          />
        </>
      );
    case "compass":
      return (
        <>
          <circle cx="24" cy="24" r="21" fill={gold} />
          <circle cx="24" cy="24" r="17" fill={paper} />
          <path d="M24 9v4m0 22v4M9 24h4m22 0h4" stroke="#789487" />
          <path d="m32 13-5 14-14 8 7-15Z" fill={metal} />
          <path d="m32 13-5 14-7-7Z" fill={red} />
          <circle cx="24" cy="24" r="2" fill={gold} />
        </>
      );
    case "cookie":
      return (
        <>
          <path
            d="M29 5c-3 6 1 12 7 12-2 7 3 10 8 10-1 11-9 18-20 18C12 45 3 36 3 24S12 3 24 3Z"
            fill={gold}
          />
          {[
            [15, 13],
            [11, 27],
            [22, 24],
            [23, 36],
            [34, 32],
            [24, 10],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill="#80522f" />
          ))}
          <path
            d="M8 21c1-7 5-11 10-13"
            fill="none"
            stroke="#fff0bf"
            opacity=".6"
          />
        </>
      );
    case "inbox":
      return (
        <>
          <path d="m9 8-7 23v12h44V31L39 8Z" fill={metal} />
          <path d="M13 6h23v25H13Z" fill={paper} />
          <path d="M18 14h13m-13 7h13" stroke="#93aa9f" strokeWidth="1.5" />
          <path d="M2 29h13l3 7h12l3-7h13v14H2Z" fill={green} />
        </>
      );
    case "chart":
      return (
        <>
          <path d="M7 24h8v19H7Z" fill={green} />
          <path d="M21 15h8v28h-8Z" fill={gold} />
          <path d="M35 5h8v38h-8Z" fill={blue} />
          <path d="M3 45h43" stroke={metal} strokeWidth="2" />
          <path d="M9 27v12m14-21v21M37 8v31" stroke="#fff" opacity=".45" />
        </>
      );
    case "eye":
      return (
        <>
          <path d="M2 24C11 7 37 7 46 24 37 41 11 41 2 24Z" fill={paper} />
          <circle cx="24" cy="24" r="11" fill={green} />
          <circle cx="24" cy="24" r="5" fill={metal} />
          <circle cx="21" cy="20" r="2.5" fill="#fff" opacity=".8" />
          <path
            d="M2 24C11 7 37 7 46 24"
            fill="none"
            stroke={metal}
            strokeWidth="1.5"
          />
        </>
      );
    case "send":
      return (
        <>
          <path
            d="m2 21 44-18-12 42-12-15-11 8V25Z"
            fill={paper}
            stroke="#a0b8b0"
            strokeWidth=".8"
          />
          <path d="m11 25 35-22-24 27-11 8Z" fill={blue} />
          <path d="m22 30 24-27-12 42Z" fill={paper} />
        </>
      );
    default:
      return null;
  }
}
