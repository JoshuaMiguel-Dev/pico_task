import type {
  CatActivity,
  FurnitureId,
  HomeCatProfile,
  RoomId,
  SkyMode,
} from './picoHomeData';

/**
 * Warm 16-Bit Pixel Art Room Backdrops (Stardew / GBA inspired, 320 x 180).
 * Every pixel aligns cleanly on integer coordinates with `shapeRendering="crispEdges"`.
 */
export function RoomBackdrop({
  room,
  sky,
  tick,
}: {
  room: RoomId;
  sky: SkyMode;
  tick: number;
}) {
  const skyColors =
    sky === 'sunset'
      ? { top: '#6D3B5E', mid: '#D96B52', low: '#F4A261', sun: '#FFE599', glow: 'rgba(255, 196, 120, 0.18)' }
      : sky === 'night'
        ? { top: '#131B2E', mid: '#1F2D4A', low: '#2D4063', sun: '#FFF3B0', glow: 'rgba(130, 180, 255, 0.12)' }
        : { top: '#5FA8D3', mid: '#8ECAE6', low: '#CBEBF7', sun: '#FFF3B0', glow: 'rgba(255, 245, 200, 0.2)' };

  const cloudShift = Math.floor(tick / 4) % 44;

  if (room === 'garden') {
    return (
      <g>
        {/* Layered 16-bit Sky */}
        <rect x="0" y="0" width="320" height="42" fill={skyColors.top} />
        <rect x="0" y="42" width="320" height="36" fill={skyColors.mid} />
        <rect x="0" y="78" width="320" height="34" fill={skyColors.low} />

        {/* Sun / Crescent Moon & Stars */}
        {sky === 'night' ? (
          <g>
            <rect x="266" y="16" width="16" height="16" fill="#FFF3B0" />
            <rect x="272" y="14" width="12" height="12" fill={skyColors.top} />
            {[
              [28, 16],
              [74, 24],
              [124, 12],
              [166, 28],
              [216, 16],
              [244, 34],
              [300, 24],
            ].map(([sx, sy], i) => (
              <rect
                key={i}
                x={sx}
                y={sy}
                width={(tick + i) % 6 === 0 ? 3 : 2}
                height={(tick + i) % 6 === 0 ? 3 : 2}
                fill="#FFF8DC"
              />
            ))}
          </g>
        ) : (
          <g>
            <rect x="260" y="16" width="18" height="18" fill={skyColors.sun} />
            <rect x="262" y="14" width="14" height="22" fill={skyColors.sun} />
            {/* Drifting Pixel Clouds */}
            <g transform={`translate(${cloudShift}, 0)`}>
              <rect x="20" y="22" width="32" height="8" fill="#FFF8EE" />
              <rect x="26" y="16" width="18" height="6" fill="#FFF8EE" />
              <rect x="148" y="30" width="28" height="7" fill="#FFF8EE" />
              <rect x="154" y="25" width="14" height="5" fill="#FFF8EE" />
            </g>
          </g>
        )}

        {/* Distant Layered Pixel Hills */}
        <rect x="0" y="96" width="120" height="20" fill={sky === 'night' ? '#1E3A34' : '#528C63'} />
        <rect x="16" y="88" width="84" height="8" fill={sky === 'night' ? '#1E3A34' : '#528C63'} />
        <rect x="150" y="94" width="170" height="22" fill={sky === 'night' ? '#1B352E' : '#437A55'} />
        <rect x="180" y="86" width="108" height="8" fill={sky === 'night' ? '#1B352E' : '#437A55'} />

        {/* Cozy Wooden Picket Fence */}
        <rect x="0" y="114" width="320" height="4" fill="#9C6644" />
        <rect x="0" y="124" width="320" height="4" fill="#7F4F24" />
        {Array.from({ length: 20 }, (_, i) => (
          <g key={i}>
            <rect x={4 + i * 16} y="106" width="10" height="26" fill="#DDB892" />
            <rect x={6 + i * 16} y="103" width="6" height="3" fill="#EDE0D4" />
            <rect x={12 + i * 16} y="106" width="2" height="26" fill="#B08968" />
          </g>
        ))}

        {/* Lush 16-Bit Clover Lawn */}
        <rect x="0" y="132" width="320" height="48" fill={sky === 'night' ? '#1E4631' : '#4E9F5D'} />
        <rect x="0" y="132" width="320" height="5" fill={sky === 'night' ? '#2B5F43' : '#74C67A'} />
        <rect x="0" y="168" width="320" height="12" fill={sky === 'night' ? '#163625' : '#3C824B'} />

        {/* Subtle grass tufts & flowers */}
        {[24, 88, 146, 224, 286].map((gx, i) => (
          <g key={gx}>
            <rect x={gx} y={142 + (i % 2) * 14} width="4" height="2" fill={sky === 'night' ? '#2B5F43' : '#74C67A'} />
            <rect x={gx + 10} y={156 - (i % 2) * 10} width="3" height="3" fill={i % 2 === 0 ? '#FFE599' : '#FFB5C2'} />
          </g>
        ))}

        {/* Animated Fireflies at Night / Butterflies in Day */}
        {sky === 'night' ? (
          <g>
            <rect x={66 + (tick % 8)} y={110 + ((tick >> 1) % 5)} width="3" height="3" fill="#FFE599" />
            <rect x={232 - (tick % 10)} y={118 - ((tick >> 1) % 6)} width="3" height="3" fill="#FFE599" />
          </g>
        ) : (
          <g>
            <rect x={92 + ((tick * 2) % 30)} y={98 + (tick % 4)} width="3" height="2" fill="#FFE599" />
            <rect x={94 + ((tick * 2) % 30)} y={96 + (tick % 4)} width="2" height="2" fill="#FFB5C2" />
          </g>
        )}
      </g>
    );
  }

  if (room === 'bedroom') {
    const wallBase = sky === 'night' ? '#2B3A4A' : sky === 'sunset' ? '#D6B8A6' : '#DCE4D5';
    const wallStripe = sky === 'night' ? '#243140' : sky === 'sunset' ? '#CCA995' : '#D0DBC7';
    return (
      <g>
        {/* Striped Sage / Warm Pastel Wallpaper */}
        <rect x="0" y="0" width="320" height="126" fill={wallBase} />
        {Array.from({ length: 20 }, (_, i) => (
          <rect key={i} x={i * 16} y="0" width="6" height="126" fill={wallStripe} />
        ))}

        {/* Wooden Ceiling Beam */}
        <rect x="0" y="0" width="320" height="10" fill="#6F4518" />
        <rect x="0" y="8" width="320" height="3" fill="#4A2C11" />

        {/* Hanging Warm Fairy Lights */}
        <rect x="16" y="13" width="288" height="1" fill="#4A2C11" />
        {Array.from({ length: 12 }, (_, i) => {
          const lx = 26 + i * 24;
          const ly = 14 + (i % 2) * 3;
          const glow = sky === 'night' || sky === 'sunset';
          return (
            <g key={i}>
              {glow && (
                <rect x={lx - 2} y={ly - 1} width="7" height="7" fill="#FFE599" opacity="0.26" />
              )}
              <rect x={lx} y={ly} width="3" height="4" fill={glow ? '#FFE599' : '#FFF8EE'} />
            </g>
          );
        })}

        {/* Bedroom Window with Curtains */}
        <rect x="128" y="28" width="64" height="52" fill="#583101" />
        <rect x="132" y="32" width="56" height="44" fill={skyColors.mid} />
        <rect x="132" y="32" width="56" height="18" fill={skyColors.top} />
        {sky === 'night' ? (
          <>
            <rect x="172" y="38" width="8" height="8" fill="#FFF3B0" />
            <rect x="144" y="42" width="2" height="2" fill="#FFF8EE" />
            <rect x="158" y="37" width="2" height="2" fill="#FFF8EE" />
          </>
        ) : (
          <rect x={140 + (cloudShift % 20)} y="42" width="16" height="5" fill="#FFF8EE" />
        )}
        {/* Window cross mullions */}
        <rect x="159" y="32" width="3" height="44" fill="#6F4518" />
        <rect x="132" y="53" width="56" height="3" fill="#6F4518" />
        {/* Soft Curtains */}
        <rect x="126" y="26" width="68" height="4" fill="#8C5327" />
        <rect x="128" y="30" width="11" height="52" fill="#F2C6B6" />
        <rect x="136" y="30" width="3" height="52" fill="#DCA493" />
        <rect x="181" y="30" width="11" height="52" fill="#F2C6B6" />
        <rect x="181" y="30" width="3" height="52" fill="#DCA493" />

        {/* Framed Picture on Left Wall */}
        <rect x="44" y="40" width="28" height="22" fill="#6F4518" />
        <rect x="47" y="43" width="22" height="16" fill="#8ECAE6" />
        <rect x="47" y="53" width="22" height="6" fill="#52B788" />
        <rect x="61" y="46" width="4" height="4" fill="#FFE599" />

        {/* Wooden Baseboard */}
        <rect x="0" y="122" width="320" height="8" fill="#8C5327" />
        <rect x="0" y="122" width="320" height="2" fill="#B36F3A" />

        {/* Warm Hardwood Plank Floor */}
        <rect x="0" y="130" width="320" height="50" fill={sky === 'night' ? '#5E3C24' : '#B57B4C'} />
        {[138, 148, 158, 168].map((py, row) => (
          <g key={py}>
            <rect x="0" y={py} width="320" height="1" fill={sky === 'night' ? '#422817' : '#8C5830'} />
            <rect x={44 + row * 28} y={py - 9} width="1" height="9" fill={sky === 'night' ? '#422817' : '#8C5830'} />
            <rect x={164 + row * 22} y={py - 9} width="1" height="9" fill={sky === 'night' ? '#422817' : '#8C5830'} />
          </g>
        ))}

        {/* Soft Sunbeam / Moonlight on Floor */}
        <polygon points="132,130 188,130 212,172 114,172" fill={skyColors.glow} />
      </g>
    );
  }

  // Living Room (default warm Stardew / Adorable Home living room)
  const wallTop = sky === 'night' ? '#36394F' : sky === 'sunset' ? '#EBC7B2' : '#F6E7D4';
  const wainscot = sky === 'night' ? '#4A382B' : '#C88D55';
  const wainscotDark = sky === 'night' ? '#36271D' : '#A56D3B';

  return (
    <g>
      {/* Warm Cream Plaster Wall */}
      <rect x="0" y="0" width="320" height="96" fill={wallTop} />
      {/* Top Crown Molding */}
      <rect x="0" y="0" width="320" height="7" fill="#7F4F24" />
      <rect x="0" y="7" width="320" height="2" fill="#583101" />

      {/* Oak Wainscoting Lower Wall */}
      <rect x="0" y="94" width="320" height="36" fill={wainscot} />
      <rect x="0" y="92" width="320" height="4" fill="#8C5327" />
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={i * 20} y="96" width="2" height="34" fill={wainscotDark} />
      ))}

      {/* Wide Sunlit Living Room Window looking out at the Garden */}
      <rect x="96" y="20" width="128" height="62" fill="#6F4518" />
      <rect x="100" y="24" width="120" height="54" fill={skyColors.mid} />
      <rect x="100" y="24" width="120" height="22" fill={skyColors.top} />
      {/* Distant green trees outside window */}
      <rect x="100" y="64" width="120" height="14" fill={sky === 'night' ? '#1E4631' : '#52B788'} />
      <rect x="110" y="56" width="24" height="10" fill={sky === 'night' ? '#163625' : '#40916C'} />
      <rect x="184" y="54" width="26" height="12" fill={sky === 'night' ? '#163625' : '#40916C'} />
      {sky === 'night' ? (
        <>
          <rect x="196" y="30" width="10" height="10" fill="#FFF3B0" />
          <rect x="118" y="32" width="2" height="2" fill="#FFF8EE" />
          <rect x="148" y="29" width="2" height="2" fill="#FFF8EE" />
          <rect x="172" y="38" width="2" height="2" fill="#FFF8EE" />
        </>
      ) : (
        <rect x={110 + (cloudShift % 32)} y="33" width="24" height="6" fill="#FFF8EE" />
      )}
      {/* Window Mullions & Sill */}
      <rect x="140" y="24" width="3" height="54" fill="#6F4518" />
      <rect x="178" y="24" width="3" height="54" fill="#6F4518" />
      <rect x="100" y="49" width="120" height="3" fill="#6F4518" />
      <rect x="92" y="80" width="136" height="5" fill="#8C5327" />

      {/* Wall Clock on Left + Potted Mini Shelf on Right */}
      <rect x="42" y="32" width="18" height="18" fill="#6F4518" />
      <rect x="45" y="35" width="12" height="12" fill="#FFF8EE" />
      <rect x="50" y="37" width="2" height="5" fill="#2B1E1A" />
      <rect x="51" y="40" width="4" height="2" fill="#C85A32" />

      <rect x="248" y="48" width="36" height="4" fill="#8C5327" />
      <rect x="252" y="38" width="8" height="10" fill="#C85A32" />
      <rect x="250" y="32" width="12" height="6" fill="#40916C" />
      <rect x="266" y="36" width="5" height="12" fill="#4CC9F0" />
      <rect x="272" y="38" width="5" height="10" fill="#E63946" />

      {/* Warm Honey-Oak Hardwood Plank Floor */}
      <rect x="0" y="130" width="320" height="50" fill={sky === 'night' ? '#664328' : '#C98F56'} />
      <rect x="0" y="130" width="320" height="3" fill="#7F4F24" />
      {[140, 150, 160, 170].map((py, row) => (
        <g key={py}>
          <rect x="0" y={py} width="320" height="1" fill={sky === 'night' ? '#4A2F1B' : '#A16B3A'} />
          <rect x={36 + row * 34} y={py - 10} width="1" height="10" fill={sky === 'night' ? '#4A2F1B' : '#A16B3A'} />
          <rect x={156 + row * 28} y={py - 10} width="1" height="10" fill={sky === 'night' ? '#4A2F1B' : '#A16B3A'} />
          <rect x={256 - row * 22} y={py - 10} width="1" height="10" fill={sky === 'night' ? '#4A2F1B' : '#A16B3A'} />
        </g>
      ))}

      {/* Sunbeam / Moonlight Shaft from Window */}
      <polygon points="100,130 220,130 246,174 82,174" fill={skyColors.glow} />
    </g>
  );
}

/**
 * High-detail Warm 16-Bit Pixel Art Furniture Sprites.
 * Anchored so `(x, y)` is the bottom-center resting on the floor!
 */
export function FurnitureSprite({
  id,
  x,
  y,
  sky,
  tick,
}: {
  id: FurnitureId;
  x: number;
  y: number;
  sky: SkyMode;
  tick: number;
}) {
  if (id === 'empty') return null;
  const isNight = sky === 'night' || sky === 'sunset';

  return (
    <g transform={`translate(${x}, ${y})`}>
      {id === 'cozy_rug' && (
        <g>
          <rect x="-56" y="-8" width="112" height="16" fill="#9E3B33" />
          <rect x="-52" y="-6" width="104" height="12" fill="#C85A32" />
          <rect x="-44" y="-4" width="88" height="8" fill="#F2D0A4" />
          <rect x="-36" y="-2" width="72" height="4" fill="#E07A5F" />
          {/* Fringe edges */}
          <rect x="-60" y="-6" width="4" height="2" fill="#FFF8EE" />
          <rect x="-60" y="-1" width="4" height="2" fill="#FFF8EE" />
          <rect x="-60" y="4" width="4" height="2" fill="#FFF8EE" />
          <rect x="56" y="-6" width="4" height="2" fill="#FFF8EE" />
          <rect x="56" y="-1" width="4" height="2" fill="#FFF8EE" />
          <rect x="56" y="4" width="4" height="2" fill="#FFF8EE" />
        </g>
      )}

      {id === 'round_rug' && (
        <g>
          <rect x="-40" y="-8" width="80" height="16" fill="#40916C" />
          <rect x="-46" y="-5" width="92" height="10" fill="#40916C" />
          <rect x="-34" y="-5" width="68" height="10" fill="#74C69D" />
          <rect x="-22" y="-3" width="44" height="6" fill="#FFF5E4" />
        </g>
      )}

      {id === 'picnic_mat' && (
        <g>
          <rect x="-48" y="-9" width="96" height="18" fill="#FFF5E4" />
          {[-48, -32, -16, 0, 16, 32].map((rx) => (
            <g key={rx}>
              <rect x={rx} y="-9" width="8" height="18" fill="#E63946" opacity="0.7" />
              <rect x={rx} y="-3" width="16" height="6" fill="#E63946" opacity="0.55" />
            </g>
          ))}
          {/* Picnic basket on corner */}
          <rect x="26" y="-15" width="14" height="9" fill="#B07D48" />
          <rect x="28" y="-19" width="10" height="4" fill="none" stroke="#6F4518" strokeWidth="2" />
        </g>
      )}

      {id === 'stone_path' && (
        <g>
          {[-44, -22, 0, 22, 42].map((sx, i) => (
            <g key={sx}>
              <rect x={sx - 8} y={-4 + (i % 2) * 3} width="16" height="8" fill="#ADB5BD" />
              <rect x={sx - 6} y={-3 + (i % 2) * 3} width="12" height="5" fill="#DEE2E6" />
            </g>
          ))}
        </g>
      )}

      {id === 'sofa' && (
        <g>
          {/* Shadow */}
          <rect x="-32" y="-2" width="64" height="5" fill="rgba(43,30,26,0.22)" />
          {/* Wooden feet */}
          <rect x="-26" y="-5" width="5" height="5" fill="#583101" />
          <rect x="21" y="-5" width="5" height="5" fill="#583101" />
          {/* Plush Sage/Teal Backrest */}
          <rect x="-28" y="-34" width="56" height="22" fill="#2B1E1A" />
          <rect x="-26" y="-32" width="52" height="18" fill="#52796F" />
          <rect x="-24" y="-30" width="22" height="14" fill="#6B9080" />
          <rect x="2" y="-30" width="22" height="14" fill="#6B9080" />
          {/* Seat cushions */}
          <rect x="-28" y="-18" width="56" height="14" fill="#2B1E1A" />
          <rect x="-26" y="-16" width="52" height="10" fill="#84A98C" />
          <rect x="-1" y="-16" width="2" height="10" fill="#354F52" />
          {/* Rolled Armrests */}
          <rect x="-32" y="-24" width="8" height="20" fill="#2B1E1A" />
          <rect x="-30" y="-22" width="5" height="16" fill="#52796F" />
          <rect x="24" y="-24" width="8" height="20" fill="#2B1E1A" />
          <rect x="25" y="-22" width="5" height="16" fill="#52796F" />
          {/* Cozy Throw Pillow */}
          <rect x="11" y="-26" width="11" height="10" fill="#2B1E1A" />
          <rect x="12" y="-25" width="9" height="8" fill="#F4A261" />
          <rect x="14" y="-23" width="5" height="4" fill="#FFE599" />
        </g>
      )}

      {id === 'cat_tree' && (
        <g>
          <rect x="-20" y="-2" width="40" height="5" fill="rgba(43,30,26,0.22)" />
          {/* Base platform */}
          <rect x="-20" y="-8" width="40" height="8" fill="#2B1E1A" />
          <rect x="-18" y="-6" width="36" height="4" fill="#DDB892" />
          {/* Sisal scratching posts */}
          <rect x="-11" y="-34" width="7" height="28" fill="#B08968" />
          <rect x="5" y="-50" width="7" height="44" fill="#B08968" />
          {[-30, -24, -18, -12].map((sy) => (
            <g key={sy}>
              <rect x="-11" y={sy} width="7" height="1" fill="#7F5539" />
              <rect x="5" y={sy - 14} width="7" height="1" fill="#7F5539" />
            </g>
          ))}
          {/* Mid perch + dangling toy */}
          <rect x="-20" y="-36" width="26" height="6" fill="#2B1E1A" />
          <rect x="-18" y="-34" width="22" height="3" fill="#EDE0D4" />
          <rect x="-16" y="-30" width="1" height="8" fill="#7F5539" />
          <rect x="-18" y="-22" width="5" height="5" fill="#FF77A8" />
          {/* Top Condo Perch */}
          <rect x="-10" y="-56" width="32" height="8" fill="#2B1E1A" />
          <rect x="-8" y="-54" width="28" height="4" fill="#EDE0D4" />
          <rect x="-6" y="-58" width="24" height="4" fill="#E6CCB2" />
        </g>
      )}

      {id === 'fireplace' && (
        <g>
          <rect x="-26" y="-2" width="52" height="5" fill="rgba(43,30,26,0.22)" />
          {/* Chimney */}
          <rect x="-14" y="-66" width="28" height="24" fill="#2B1E1A" />
          <rect x="-12" y="-64" width="24" height="22" fill="#9E5A40" />
          {/* Brick hearth body */}
          <rect x="-24" y="-44" width="48" height="44" fill="#2B1E1A" />
          <rect x="-22" y="-42" width="44" height="40" fill="#B5654D" />
          {/* Brick texture accents */}
          <rect x="-20" y="-38" width="8" height="4" fill="#9E5A40" />
          <rect x="10" y="-34" width="8" height="4" fill="#9E5A40" />
          {/* Wood Mantle */}
          <rect x="-27" y="-46" width="54" height="6" fill="#2B1E1A" />
          <rect x="-25" y="-44" width="50" height="3" fill="#8C5327" />
          {/* Mini framed photo & candle on mantle */}
          <rect x="-16" y="-55" width="10" height="9" fill="#FFF8EE" stroke="#583101" strokeWidth="1" />
          <rect x="12" y="-52" width="4" height="6" fill="#FFF8EE" />
          <rect x="13" y="-55" width="2" height="3" fill="#FFE599" />
          {/* Stockings */}
          <rect x="-16" y="-40" width="5" height="9" fill="#E63946" />
          <rect x="-16" y="-40" width="5" height="2" fill="#FFF8EE" />
          <rect x="11" y="-40" width="5" height="9" fill="#2D6A4F" />
          <rect x="11" y="-40" width="5" height="2" fill="#FFF8EE" />
          {/* Firebox + flickering pixel fire */}
          <rect x="-11" y="-24" width="22" height="22" fill="#1B1B24" />
          <rect x="-8" y="-7" width="16" height="4" fill="#583101" />
          <rect x="-6" y={-17 - (tick % 2)} width="12" height={11 + (tick % 2)} fill="#F77F00" />
          <rect x="-4" y={-14 - ((tick + 1) % 2)} width="8" height={8 + ((tick + 1) % 2)} fill="#FCBF49" />
          <rect x="-2" y="-11" width="4" height="5" fill="#FFF3B0" />
          {isNight && (
            <rect x="-18" y="-28" width="36" height="32" fill="#FFA300" opacity="0.14" />
          )}
        </g>
      )}

      {id === 'xmas_tree' && (
        <g>
          <rect x="-22" y="-2" width="44" height="5" fill="rgba(43,30,26,0.22)" />
          {/* Trunk & Red Tree Skirt */}
          <rect x="-14" y="-5" width="28" height="5" fill="#C1121F" />
          <rect x="-4" y="-13" width="8" height="9" fill="#6F4518" />
          {/* 3 Lush Pine Tiers */}
          <rect x="-22" y="-25" width="44" height="14" fill="#1B4332" />
          <rect x="-20" y="-24" width="40" height="11" fill="#2D6A4F" />
          <rect x="-17" y="-39" width="34" height="15" fill="#1B4332" />
          <rect x="-15" y="-38" width="30" height="12" fill="#2D6A4F" />
          <rect x="-11" y="-52" width="22" height="14" fill="#1B4332" />
          <rect x="-9" y="-51" width="18" height="11" fill="#40916C" />
          <rect x="-5" y="-60" width="10" height="9" fill="#40916C" />
          {/* Twinkling Garland & Ornaments */}
          <rect x="-14" y="-20" width="4" height="4" fill={tick % 2 === 0 ? '#E63946' : '#FFE599'} />
          <rect x="8" y="-19" width="4" height="4" fill="#4CC9F0" />
          <rect x="-2" y="-16" width="4" height="4" fill="#FFE599" />
          <rect x="-9" y="-33" width="4" height="4" fill="#FFE599" />
          <rect x="5" y="-32" width="4" height="4" fill={tick % 2 === 0 ? '#FFE599' : '#E63946'} />
          <rect x="-3" y="-46" width="4" height="4" fill="#FF77A8" />
          {/* Golden Star Topper */}
          <rect x="-4" y="-67" width="8" height="8" fill="#FCBF49" />
          <rect x="-2" y="-69" width="4" height="12" fill="#FFE599" />
          <rect x="-6" y="-65" width="12" height="4" fill="#FFE599" />
        </g>
      )}

      {id === 'bookshelf' && (
        <g>
          <rect x="-20" y="-2" width="40" height="5" fill="rgba(43,30,26,0.22)" />
          <rect x="-19" y="-52" width="38" height="52" fill="#2B1E1A" />
          <rect x="-17" y="-50" width="34" height="48" fill="#8C5327" />
          {/* 3 recessed shelves */}
          {[-46, -31, -16].map((sy) => (
            <rect key={sy} x="-14" y={sy} width="28" height="11" fill="#583101" />
          ))}
          {/* Colorful books */}
          <rect x="-13" y="-44" width="4" height="9" fill="#E63946" />
          <rect x="-8" y="-43" width="4" height="8" fill="#4CC9F0" />
          <rect x="-3" y="-45" width="5" height="10" fill="#FFE599" />
          <rect x="4" y="-42" width="4" height="7" fill="#52B788" />
          <rect x="-12" y="-29" width="5" height="9" fill="#F4A261" />
          <rect x="-6" y="-28" width="4" height="8" fill="#E76F51" />
          <rect x="2" y="-29" width="9" height="9" fill="#EDE0D4" />
          <rect x="-12" y="-14" width="10" height="9" fill="#DDB892" />
          <rect x="2" y="-13" width="5" height="8" fill="#457B9D" />
          <rect x="8" y="-14" width="4" height="9" fill="#E63946" />
        </g>
      )}

      {id === 'tv_console' && (
        <g>
          <rect x="-24" y="-2" width="48" height="5" fill="rgba(43,30,26,0.22)" />
          {/* Wooden Console */}
          <rect x="-23" y="-18" width="46" height="18" fill="#2B1E1A" />
          <rect x="-21" y="-16" width="42" height="14" fill="#B07D48" />
          <rect x="-18" y="-13" width="16" height="8" fill="#7F4F24" />
          <rect x="2" y="-13" width="16" height="8" fill="#7F4F24" />
          {/* Retro CRT TV */}
          <rect x="-16" y="-42" width="32" height="24" fill="#2B1E1A" />
          <rect x="-14" y="-40" width="28" height="20" fill="#6C757D" />
          <rect x="-11" y="-37" width="18" height="14" fill={isNight ? '#4CC9F0' : '#8ECAE6'} />
          {/* Cute animated pixel fish on TV screen */}
          <rect x={-7 + (tick % 6)} y="-31" width="5" height="3" fill="#F4A261" />
          <rect x="9" y="-36" width="3" height="3" fill="#DEE2E6" />
          <rect x="9" y="-31" width="3" height="3" fill="#DEE2E6" />
          {/* Antennas */}
          <rect x="-4" y="-48" width="2" height="6" fill="#2B1E1A" />
          <rect x="3" y="-48" width="2" height="6" fill="#2B1E1A" />
        </g>
      )}

      {id === 'food_bowl' && (
        <g>
          <rect x="-14" y="-2" width="28" height="4" fill="rgba(43,30,26,0.2)" />
          {/* Placemat */}
          <rect x="-15" y="-4" width="30" height="5" fill="#F2D0A4" />
          {/* Food bowl + kibble */}
          <rect x="-12" y="-10" width="12" height="7" fill="#2B1E1A" />
          <rect x="-11" y="-9" width="10" height="5" fill="#E63946" />
          <rect x="-10" y="-12" width="8" height="3" fill="#8C5327" />
          {/* Water bowl */}
          <rect x="2" y="-10" width="11" height="7" fill="#2B1E1A" />
          <rect x="3" y="-9" width="9" height="5" fill="#4CC9F0" />
          <rect x="4" y="-10" width="7" height="2" fill="#CAF0F8" />
        </g>
      )}

      {id === 'plant' && (
        <g>
          <rect x="-13" y="-2" width="26" height="4" fill="rgba(43,30,26,0.2)" />
          {/* Terracotta Pot */}
          <rect x="-10" y="-14" width="20" height="14" fill="#2B1E1A" />
          <rect x="-8" y="-12" width="16" height="10" fill="#C85A32" />
          <rect x="-11" y="-16" width="22" height="4" fill="#E07A5F" />
          {/* Lush Monstera Leaves */}
          <rect x="-3" y="-30" width="6" height="14" fill="#2D6A4F" />
          <rect x="-16" y="-34" width="14" height="12" fill="#2D6A4F" />
          <rect x="-14" y="-32" width="10" height="8" fill="#52B788" />
          <rect x="2" y="-36" width="14" height="12" fill="#2D6A4F" />
          <rect x="4" y="-34" width="10" height="8" fill="#52B788" />
          <rect x="-8" y="-44" width="16" height="12" fill="#40916C" />
          <rect x="-6" y="-42" width="12" height="8" fill="#74C69D" />
        </g>
      )}

      {id === 'gifts' && (
        <g>
          <rect x="-18" y="-2" width="36" height="4" fill="rgba(43,30,26,0.2)" />
          {/* Red gift */}
          <rect x="-16" y="-16" width="16" height="16" fill="#2B1E1A" />
          <rect x="-14" y="-14" width="12" height="12" fill="#E63946" />
          <rect x="-9" y="-14" width="3" height="12" fill="#FFE599" />
          <rect x="-14" y="-9" width="12" height="3" fill="#FFE599" />
          {/* Blue gift */}
          <rect x="0" y="-13" width="16" height="13" fill="#2B1E1A" />
          <rect x="2" y="-11" width="12" height="9" fill="#4CC9F0" />
          <rect x="6" y="-11" width="3" height="9" fill="#FFF8EE" />
          {/* Green gift on top */}
          <rect x="-7" y="-25" width="14" height="11" fill="#2B1E1A" />
          <rect x="-5" y="-23" width="10" height="7" fill="#52B788" />
          <rect x="-1" y="-23" width="2" height="7" fill="#E63946" />
        </g>
      )}

      {id === 'lamp' && (
        <g>
          <rect x="-10" y="-2" width="20" height="4" fill="rgba(43,30,26,0.2)" />
          <rect x="-8" y="-4" width="16" height="4" fill="#583101" />
          <rect x="-2" y="-42" width="4" height="38" fill="#8C5327" />
          {isNight && (
            <polygon points="-14,-38 14,-38 26,0 -26,0" fill="#FFE599" opacity="0.16" />
          )}
          <rect x="-14" y="-54" width="28" height="14" fill="#2B1E1A" />
          <rect x="-12" y="-52" width="24" height="10" fill={isNight ? '#FFE599' : '#F2D0A4'} />
          <rect x="-10" y="-50" width="20" height="6" fill="#FFF8EE" />
        </g>
      )}

      {id === 'cozy_bed' && (
        <g>
          <rect x="-34" y="-2" width="68" height="5" fill="rgba(43,30,26,0.22)" />
          {/* Oak Headboard */}
          <rect x="-34" y="-38" width="12" height="38" fill="#2B1E1A" />
          <rect x="-32" y="-36" width="8" height="34" fill="#8C5327" />
          {/* Mattress & Soft Quilt */}
          <rect x="-24" y="-22" width="58" height="22" fill="#2B1E1A" />
          <rect x="-22" y="-20" width="54" height="14" fill="#FFF8EE" />
          {/* Cozy Blue-Sage Quilt Blanket */}
          <rect x="-6" y="-20" width="38" height="16" fill="#457B9D" />
          <rect x="-6" y="-12" width="38" height="4" fill="#A8DADC" />
          {/* Wooden bedframe bottom */}
          <rect x="-24" y="-8" width="58" height="6" fill="#6F4518" />
          {/* Fluffy Pillow */}
          <rect x="-22" y="-27" width="16" height="9" fill="#2B1E1A" />
          <rect x="-20" y="-25" width="12" height="5" fill="#FFF8EE" />
        </g>
      )}

      {id === 'pc_desk' && (
        <g>
          <rect x="-26" y="-2" width="52" height="5" fill="rgba(43,30,26,0.22)" />
          {/* Oak Desk Legs & Drawer */}
          <rect x="-24" y="-24" width="6" height="24" fill="#6F4518" />
          <rect x="8" y="-24" width="16" height="24" fill="#6F4518" />
          <rect x="10" y="-20" width="12" height="6" fill="#B07D48" />
          <rect x="10" y="-11" width="12" height="6" fill="#B07D48" />
          {/* Tabletop */}
          <rect x="-26" y="-27" width="52" height="5" fill="#2B1E1A" />
          <rect x="-24" y="-26" width="48" height="3" fill="#DDB892" />
          {/* Glowing Monitor */}
          <rect x="-12" y="-46" width="22" height="16" fill="#2B1E1A" />
          <rect x="-10" y="-44" width="18" height="12" fill={isNight ? '#4CC9F0' : '#8ECAE6'} />
          <rect x="-7" y="-41" width="8" height="2" fill="#FFF8EE" />
          <rect x="-7" y="-37" width="12" height="2" fill="#FFE599" />
          <rect x="-3" y="-30" width="4" height="4" fill="#495057" />
          {/* Little Mug */}
          <rect x="13" y="-33" width="5" height="6" fill="#E63946" />
        </g>
      )}

      {id === 'dresser' && (
        <g>
          <rect x="-20" y="-2" width="40" height="4" fill="rgba(43,30,26,0.22)" />
          <rect x="-19" y="-32" width="38" height="32" fill="#2B1E1A" />
          <rect x="-17" y="-30" width="34" height="28" fill="#B07D48" />
          {[-27, -18, -9].map((dy) => (
            <g key={dy}>
              <rect x="-14" y={dy} width="28" height="7" fill="#DDB892" />
              <rect x="-3" y={dy + 2} width="6" height="2" fill="#583101" />
            </g>
          ))}
        </g>
      )}

      {id === 'beanbag' && (
        <g>
          <rect x="-18" y="-2" width="36" height="4" fill="rgba(43,30,26,0.2)" />
          <rect x="-18" y="-14" width="36" height="14" fill="#2B1E1A" />
          <rect x="-15" y="-20" width="30" height="10" fill="#2B1E1A" />
          <rect x="-16" y="-13" width="32" height="11" fill="#F4A261" />
          <rect x="-13" y="-18" width="26" height="8" fill="#F6BD60" />
        </g>
      )}

      {id === 'garden_bench' && (
        <g>
          <rect x="-30" y="-2" width="60" height="5" fill="rgba(27,67,50,0.32)" />
          {/* Iron Legs */}
          <rect x="-24" y="-16" width="4" height="16" fill="#2B2D42" />
          <rect x="20" y="-16" width="4" height="16" fill="#2B2D42" />
          {/* Wooden Slats Back & Seat */}
          <rect x="-28" y="-30" width="56" height="6" fill="#8C5327" />
          <rect x="-28" y="-22" width="56" height="6" fill="#B07D48" />
          <rect x="-30" y="-15" width="60" height="5" fill="#DDB892" />
          <rect x="-30" y="-11" width="60" height="2" fill="#6F4518" />
        </g>
      )}

      {id === 'koi_pond' && (
        <g>
          {/* Stone rim */}
          <rect x="-28" y="-14" width="56" height="16" fill="#6C757D" />
          <rect x="-32" y="-10" width="64" height="10" fill="#ADB5BD" />
          {/* Shimmering Pond Water */}
          <rect x="-24" y="-11" width="48" height="11" fill={isNight ? '#1D3557' : '#4CC9F0'} />
          <rect x="-20" y="-9" width="40" height="7" fill={isNight ? '#2B4C7E' : '#8ECAE6'} />
          {/* Swimming Koi Fish + Lily Pad */}
          <rect x={-14 + (tick % 18)} y="-7" width="6" height="3" fill="#F77F00" />
          <rect x={10 - (tick % 14)} y="-5" width="5" height="2" fill="#FFF8EE" />
          <rect x="12" y="-10" width="7" height="4" fill="#40916C" />
          <rect x="15" y="-12" width="3" height="3" fill="#FF77A8" />
        </g>
      )}

      {id === 'flower_bed' && (
        <g>
          <rect x="-24" y="-8" width="48" height="8" fill="#6F4518" />
          <rect x="-22" y="-10" width="44" height="4" fill="#583101" />
          {[-16, -6, 4, 14].map((fx, i) => (
            <g key={fx}>
              <rect x={fx} y="-20" width="2" height="11" fill="#2D6A4F" />
              <rect
                x={fx - 2}
                y="-24"
                width="6"
                height="6"
                fill={['#E63946', '#FFE599', '#FF77A8', '#A8DADC'][i]}
              />
              <rect x={fx} y="-22" width="2" height="2" fill="#FFF8EE" />
            </g>
          ))}
        </g>
      )}

      {id === 'cat_house' && (
        <g>
          <rect x="-20" y="-2" width="40" height="5" fill="rgba(27,67,50,0.32)" />
          {/* Wooden Walls */}
          <rect x="-18" y="-24" width="36" height="24" fill="#2B1E1A" />
          <rect x="-16" y="-22" width="32" height="20" fill="#DDB892" />
          {/* Cozy Entrance */}
          <rect x="-7" y="-15" width="14" height="15" fill="#2B1E1A" />
          {/* Red Sloped Roof */}
          <rect x="-22" y="-28" width="44" height="6" fill="#C1121F" />
          <rect x="-16" y="-33" width="32" height="5" fill="#E63946" />
          <rect x="-10" y="-37" width="20" height="4" fill="#E63946" />
        </g>
      )}
    </g>
  );
}

const CAT_SPRITE_PALETTES: Record<
  HomeCatProfile['variant'],
  { fur: string; shade: string; belly: string; spot?: string }
> = {
  gray: { fur: '#8D99AE', shade: '#5C677D', belly: '#EDF2F4' },
  ginger: { fur: '#F4A261', shade: '#E76F51', belly: '#FFF3E2' },
  tuxedo: { fur: '#2B2D42', shade: '#1A1B29', belly: '#FFF8EE' },
  cream: { fur: '#FFF1E0', shade: '#B08968', belly: '#FFFFFF' },
  calico: { fur: '#FFF8EE', shade: '#DDA15E', belly: '#FFFFFF', spot: '#2B2D42' },
};

/**
 * Animated 16-Bit Pixel Cat that walks, blinks, naps (with zZz), climbs furniture,
 * eats from bowls, and pops hearts when petted!
 */
export function AnimatedHomeCat({
  profile,
  x,
  y,
  facing,
  activity,
  tick,
  isHeartBurst,
  onPet,
}: {
  profile: HomeCatProfile;
  x: number;
  y: number;
  facing: 1 | -1;
  activity: CatActivity;
  tick: number;
  isHeartBurst: boolean;
  onPet: () => void;
}) {
  const pal = CAT_SPRITE_PALETTES[profile.variant];
  const walkPhase = tick % 2;
  const isBlinking = tick % 18 === 0;
  const tailOffset = tick % 4 < 2 ? 0 : 2;

  return (
    <g
      transform={`translate(${Math.round(x)}, ${Math.round(y)})`}
      className="cursor-pointer"
      onClick={(e) => {
        e.stopPropagation();
        onPet();
      }}
    >
      {/* Invisible generous tap hitbox */}
      <rect x="-16" y="-26" width="32" height="30" fill="transparent" />

      {/* Ground shadow */}
      <rect x="-10" y="-2" width="20" height="4" fill="rgba(43,30,26,0.22)" />

      {activity === 'napping' ? (
        /* Curled-up sleeping loaf pose + floating zZz */
        <g>
          <rect x="-10" y="-11" width="20" height="10" fill="#2B1E1A" />
          <rect x="-9" y="-10" width="18" height="8" fill={pal.fur} />
          {pal.spot && <rect x="-5" y="-10" width="6" height="5" fill={pal.spot} />}
          {/* Curled tail */}
          <rect x="-11" y="-6" width="6" height="3" fill={pal.shade} />
          {/* Little ears */}
          <rect x="4" y="-13" width="3" height="3" fill={pal.fur} />
          <rect x="8" y="-13" width="3" height="3" fill={pal.fur} />
          {/* Closed sleepy eyes */}
          <rect x="5" y="-7" width="3" height="1" fill="#2B1E1A" />
          {/* Animated floating zZz */}
          <text
            x={8 + (tick % 3)}
            y={-15 - (tick % 4)}
            fill="#FFF8EE"
            stroke="#2B1E1A"
            strokeWidth="0.6"
            fontSize="7"
            fontFamily="monospace"
            fontWeight="bold"
          >
            z
          </text>
        </g>
      ) : (
        /* Standing / Walking / Climbing / Eating Sprite */
        <g transform={`scale(${facing}, 1)`}>
          {/* Animated wagging tail */}
          <rect x="-13" y={-14 + tailOffset} width="4" height="8" fill="#2B1E1A" />
          <rect x="-12" y={-13 + tailOffset} width="2" height="6" fill={pal.shade} />

          {/* Body */}
          <rect x="-9" y="-12" width="16" height="10" fill="#2B1E1A" />
          <rect x="-8" y="-11" width="14" height="8" fill={pal.fur} />
          <rect x="-4" y="-7" width="8" height="4" fill={pal.belly} />
          {pal.spot && <rect x="-7" y="-11" width="5" height="4" fill={pal.spot} />}

          {/* Paws (animated stride when walking) */}
          <rect x={-7 + (activity === 'walking' ? walkPhase * 2 : 0)} y="-3" width="4" height="3" fill={pal.belly} stroke="#2B1E1A" strokeWidth="0.8" />
          <rect x={2 - (activity === 'walking' ? walkPhase * 2 : 0)} y="-3" width="4" height="3" fill={pal.belly} stroke="#2B1E1A" strokeWidth="0.8" />

          {/* Collar */}
          <rect x="2" y="-12" width="6" height="2" fill={profile.collarColor} />

          {/* Head (dips down when eating) */}
          <g transform={`translate(${activity === 'eating' ? 3 : 0}, ${activity === 'eating' ? 4 : 0})`}>
            <rect x="0" y="-21" width="12" height="10" fill="#2B1E1A" />
            <rect x="1" y="-20" width="10" height="8" fill={pal.fur} />
            {/* Pointy Ears + Pink Inner */}
            <rect x="1" y="-24" width="3" height="3" fill="#2B1E1A" />
            <rect x="2" y="-23" width="2" height="2" fill="#FF77A8" />
            <rect x="8" y="-24" width="3" height="3" fill="#2B1E1A" />
            <rect x="8" y="-23" width="2" height="2" fill="#FF77A8" />
            {/* Eyes & Pink Nose */}
            {isBlinking || isHeartBurst ? (
              <>
                <rect x="4" y="-16" width="2" height="1" fill="#2B1E1A" />
                <rect x="8" y="-16" width="2" height="1" fill="#2B1E1A" />
              </>
            ) : (
              <>
                <rect x="4" y="-17" width="2" height="2" fill="#2B1E1A" />
                <rect x="4" y="-17" width="1" height="1" fill="#FFFFFF" />
                <rect x="8" y="-17" width="2" height="2" fill="#2B1E1A" />
                <rect x="8" y="-17" width="1" height="1" fill="#FFFFFF" />
              </>
            )}
            <rect x="6" y="-15" width="2" height="1" fill="#FF77A8" />
          </g>
        </g>
      )}

      {/* Floating Pixel Heart Burst when petted */}
      {isHeartBurst && (
        <g transform="translate(0, -28)">
          <rect x="-3" y="-3" width="2" height="2" fill="#E63946" />
          <rect x="1" y="-3" width="2" height="2" fill="#E63946" />
          <rect x="-4" y="-1" width="8" height="2" fill="#E63946" />
          <rect x="-2" y="1" width="4" height="2" fill="#E63946" />
          <rect x="-1" y="3" width="2" height="1" fill="#E63946" />
        </g>
      )}
    </g>
  );
}
