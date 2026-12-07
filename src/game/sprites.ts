import {
  CentralSkin,
  Coalition1812Skin,
  EntenteSkin,
  French1812Skin,
  Team,
  UnitSkin,
  UnitState,
  UnitType,
} from './types';

type WwiSkin = CentralSkin | EntenteSkin;
type NapoleonicSkin = Coalition1812Skin | French1812Skin;

interface TeamPalette {
  coat: string;
  coatLight: string;
  coatDark: string;
  helmet: string;
  helmetRim: string;
  accent: string;
  stripe: string;
  hull: string;
  hullLight: string;
  hullDark: string;
  skin: string;
}

const SKIN_PALETTES: Record<WwiSkin, TeamPalette> = {
  // Central Powers Default: Imperial German black uniform + Pickelhaube
  germany: {
    coat: '#1E2025',
    coatLight: '#383D46',
    coatDark: '#101215',
    helmet: '#17191D',
    helmetRim: '#D8B14A',
    accent: '#E8C152',
    stripe: '#C93636',
    hull: '#34373C',
    hullLight: '#4D5259',
    hullDark: '#1E2024',
    skin: '#EBC2A0',
  },
  // Central Powers: Kingdom of Bulgaria olive-brown wool, emerald trim, gold coat of arms
  bulgaria: {
    coat: '#4F4938',
    coatLight: '#6B634C',
    coatDark: '#353024',
    helmet: '#4A4534',
    helmetRim: '#1E6F43',
    accent: '#E3B947',
    stripe: '#1E824C',
    hull: '#4B4A3E',
    hullLight: '#676555',
    hullDark: '#2E2D24',
    skin: '#EBC2A0',
  },
  // Central Powers: Austro-Hungarian Empire Hechtgrau (pike-grey) uniforms + Feldkappe + Red-White-Red
  austria: {
    coat: '#6E757B',
    coatLight: '#8E969E',
    coatDark: '#474D53',
    helmet: '#5E656C',
    helmetRim: '#B92B2B',
    accent: '#E6C255',
    stripe: '#C83232',
    hull: '#63696F',
    hullLight: '#828991',
    hullDark: '#3D4247',
    skin: '#EBC2A0',
  },
  // Entente Default: French blue uniform + red képi cap
  france: {
    coat: '#2F68BD',
    coatLight: '#5890E4',
    coatDark: '#1B407A',
    helmet: '#DC2626',
    helmetRim: '#1B2D52',
    accent: '#E4C05A',
    stripe: '#3272D4',
    hull: '#435F7C',
    hullLight: '#5E80A3',
    hullDark: '#2A3E53',
    skin: '#EBC2A0',
  },
  // Entente: British Expeditionary Force khaki theme + Brodie helmet + Union Jack
  britain: {
    coat: '#7E704A',
    coatLight: '#9C8B5E',
    coatDark: '#594E32',
    helmet: '#645E43',
    helmetRim: '#3D3927',
    accent: '#E2B852',
    stripe: '#C93232',
    hull: '#6E6548',
    hullLight: '#8B805D',
    hullDark: '#4A4430',
    skin: '#EBC2A0',
  },
  // Entente: Kingdom of Italy light-blue uniforms + feathered Adrian helmet + Green-White-Red
  italy: {
    coat: '#6CA4D6',
    coatLight: '#95C6F0',
    coatDark: '#4373A1',
    helmet: '#5D95C7',
    helmetRim: '#3E6F9E',
    accent: '#E8C65E',
    stripe: '#1D8A4E',
    hull: '#689BC9',
    hullLight: '#8EBCE4',
    hullDark: '#416B92',
    skin: '#EBC2A0',
  },
};

function resolveSkin(team: Team, skin?: UnitSkin): WwiSkin {
  if (team === 'red') {
    if (skin === 'bulgaria' || skin === 'austria') return skin;
    return 'germany';
  }
  if (skin === 'britain' || skin === 'italy') return skin;
  return 'france';
}

interface NapoleonicPalette {
  coat: string;
  coatLight: string;
  coatDark: string;
  trim: string;
  plastron?: string;
  plume: string;
  plumeBase?: string;
  shakoBand: string;
  shakoPlate: string;
  isCzapka?: boolean;
  czapkaTop?: string;
  breeches: string;
  breechesDark: string;
  belts: string;
  carriageWood: string;
  carriageLight: string;
  carriageDark: string;
  carriageStripe?: string;
  horseBody: string;
  horseLight: string;
  horseDark: string;
  horseMane: string;
  helmetBowl: string;
  shabraque: string;
  shabraqueTrim: string;
  cuirassColor?: string;
  cuirassHighlight?: string;
}

const NAPOLEONIC_PALETTES: Record<NapoleonicSkin, NapoleonicPalette> = {
  // 1812 Coalition Default: Crimson-scarlet uniform with gold trim
  coalition: {
    coat: '#A42626',
    coatLight: '#C43737',
    coatDark: '#701818',
    trim: '#E4C878',
    plume: '#EAB308',
    shakoBand: '#E4C878',
    shakoPlate: '#E8C152',
    breeches: '#EDEBE2',
    breechesDark: '#DAD8CE',
    belts: '#F2EFE6',
    carriageWood: '#8C5E35',
    carriageLight: '#AB7849',
    carriageDark: '#5B3B1E',
    horseBody: '#B9BDC2',
    horseLight: '#DCDEE2',
    horseDark: '#7A7F88',
    horseMane: '#E5E7EB',
    helmetBowl: '#D8AE48',
    shabraque: '#A42626',
    shabraqueTrim: '#E8C45E',
  },
  // 1812 Coalition: Kingdom of Prussia — Black uniform with crimson collar, white cross-belts & black charger
  prussia_1812: {
    coat: '#1A1D23',
    coatLight: '#343A45',
    coatDark: '#0D0F13',
    trim: '#C82D32',
    plume: '#F3F4F6',
    plumeBase: '#181A20',
    shakoBand: '#D8DCE3',
    shakoPlate: '#E5E7EB',
    breeches: '#343942',
    breechesDark: '#202329',
    belts: '#F4F3EE',
    carriageWood: '#4E5866',
    carriageLight: '#6B7788',
    carriageDark: '#303740',
    horseBody: '#2B2B30',
    horseLight: '#47474F',
    horseDark: '#16161A',
    horseMane: '#0C0C0E',
    helmetBowl: '#23272F',
    shabraque: '#1C1F26',
    shabraqueTrim: '#D6353A',
    cuirassColor: '#4B525E',
    cuirassHighlight: '#8892A2',
  },
  // 1812 Coalition: Austrian Empire — Imperial white uniform with scarlet trim, Habsburg yellow-black plume & ochre carriage
  austria_1812: {
    coat: '#ECE9DF',
    coatLight: '#FAF8F3',
    coatDark: '#C2BDB0',
    trim: '#BD2626',
    plume: '#FACC15',
    plumeBase: '#1A1B1F',
    shakoBand: '#E5BD42',
    shakoPlate: '#E8C152',
    breeches: '#F2EFE6',
    breechesDark: '#D2CEC2',
    belts: '#C8C1B0',
    carriageWood: '#BA8B36',
    carriageLight: '#D6A84E',
    carriageDark: '#825E1F',
    horseBody: '#805A3B',
    horseLight: '#A47752',
    horseDark: '#523721',
    horseMane: '#1B1612',
    helmetBowl: '#1F2126',
    shabraque: '#ECE9DF',
    shabraqueTrim: '#D9A426',
  },
  // 1812 French Empire Default: Imperial blue uniform with crimson trim
  france_1812: {
    coat: '#1E3F7A',
    coatLight: '#2E59A6',
    coatDark: '#142B54',
    trim: '#C93232',
    plume: '#DC2626',
    shakoBand: '#E8C45E',
    shakoPlate: '#E8C152',
    breeches: '#EDEBE2',
    breechesDark: '#DAD8CE',
    belts: '#F2EFE6',
    carriageWood: '#586A44',
    carriageLight: '#71855A',
    carriageDark: '#3A462C',
    horseBody: '#7B3E23',
    horseLight: '#9F5634',
    horseDark: '#4C2312',
    horseMane: '#181412',
    helmetBowl: '#B5C0CC',
    shabraque: '#1E3F7A',
    shabraqueTrim: '#E8C45E',
  },
  // 1812 French Ally: Duchy of Warsaw — Crisp white and crimson-red Polish uniform with square-topped Czapka
  warsaw_1812: {
    coat: '#F1EDE4',
    coatLight: '#FFFFFF',
    coatDark: '#C8C1B4',
    trim: '#C8232E',
    plastron: '#C8232E',
    plume: '#F7F5EE',
    plumeBase: '#C8232E',
    shakoBand: '#F2EFE6',
    shakoPlate: '#F4F1E8',
    isCzapka: true,
    czapkaTop: '#C8232E',
    breeches: '#F2EFE6',
    breechesDark: '#D2CCC0',
    belts: '#DFD9CC',
    carriageWood: '#A82E34',
    carriageLight: '#C94248',
    carriageDark: '#701C20',
    carriageStripe: '#F4F1E8',
    horseBody: '#D9D8D2',
    horseLight: '#F3F2EC',
    horseDark: '#9A9890',
    horseMane: '#F4F3EE',
    helmetBowl: '#C8232E',
    shabraque: '#C8232E',
    shabraqueTrim: '#F5F2EA',
  },
};

function resolveNapoleonicSkin(team: Team, skin?: UnitSkin): NapoleonicSkin {
  if (team === 'red') {
    if (skin === 'prussia_1812' || skin === 'austria_1812') return skin;
    return 'coalition';
  }
  if (skin === 'warsaw_1812') return skin;
  return 'france_1812';
}

const OUTLINE = '#151210';

function drawBulgarianCoatOfArms(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  const s = size / 10;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // Royal golden crown above shield
  ctx.fillStyle = '#E8C152';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 0.9 / Math.max(0.55, s);
  ctx.beginPath();
  ctx.moveTo(-3.2, -4.6);
  ctx.lineTo(-3.6, -7.2);
  ctx.lineTo(-1.4, -5.8);
  ctx.lineTo(0, -7.6);
  ctx.lineTo(1.4, -5.8);
  ctx.lineTo(3.6, -7.2);
  ctx.lineTo(3.2, -4.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crimson heraldic shield
  ctx.fillStyle = '#B92228';
  ctx.beginPath();
  ctx.moveTo(-4.2, -4.5);
  ctx.lineTo(4.2, -4.5);
  ctx.lineTo(4.2, 0.5);
  ctx.quadraticCurveTo(4.0, 4.4, 0, 5.8);
  ctx.quadraticCurveTo(-4.0, 4.4, -4.2, 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden border & rampant lion emblem silhouette
  ctx.strokeStyle = '#E8C152';
  ctx.lineWidth = 0.85;
  ctx.stroke();

  ctx.fillStyle = '#F5CF5A';
  ctx.beginPath();
  ctx.arc(0.4, -2.1, 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-1.2, -1.0);
  ctx.lineTo(1.8, -1.2);
  ctx.lineTo(1.5, 2.8);
  ctx.lineTo(0.2, 1.4);
  ctx.lineTo(-1.6, 3.0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawUnionJack(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.translate(x - w / 2, y - h / 2);

  // Deep navy blue field
  ctx.fillStyle = '#183B8A';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  // White diagonal saltire
  ctx.strokeStyle = '#F4F5F7';
  ctx.lineWidth = Math.max(1.5, h * 0.24);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, h);
  ctx.moveTo(w, 0);
  ctx.lineTo(0, h);
  ctx.stroke();

  // Red St Patrick diagonal saltire
  ctx.strokeStyle = '#D62828';
  ctx.lineWidth = Math.max(0.8, h * 0.11);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, h);
  ctx.moveTo(w, 0);
  ctx.lineTo(0, h);
  ctx.stroke();

  // White St George fimbriation
  ctx.fillStyle = '#F4F5F7';
  const cw = Math.max(1.8, h * 0.34);
  ctx.fillRect(0, h / 2 - cw / 2, w, cw);
  ctx.fillRect(w / 2 - cw / 2, 0, cw, h);

  // Red St George cross
  ctx.fillStyle = '#D62828';
  const rw = Math.max(1.1, h * 0.2);
  ctx.fillRect(0, h / 2 - rw / 2, w, rw);
  ctx.fillRect(w / 2 - rw / 2, 0, rw, h);

  ctx.restore();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 0.9;
  ctx.strokeRect(0, 0, w, h);
  ctx.restore();
}

function drawAustrianTriband(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.translate(x - w / 2, y - h / 2);
  const sh = h / 3;
  ctx.fillStyle = '#C83232';
  ctx.fillRect(0, 0, w, sh);
  ctx.fillStyle = '#F4F3EE';
  ctx.fillRect(0, sh, w, sh);
  ctx.fillStyle = '#C83232';
  ctx.fillRect(0, sh * 2, w, sh);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 0.9;
  ctx.strokeRect(0, 0, w, h);
  ctx.restore();
}

function drawItalianTricolore(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.translate(x - w / 2, y - h / 2);
  const sw = w / 3;
  ctx.fillStyle = '#1D8A4E';
  ctx.fillRect(0, 0, sw, h);
  ctx.fillStyle = '#F4F5F7';
  ctx.fillRect(sw, 0, sw, h);
  ctx.fillStyle = '#D62828';
  ctx.fillRect(sw * 2, 0, sw, h);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 0.9;
  ctx.strokeRect(0, 0, w, h);
  ctx.restore();
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawRetreatIndicator(
  ctx: CanvasRenderingContext2D,
  animTime: number,
  yOffset: number
) {
  const pulse = 0.65 + 0.35 * Math.sin(animTime * 11);
  const shift = ((animTime * 22) % 6) - 3;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.translate(shift, yOffset);
  ctx.strokeStyle = '#F5B841';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Double chevron pointing backward (-x is away from frontline)
  for (let i = 0; i < 2; i++) {
    const ox = i * 5 - 3;
    ctx.beginPath();
    ctx.moveTo(ox + 3, -3.5);
    ctx.lineTo(ox - 1.5, 0);
    ctx.lineTo(ox + 3, 3.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMuzzleFlash(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  animTime: number
) {
  const flicker = 0.78 + 0.35 * Math.abs(Math.sin(animTime * 48));
  const r = size * flicker;
  ctx.save();
  ctx.translate(x, y);

  // Outer orange flame
  ctx.fillStyle = '#FF7A1A';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.45);
  ctx.lineTo(r * 1.45, -r * 0.2);
  ctx.lineTo(r * 1.85, 0);
  ctx.lineTo(r * 1.45, r * 0.2);
  ctx.lineTo(0, r * 0.45);
  ctx.lineTo(r * 0.35, 0);
  ctx.closePath();
  ctx.fill();

  // Inner bright yellow-white core
  ctx.fillStyle = '#FFF3B0';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.24);
  ctx.lineTo(r * 1.05, 0);
  ctx.lineTo(0, r * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHelmet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  _team: Team,
  pal: TeamPalette,
  tilt = 0,
  skin: UnitSkin = 'germany'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // Head / face
  ctx.fillStyle = pal.skin;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 1, 4.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (skin === 'bulgaria') {
    // Royal Bulgarian Army peaked military cap (Furashka) with emerald band & tricolore cockade
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;

    // Flared olive-brown wool crown
    ctx.fillStyle = pal.coatLight;
    ctx.beginPath();
    ctx.moveTo(-4.8, -1.5);
    ctx.lineTo(-5.8, -5.8);
    ctx.quadraticCurveTo(0, -7.2, 6.2, -5.2);
    ctx.lineTo(4.9, -1.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crimson crown piping
    ctx.strokeStyle = '#C93636';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-5.5, -5.6);
    ctx.quadraticCurveTo(0, -7.0, 5.9, -5.1);
    ctx.stroke();

    // Emerald-green Bulgarian service cap band
    ctx.fillStyle = pal.helmetRim;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.1;
    ctx.fillRect(-4.8, -2.5, 9.7, 2.0);
    ctx.strokeRect(-4.8, -2.5, 9.7, 2.0);

    // Bulgarian white-green-red cockade badge on front of cap
    ctx.fillStyle = '#F2EFE6';
    ctx.beginPath();
    ctx.arc(2.6, -3.7, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E824C';
    ctx.beginPath();
    ctx.arc(2.6, -3.7, 1.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C93636';
    ctx.beginPath();
    ctx.arc(2.6, -3.7, 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Glossy black curved military visor peak
    ctx.fillStyle = '#15171A';
    ctx.beginPath();
    ctx.moveTo(1.5, -1.0);
    ctx.lineTo(7.4, 0.1);
    ctx.lineTo(6.3, 1.2);
    ctx.lineTo(0.8, 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (skin === 'britain') {
    // British WWI Mk I Brodie Steel Helmet (wide shallow saucer brim)
    ctx.fillStyle = pal.helmet;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.3;

    // Shallow dome
    ctx.beginPath();
    ctx.ellipse(0, -1.6, 5.0, 3.6, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Metallic highlight on dome
    ctx.fillStyle = '#877F5D';
    ctx.beginPath();
    ctx.ellipse(-1.2, -3.2, 2.1, 0.9, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Iconic wide flared Brodie rim
    ctx.fillStyle = pal.helmetRim;
    ctx.beginPath();
    ctx.ellipse(0.3, -1.1, 7.6, 1.55, 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Leather chinstrap
    ctx.strokeStyle = '#3B2B1E';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-2.2, 0.2);
    ctx.lineTo(-1.1, 4.2);
    ctx.stroke();
  } else if (skin === 'germany') {
    // Central Powers: German black boiled-leather Pickelhaube with prominent brass spike
    ctx.fillStyle = pal.helmet;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -0.8, 5.2, Math.PI, 0);
    ctx.lineTo(6.4, 0.9); // front leather peak
    ctx.lineTo(-5.8, 0.7); // rear neck guard
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gloss highlight on black helmet dome
    ctx.fillStyle = '#3F444E';
    ctx.beginPath();
    ctx.ellipse(-1.4, -3.2, 2.2, 1.1, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Brass visor rim & front eagle badge
    ctx.strokeStyle = pal.helmetRim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4.6, -0.3);
    ctx.lineTo(5.2, 0.2);
    ctx.stroke();

    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(2.5, -2.2, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Brass circular base plate for spike
    ctx.fillStyle = pal.accent;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, -5.8, 2.3, 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Prominent tall pointed brass Pickelhaube spike (Spitze)
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.moveTo(-1.4, -5.8);
    ctx.lineTo(0, -11.4);
    ctx.lineTo(1.4, -5.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (skin === 'austria') {
    // Austro-Hungarian WWI grey Feldkappe (boxy field cap with upturned earflaps, visor & gold cockade)
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;

    // Grey wool cap body
    ctx.fillStyle = pal.helmet;
    ctx.beginPath();
    ctx.moveTo(-5.0, -1.4);
    ctx.lineTo(-4.6, -6.2);
    ctx.lineTo(5.1, -5.5);
    ctx.lineTo(4.9, -1.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crown highlight
    ctx.fillStyle = pal.coatLight;
    ctx.beginPath();
    ctx.ellipse(0.2, -5.8, 4.4, 1.0, 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Upturned grey cap turn-up band + thin crimson infantry piping
    ctx.fillStyle = pal.coatDark;
    ctx.fillRect(-4.9, -2.7, 9.8, 1.9);
    ctx.strokeRect(-4.9, -2.7, 9.8, 1.9);
    ctx.fillStyle = pal.helmetRim;
    ctx.fillRect(-4.7, -3.1, 9.4, 0.7);

    // Habsburg Imperial gold cockade rosette on front
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(2.5, -4.1, 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#15171A';
    ctx.beginPath();
    ctx.arc(2.5, -4.1, 0.55, 0, Math.PI * 2);
    ctx.fill();

    // Curved dark-grey Feldkappe visor
    ctx.fillStyle = '#2B2F33';
    ctx.beginPath();
    ctx.moveTo(1.5, -1.1);
    ctx.lineTo(7.3, -0.1);
    ctx.lineTo(6.4, 1.0);
    ctx.lineTo(0.9, 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (skin === 'italy') {
    // Kingdom of Italy light-blue M16 Adrian steel helmet with central comb & green feather plume
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;

    // Dark-green Alpini/Bersaglieri feather plume sweeping back on left side
    ctx.fillStyle = '#1C6E42';
    ctx.beginPath();
    ctx.moveTo(-2.6, -3.6);
    ctx.quadraticCurveTo(-7.6, -7.8, -9.8, -5.2);
    ctx.quadraticCurveTo(-6.8, -3.0, -3.2, -2.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Light-blue Adrian helmet dome
    ctx.fillStyle = pal.helmet;
    ctx.beginPath();
    ctx.arc(0, -1.2, 5.1, Math.PI, 0);
    ctx.lineTo(6.3, 0.3);
    ctx.lineTo(-5.9, 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Raised light-blue central comb ridge
    ctx.fillStyle = pal.coatLight;
    ctx.beginPath();
    ctx.arc(0, -4.6, 2.8, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Curved front & rear Adrian visor brim
    ctx.fillStyle = pal.helmetRim;
    ctx.beginPath();
    ctx.ellipse(0.2, -0.7, 6.2, 1.25, 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Savoy white/gold regimental crest on front
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(2.6, -2.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Entente: French soldier red képi cap (képi rouge) with dark blue band & black visor peak
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;

    // Bright red cylindrical cap crown (slightly tilted forward)
    ctx.fillStyle = pal.helmet;
    ctx.beginPath();
    ctx.moveTo(-4.9, -1.6);
    ctx.lineTo(-4.3, -6.2);
    ctx.lineTo(4.9, -5.4);
    ctx.lineTo(4.9, -1.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp lighter red top crown highlight
    ctx.fillStyle = '#F24949';
    ctx.beginPath();
    ctx.ellipse(0.3, -5.8, 4.3, 1.1, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dark navy French cap band above brow
    ctx.fillStyle = pal.helmetRim;
    ctx.fillRect(-4.8, -2.4, 9.6, 1.9);
    ctx.strokeRect(-4.8, -2.4, 9.6, 1.9);

    // Glossy black forward leather cap visor / peak
    ctx.fillStyle = '#14161A';
    ctx.beginPath();
    ctx.moveTo(1.6, -1.1);
    ctx.lineTo(7.5, -0.1);
    ctx.lineTo(6.6, 1.0);
    ctx.lineTo(1.0, 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawSoldierSprite(
  ctx: CanvasRenderingContext2D,
  team: Team,
  pal: TeamPalette,
  state: UnitState,
  animTime: number,
  bayonetCharging = false,
  skin: UnitSkin = 'germany',
  reloadProgress = 0
) {
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 13, 10, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -22);
  }

  // Subtle forward speed lines behind soldier during bayonet charge sprint
  if (bayonetCharging && isMoving) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 245, 200, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    const shimmer = (animTime * 18) % 6;
    ctx.beginPath();
    ctx.moveTo(-11 - shimmer, -8);
    ctx.lineTo(-18 - shimmer, -8);
    ctx.moveTo(-13 - ((shimmer + 3) % 6), -1);
    ctx.lineTo(-21 - ((shimmer + 3) % 6), -1);
    ctx.moveTo(-10 - shimmer, 5);
    ctx.lineTo(-16 - shimmer, 5);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  // Retreating soldier turns around and sprints back toward friendly edge (-x)
  if (isRetreat) {
    ctx.scale(-1, 1);
  }

  const stridePhase = isRetreat
    ? animTime * 15
    : bayonetCharging
    ? animTime * 17
    : animTime * 10;
  const legSwing = isMoving || isRetreat ? Math.sin(stridePhase) * (bayonetCharging ? 7.2 : 6) : 0;
  const bob =
    isMoving || isRetreat
      ? Math.abs(Math.sin(stridePhase)) * (bayonetCharging ? -2.8 : -2.2)
      : state === 'idle'
      ? Math.sin(animTime * 2.8) * 0.6
      : 0;
  const crouch = isAttack ? 2.5 : isReload ? 1.4 : isRetreat ? 1.5 : bayonetCharging ? 1.8 : 0;
  const lean = isRetreat
    ? 0.24
    : bayonetCharging && isMoving
    ? 0.26
    : bayonetCharging && isAttack
    ? 0.22
    : isMoving
    ? 0.1
    : isAttack
    ? 0.08
    : isReload
    ? 0.07
    : 0;
  const bayonetThrust =
    bayonetCharging && isAttack
      ? Math.abs(Math.sin(animTime * 18)) * 7.5
      : 0;
  const recoil =
    !bayonetCharging && isAttack
      ? -Math.abs(Math.sin(animTime * 22)) * 2.4
      : bayonetThrust * 0.35;

  // Back leg
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-1, 3 + bob + crouch);
  ctx.lineTo(-2 - legSwing, 12);
  ctx.stroke();
  ctx.strokeStyle = pal.coatDark;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Front leg
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(1.5, 3 + bob + crouch);
  ctx.lineTo(2 + legSwing, 12);
  ctx.stroke();
  ctx.strokeStyle = pal.coat;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Boots
  ctx.fillStyle = '#251D17';
  ctx.beginPath();
  ctx.ellipse(-1.5 - legSwing, 12.5, 3, 1.7, 0, 0, Math.PI * 2);
  ctx.ellipse(2.5 + legSwing, 12.5, 3, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Upper body group
  ctx.save();
  ctx.translate(recoil * 0.4, bob + crouch);
  ctx.rotate(lean);

  // Field pack / rucksack
  ctx.fillStyle = '#5E4B37';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  roundedRectPath(ctx, -8.5, -7.5, 5.5, 9, 1.5);
  ctx.fill();
  ctx.stroke();

  // Trench coat torso
  ctx.fillStyle = pal.coat;
  ctx.beginPath();
  ctx.moveTo(-4.5, -8.5);
  ctx.lineTo(4.5, -8.5);
  ctx.lineTo(6.2, 5);
  ctx.lineTo(-5.8, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Coat highlight, collar piping & leather belt
  ctx.fillStyle = pal.coatLight;
  ctx.fillRect(-1, -7.5, 3.2, 11);
  if (skin === 'bulgaria') {
    // Bulgarian emerald-green collar tabs + gold buttons + mini Coat of Arms patch
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(-3.6, -8.3, 7.2, 1.6);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(0.6, -5.8, 1.3, 1.3);
    ctx.fillRect(0.6, -3.4, 1.3, 1.3);
    drawBulgarianCoatOfArms(ctx, -2.2, -3.8, 3.4);
  } else if (skin === 'britain') {
    // British khaki lapels + brass buttons + mini Union Jack shoulder flash
    ctx.fillStyle = '#5B5035';
    ctx.fillRect(-3.4, -8.3, 2.2, 1.5);
    ctx.fillRect(1.6, -8.3, 2.2, 1.5);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(0.6, -5.8, 1.3, 1.3);
    ctx.fillRect(0.6, -3.4, 1.3, 1.3);
    drawUnionJack(ctx, -2.1, -4.4, 4.4, 2.8);
  } else if (skin === 'austria') {
    // Austro-Hungarian crimson Paroli collar patches + brass buttons + Austrian triband flash
    ctx.fillStyle = '#C83232';
    ctx.fillRect(-3.6, -8.3, 2.4, 1.7);
    ctx.fillRect(1.5, -8.3, 2.4, 1.7);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(0.6, -5.8, 1.3, 1.3);
    ctx.fillRect(0.6, -3.4, 1.3, 1.3);
    drawAustrianTriband(ctx, -2.1, -4.2, 4.0, 2.7);
  } else if (skin === 'italy') {
    // Italian green-white-red collar flames + silver buttons + tricolore shoulder flash
    ctx.fillStyle = '#1D8A4E';
    ctx.fillRect(-3.5, -8.3, 2.2, 1.6);
    ctx.fillStyle = '#D62828';
    ctx.fillRect(1.6, -8.3, 2.2, 1.6);
    ctx.fillStyle = '#E6EEF8';
    ctx.fillRect(0.6, -5.8, 1.3, 1.3);
    ctx.fillRect(0.6, -3.4, 1.3, 1.3);
    drawItalianTricolore(ctx, -2.1, -4.3, 4.2, 2.8);
  } else if (team === 'red') {
    // Subtle German brass uniform buttons & red collar piping on black coat
    ctx.fillStyle = '#C93636';
    ctx.fillRect(-3.6, -8.3, 7.2, 1.5);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(0.6, -5.8, 1.3, 1.3);
    ctx.fillRect(0.6, -3.4, 1.3, 1.3);
  } else {
    // Classic French red collar tabs & brass buttons on blue greatcoat
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-3.4, -8.3, 2.2, 1.5);
    ctx.fillRect(1.6, -8.3, 2.2, 1.5);
  }
  ctx.fillStyle = '#3B2B1E';
  ctx.fillRect(-5.2, -0.5, 10.6, 2.2);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(0.8, -0.6, 2.2, 2.4);

  // Head & Helmet
  drawHelmet(ctx, 0.5, -12.5, team, pal, isRetreat ? -0.15 : 0, skin);

  // Rifle + Arms by state
  ctx.save();
  if (isAttack && bayonetCharging) {
    // Bayonet melee thrust lunge (no muzzle flash — gleaming steel lunge + slash arc)
    ctx.translate(bayonetThrust, -3.8);
    ctx.rotate(-0.04);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-3, -1, 13, 2.8);
    ctx.strokeRect(-3, -1, 13, 2.8);
    ctx.fillStyle = '#2B2D30';
    ctx.fillRect(9, -0.6, 10, 1.7);
    // Elongated gleaming steel bayonet blade
    ctx.fillStyle = '#EEF4FA';
    ctx.beginPath();
    ctx.moveTo(15, 0.2);
    ctx.lineTo(27.5, -0.3);
    ctx.lineTo(15, 2.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Metallic bayonet melee slash arc at tip
    ctx.strokeStyle = 'rgba(245, 250, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(22, 0.5, 8.5, -0.65, 0.65);
    ctx.stroke();
    // Hands gripping thrusting rifle
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(1.5, 0.6, 2.4, 0, Math.PI * 2);
    ctx.arc(8.5, 0.8, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (isAttack) {
    // Leveled rifle aiming straight ahead with bayonet & muzzle flash
    ctx.translate(recoil, -5.2);
    // Stock & receiver
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-2, -1, 13, 2.8);
    ctx.strokeRect(-2, -1, 13, 2.8);
    // Barrel
    ctx.fillStyle = '#2B2D30';
    ctx.fillRect(10, -0.6, 10, 1.7);
    // Bayonet
    ctx.fillStyle = '#C9CFD6';
    ctx.beginPath();
    ctx.moveTo(16, 1.1);
    ctx.lineTo(23.5, 0.5);
    ctx.lineTo(16, 2.3);
    ctx.closePath();
    ctx.fill();
    // Firing hands
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(1.5, 0.6, 2.4, 0, Math.PI * 2);
    ctx.arc(8.5, 0.8, 2.2, 0, Math.PI * 2);
    ctx.fill();

    drawMuzzleFlash(ctx, 20.5, 0.2, 6.5, animTime);
  } else if (isRetreat) {
    // Rifle held low/downward while sprinting away
    ctx.translate(1, -2);
    ctx.rotate(0.55);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-6, -1, 14, 2.6);
    ctx.strokeRect(-6, -1, 14, 2.6);
    ctx.fillStyle = '#2B2D30';
    ctx.fillRect(7, -0.6, 8, 1.6);
    // Tucked arm
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (isMoving && bayonetCharging) {
    // Bayonet Charge sprint: leveled rifle thrusting forward with gleaming extended bayonet
    ctx.translate(2.5, -3.2);
    ctx.rotate(-0.04 + Math.sin(stridePhase) * 0.04);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-4, -1, 13, 2.6);
    ctx.strokeRect(-4, -1, 13, 2.6);
    ctx.fillStyle = '#2B2D30';
    ctx.fillRect(8, -0.6, 9.5, 1.6);
    // Prominent gleaming bayonet ready to impale
    ctx.fillStyle = '#F2F7FC';
    ctx.beginPath();
    ctx.moveTo(14.5, 0.3);
    ctx.lineTo(26.5, -0.3);
    ctx.lineTo(14.5, 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(1, 0.6, 2.4, 0, Math.PI * 2);
    ctx.arc(7.5, 0.6, 2.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (isMoving) {
    // Advancing rifle carried ready at hip angle
    ctx.translate(1, -3.5);
    ctx.rotate(-0.18 + Math.sin(stridePhase) * 0.06);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-4, -1, 13, 2.6);
    ctx.strokeRect(-4, -1, 13, 2.6);
    ctx.fillStyle = '#2B2D30';
    ctx.fillRect(8, -0.6, 9.5, 1.6);
    // Gleaming bayonet
    ctx.fillStyle = '#CFD6DD';
    ctx.beginPath();
    ctx.moveTo(14.5, 0.8);
    ctx.lineTo(21.5, 0.2);
    ctx.lineTo(14.5, 2.0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(1, 0.6, 2.4, 0, Math.PI * 2);
    ctx.arc(7, 0.6, 2.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (isReload) {
    // Bolt-action reload: tilt rifle slightly up, eject spent brass, rack bolt & press fresh brass clip
    const p = reloadProgress;
    const boltPull = Math.sin(Math.min(1, p * 1.15) * Math.PI);
    ctx.translate(1.2, -3.6);
    ctx.rotate(-0.42 + boltPull * 0.14);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-4.5, -1, 13, 2.7);
    ctx.strokeRect(-4.5, -1, 13, 2.7);
    ctx.fillStyle = '#2B2D30';
    ctx.fillRect(8, -0.6, 9.5, 1.6);
    ctx.fillStyle = '#C9CFD6';
    ctx.fillRect(14, 0.8, 6.5, 1.1);

    // Open bolt knob cycling backward then forward
    const boltX = 3.2 - boltPull * 3.8;
    ctx.fillStyle = '#B8C0C8';
    ctx.fillRect(boltX, -2.0, 2.2, 1.3);

    // Gleaming brass stripper clip / shell feeding when bolt is open
    if (p > 0.18 && p < 0.78) {
      const clipDrop = Math.max(0, 1 - Math.abs(p - 0.48) / 0.3) * 3.2;
      ctx.fillStyle = '#EAB308';
      ctx.fillRect(2.4, -4.4 + clipDrop, 1.8, 2.5);
    }
    // Ejected brass casing glint during initial bolt pull
    if (p < 0.42) {
      const c = p / 0.42;
      ctx.fillStyle = `rgba(243, 205, 92, ${1 - c})`;
      ctx.fillRect(3.2 - c * 4.5, -2.5 - Math.sin(c * Math.PI) * 6.5, 2.2, 1.1);
    }

    // Left hand holds forend steady; right hand works bolt
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(8.2, 0.7, 2.1, 0, Math.PI * 2);
    ctx.arc(boltX + 0.8, -1.3, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Idle: rifle held diagonally across chest at ready
    ctx.translate(2, -3);
    ctx.rotate(-0.62);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-5, -1, 13, 2.6);
    ctx.strokeRect(-5, -1, 13, 2.6);
    ctx.fillStyle = '#2B2D30';
    ctx.fillRect(7, -0.6, 9, 1.6);
    ctx.fillStyle = '#C9CFD6';
    ctx.fillRect(13, 0.8, 6, 1.1);
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(0, 0.6, 2.3, 0, Math.PI * 2);
    ctx.arc(5.5, 0.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore(); // upper body
  ctx.restore();
}

function drawMusketSoldierSprite(
  ctx: CanvasRenderingContext2D,
  team: Team,
  state: UnitState,
  animTime: number,
  reloadProgress = 0,
  skin?: UnitSkin
) {
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 13.5, 10.5, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -26);
  }

  const np = NAPOLEONIC_PALETTES[resolveNapoleonicSkin(team, skin)];
  const { coat, coatLight, coatDark, trim } = np;

  ctx.save();
  if (isRetreat) {
    ctx.scale(-1, 1);
  }

  const stridePhase = isRetreat ? animTime * 14 : animTime * 8.5;
  const legSwing = isMoving || isRetreat ? Math.sin(stridePhase) * 5.8 : 0;
  const bob =
    isMoving || isRetreat
      ? Math.abs(Math.sin(stridePhase)) * -2.0
      : state === 'idle'
      ? Math.sin(animTime * 2.4) * 0.5
      : isReload
      ? Math.sin(reloadProgress * Math.PI * 4) * 0.6
      : 0;
  const crouch = isAttack ? 1.8 : isReload ? 1.0 : isRetreat ? 1.5 : 0;
  const lean = isRetreat ? 0.22 : isMoving ? 0.08 : isAttack ? 0.05 : isReload ? 0.06 : 0;
  const recoil = isAttack ? -Math.abs(Math.sin(animTime * 20)) * 2.2 : 0;

  // Breeches & black knee-high gaiters
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-1, 3 + bob + crouch);
  ctx.lineTo(-2 - legSwing, 12);
  ctx.stroke();
  ctx.strokeStyle = np.breechesDark;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = '#1D1E22';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-1.6 - legSwing * 0.6, 8.2 + bob * 0.4);
  ctx.lineTo(-2 - legSwing, 12);
  ctx.stroke();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(1.5, 3 + bob + crouch);
  ctx.lineTo(2 + legSwing, 12);
  ctx.stroke();
  ctx.strokeStyle = np.breeches;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = '#1D1E22';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(1.8 + legSwing * 0.6, 8.2 + bob * 0.4);
  ctx.lineTo(2 + legSwing, 12);
  ctx.stroke();

  // Boots
  ctx.fillStyle = '#1E1814';
  ctx.beginPath();
  ctx.ellipse(-1.5 - legSwing, 12.6, 3, 1.7, 0, 0, Math.PI * 2);
  ctx.ellipse(2.5 + legSwing, 12.6, 3, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Upper body
  ctx.save();
  ctx.translate(recoil * 0.4, bob + crouch);
  ctx.rotate(lean);

  // Calfskin knapsack with rolled greatcoat on top
  ctx.fillStyle = '#5D4029';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.3;
  roundedRectPath(ctx, -8.5, -7.8, 5.4, 9.2, 1.4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8F8B80';
  ctx.beginPath();
  ctx.ellipse(-5.8, -8.2, 3.0, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Napoleonic coat tails behind waist
  ctx.fillStyle = np.plastron ?? coatDark;
  ctx.beginPath();
  ctx.moveTo(-5.4, 2);
  ctx.lineTo(-7.2, 8.2);
  ctx.lineTo(-2.4, 7.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tailcoat torso
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-4.6, -8.6);
  ctx.lineTo(4.6, -8.6);
  ctx.lineTo(5.8, 4.4);
  ctx.lineTo(-5.6, 4.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chest plastron (crimson on Duchy of Warsaw white kurtka) & coat highlight
  ctx.fillStyle = np.plastron ?? coatLight;
  ctx.fillRect(-1.2, -7.6, np.plastron ? 4.8 : 3.4, 10.6);
  ctx.fillStyle = trim;
  ctx.fillRect(-3.6, -8.5, 7.2, 1.9);

  // Crossed leather bandolier belts & brass center plate
  ctx.strokeStyle = np.belts;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-4.0, -7.4);
  ctx.lineTo(4.4, 3.4);
  ctx.moveTo(4.0, -7.4);
  ctx.lineTo(-4.2, 3.4);
  ctx.stroke();
  ctx.fillStyle = '#E6B948';
  ctx.fillRect(-0.8, -3.2, 2.2, 2.2);

  // Waist belt
  ctx.fillStyle = np.plastron ? '#C8232E' : '#EDEAE0';
  ctx.fillRect(-5.4, 2.2, 10.8, 1.9);

  // Head & Tall 1812 Napoleonic Shako or Polish Czapka
  ctx.save();
  ctx.translate(0.4, -12.6);
  ctx.rotate(isRetreat ? -0.15 : 0);

  // Face & sideburns
  ctx.fillStyle = '#E8BE9A';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, 0.2, 4.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2B2118';
  ctx.fillRect(-3.6, -1.2, 2.0, 2.6);

  drawNapoleonicShako(ctx, team, 0, -0.4, 1.05, skin);
  ctx.restore();

  // Long 1812 Flintlock Musket + Arms
  ctx.save();
  if (isAttack) {
    // Firing musket leveled with flintlock flash, long wooden barrel & fixed bayonet
    ctx.translate(recoil, -5.0);
    // Long wooden stock
    ctx.fillStyle = '#744424';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-3.5, -1.1, 17, 2.7);
    ctx.strokeRect(-3.5, -1.1, 17, 2.7);
    // Long smoothbore iron barrel + brass barrel bands
    ctx.fillStyle = '#3B4048';
    ctx.fillRect(10.5, -1.1, 13.5, 1.7);
    ctx.fillStyle = '#E6B948';
    ctx.fillRect(11.5, -1.2, 1.5, 2.6);
    ctx.fillRect(16.5, -1.2, 1.4, 2.2);
    // Flintlock hammer/pan spark
    ctx.fillStyle = '#FCD34D';
    ctx.beginPath();
    ctx.arc(4.2, -1.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Socket bayonet
    ctx.fillStyle = '#D7DEE6';
    ctx.beginPath();
    ctx.moveTo(21, 0.6);
    ctx.lineTo(28.5, 0.1);
    ctx.lineTo(21, 1.8);
    ctx.closePath();
    ctx.fill();
    // Firing coat cuffs/hands
    ctx.fillStyle = coatDark;
    ctx.beginPath();
    ctx.arc(1.5, 0.6, 2.4, 0, Math.PI * 2);
    ctx.arc(9.5, 0.8, 2.2, 0, Math.PI * 2);
    ctx.fill();

    drawMuzzleFlash(ctx, 24.2, -0.2, 8.2, animTime);
  } else if (isRetreat) {
    ctx.translate(1, -2);
    ctx.rotate(0.55);
    ctx.fillStyle = '#744424';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-6, -1.1, 17, 2.5);
    ctx.strokeRect(-6, -1.1, 17, 2.5);
    ctx.fillStyle = '#3B4048';
    ctx.fillRect(10, -0.9, 10, 1.6);
    ctx.fillStyle = coatDark;
    ctx.beginPath();
    ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (isMoving) {
    // Marching across alpine snow: long musket held diagonally at port-arms
    ctx.translate(1, -3.5);
    ctx.rotate(-0.24 + Math.sin(stridePhase) * 0.05);
    ctx.fillStyle = '#744424';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-4.5, -1.1, 16, 2.6);
    ctx.strokeRect(-4.5, -1.1, 16, 2.6);
    ctx.fillStyle = '#3B4048';
    ctx.fillRect(10.5, -1.0, 12.5, 1.6);
    ctx.fillStyle = '#E6B948';
    ctx.fillRect(14, -1.1, 1.3, 2.2);
    ctx.fillStyle = '#D7DEE6';
    ctx.beginPath();
    ctx.moveTo(20, 0.6);
    ctx.lineTo(27, 0.1);
    ctx.lineTo(20, 1.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = coatDark;
    ctx.beginPath();
    ctx.arc(1, 0.6, 2.4, 0, Math.PI * 2);
    ctx.arc(8, 0.6, 2.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (isReload) {
    // 1812 Muzzle-loading drill:
    // 0.00-0.28: Set musket butt down near upright & pour paper powder cartridge
    // 0.28-0.78: Pump gleaming steel ramrod down the upright barrel twice
    // 0.78-1.00: Prime flintlock pan & raise musket back toward shoulder
    const p = reloadProgress;
    const tilt =
      p < 0.14
        ? -0.78 - (p / 0.14) * 0.66
        : p > 0.84
        ? -1.44 + ((p - 0.84) / 0.16) * 0.68
        : -1.44;
    ctx.translate(4.8, 3.2);
    ctx.rotate(tilt);

    // Long wooden stock & upright iron barrel
    ctx.fillStyle = '#744424';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-3, -1.1, 16, 2.6);
    ctx.strokeRect(-3, -1.1, 16, 2.6);
    ctx.fillStyle = '#3B4048';
    ctx.fillRect(10, -1.0, 12.5, 1.6);
    ctx.fillStyle = '#E6B948';
    ctx.fillRect(13.5, -1.1, 1.3, 2.2);
    ctx.fillStyle = '#D7DEE6';
    ctx.fillRect(19.5, 0.5, 6.2, 1.1);

    // Stage 1: White paper powder cartridge pouring into muzzle
    if (p >= 0.08 && p < 0.3) {
      const pour = Math.sin(((p - 0.08) / 0.22) * Math.PI);
      ctx.fillStyle = '#F5F2E8';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.8;
      ctx.fillRect(22.5, -3.5 - pour * 2, 3.8, 2.2);
      ctx.strokeRect(22.5, -3.5 - pour * 2, 3.8, 2.2);
      // Trickle of black powder grains into barrel
      ctx.fillStyle = '#2B2B2D';
      ctx.fillRect(22.2, -1.6, 1.2, 1.8);
    }

    // Stage 2: Steel ramrod plunging down into the barrel
    let rightArmX = 11;
    let rightArmY = -1.8;
    if (p >= 0.28 && p <= 0.78) {
      const ramCycle = (p - 0.28) / 0.5;
      const plunge = Math.abs(Math.sin(ramCycle * Math.PI * 2));
      const rodTip = 19.5 + plunge * 7.5;
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(rodTip - 8.5, -0.3);
      ctx.lineTo(rodTip, -0.3);
      ctx.stroke();
      rightArmX = rodTip - 1.5;
      rightArmY = -1.2;
    } else if (p > 0.78) {
      // Priming the flintlock pan
      rightArmX = 5.5;
      rightArmY = -2.2;
      if (p < 0.92) {
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(4.2, -1.8, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      rightArmX = 21.5;
      rightArmY = -2.8;
    }

    // Hands: left supports upper stock, right pours/rams/primes
    ctx.fillStyle = coatDark;
    ctx.beginPath();
    ctx.arc(10.5, 0.7, 2.2, 0, Math.PI * 2);
    ctx.arc(rightArmX, rightArmY, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Idle: tall musket shouldered upright / ready across chest
    ctx.translate(2.5, -3.2);
    ctx.rotate(-0.78);
    ctx.fillStyle = '#744424';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-5, -1.1, 16, 2.6);
    ctx.strokeRect(-5, -1.1, 16, 2.6);
    ctx.fillStyle = '#3B4048';
    ctx.fillRect(10, -1.0, 12, 1.6);
    ctx.fillStyle = '#E6B948';
    ctx.fillRect(13.5, -1.1, 1.3, 2.2);
    ctx.fillStyle = '#D7DEE6';
    ctx.fillRect(19, 0.5, 6.5, 1.1);
    ctx.fillStyle = coatDark;
    ctx.beginPath();
    ctx.arc(0, 0.6, 2.3, 0, Math.PI * 2);
    ctx.arc(6, 0.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore(); // upper body
  ctx.restore();
}

function drawMachineGunnerSprite(
  ctx: CanvasRenderingContext2D,
  team: Team,
  pal: TeamPalette,
  state: UnitState,
  animTime: number,
  skin: UnitSkin = 'germany',
  reloadProgress = 0
) {
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(2, 13.5, 14.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -21);
  }

  ctx.save();
  if (isRetreat) {
    ctx.scale(-1, 1);
  }

  if (isMoving || isRetreat) {
    // Carrying heavy MG + folded tripod on the move / retreat
    const phase = isRetreat ? animTime * 13 : animTime * 7.5;
    const legSwing = Math.sin(phase) * 5;
    const bob = Math.abs(Math.sin(phase)) * -2;

    // Legs
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, 3 + bob);
    ctx.lineTo(-3 - legSwing, 12.5);
    ctx.moveTo(1.5, 3 + bob);
    ctx.lineTo(2 + legSwing, 12.5);
    ctx.stroke();

    ctx.strokeStyle = pal.coatDark;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-2, 3 + bob);
    ctx.lineTo(-3 - legSwing, 12.5);
    ctx.stroke();
    ctx.strokeStyle = pal.coat;
    ctx.beginPath();
    ctx.moveTo(1.5, 3 + bob);
    ctx.lineTo(2 + legSwing, 12.5);
    ctx.stroke();

    // Hunched torso lugging heavy weapon
    ctx.save();
    ctx.translate(0, bob + 1);
    ctx.rotate(isRetreat ? 0.25 : 0.16);

    // Ammo box backpack
    ctx.fillStyle = '#4B533B';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.fillRect(-10, -7, 6, 8);
    ctx.strokeRect(-10, -7, 6, 8);

    // Coat
    ctx.fillStyle = pal.coat;
    ctx.beginPath();
    ctx.moveTo(-5, -8);
    ctx.lineTo(5, -8);
    ctx.lineTo(6.5, 5);
    ctx.lineTo(-6, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawHelmet(ctx, 1, -12, team, pal, 0.1, skin);

    // Lugging water-cooled Vickers/Maxim gun barrel + folded tripod legs
    ctx.save();
    ctx.translate(3, -3.5);
    ctx.rotate(isRetreat ? 0.35 : -0.1);
    // Folded tripod legs
    ctx.strokeStyle = '#333638';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(10, 4.5);
    ctx.moveTo(-2, 2);
    ctx.lineTo(11, 2.5);
    ctx.stroke();

    // Receiver box
    ctx.fillStyle = '#373A3D';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.3;
    ctx.fillRect(-5, -3, 9, 5.5);
    ctx.strokeRect(-5, -3, 9, 5.5);
    // Brass water-cooled barrel jacket
    ctx.fillStyle = '#9F8347';
    ctx.fillRect(4, -2.5, 11.5, 4.2);
    ctx.strokeRect(4, -2.5, 11.5, 4.2);
    // Muzzle tip
    ctx.fillStyle = '#222';
    ctx.fillRect(15.5, -1.5, 3, 2.2);

    ctx.restore();
    ctx.restore();
  } else {
    // IDLE, ATTACKING, or RELOADING: Deployed on heavy steel tripod with ammo crate & gunner kneeling behind
    const vibe = isAttack ? Math.sin(animTime * 68) * 1.1 : 0;
    const breath = !isAttack && !isReload ? Math.sin(animTime * 2.5) * 0.5 : 0;
    const reloadShift = isReload ? Math.sin(reloadProgress * Math.PI) : 0;

    // Ammo crate behind tripod (lid popped slightly during belt reload)
    ctx.fillStyle = '#4B553A';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.3;
    ctx.fillRect(-1, 5.5, 8.5, 6.5);
    ctx.strokeRect(-1, 5.5, 8.5, 6.5);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(1, 7.5, 4.5, 1.5);

    // Kneeling Gunner behind the gun
    ctx.save();
    ctx.translate(-8.5 + vibe * 0.4 + reloadShift * 1.4, 2 + breath);
    // Kneeling legs
    ctx.fillStyle = pal.coatDark;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    roundedRectPath(ctx, -5, 3, 10, 6.5, 2);
    ctx.fill();
    ctx.stroke();
    // Torso leaned forward over feed tray when reloading
    ctx.fillStyle = pal.coat;
    ctx.beginPath();
    ctx.moveTo(-4.5, -6.5);
    ctx.lineTo(4.5 + reloadShift * 1.1, -5.5);
    ctx.lineTo(5.5, 4.5);
    ctx.lineTo(-5.5, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Arms gripping MG handles or feeding fresh belt & cranking handle
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, -3.5);
    ctx.lineTo(isReload ? 11.5 : 9.5, isReload ? -5.2 - reloadShift * 1.8 : -2.5);
    ctx.stroke();

    drawHelmet(ctx, 0.5 + reloadShift * 0.8, -9.8, team, pal, isReload ? 0.18 : 0.08, skin);
    ctx.restore();

    // Heavy Tripod
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6, 1.5);
    ctx.lineTo(-1, 12.5);
    ctx.moveTo(6, 1.5);
    ctx.lineTo(14, 12.5);
    ctx.moveTo(6, 1.5);
    ctx.lineTo(6.5, 11.5);
    ctx.stroke();

    ctx.strokeStyle = '#52575B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(6, 1.5);
    ctx.lineTo(-1, 12.5);
    ctx.moveTo(6, 1.5);
    ctx.lineTo(14, 12.5);
    ctx.stroke();

    // Brass ammo belt feeding into receiver (lifts smoothly into tray during reload)
    const beltLift = isReload ? Math.sin(reloadProgress * Math.PI) * 3.5 : 0;
    ctx.strokeStyle = isReload ? '#F5CF5A' : '#D9B04A';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([2, 1.5]);
    ctx.beginPath();
    ctx.moveTo(3, 5.5);
    ctx.quadraticCurveTo(-0.5, 1 - beltLift, 3.5, -0.5 - beltLift * 0.5);
    ctx.stroke();
    ctx.setLineDash([]);

    // Mounted Maxim/Vickers MG body
    ctx.save();
    ctx.translate(vibe, 0);
    // Receiver
    ctx.fillStyle = '#363A3E';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.fillRect(-1, -4.5, 9.5, 6);
    ctx.strokeRect(-1, -4.5, 9.5, 6);

    // Pop-open top feed tray cover during reload!
    if (isReload) {
      const openAngle = -reloadShift * 0.95;
      ctx.save();
      ctx.translate(6.2, -4.5);
      ctx.rotate(openAngle);
      ctx.fillStyle = '#4B5056';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.1;
      ctx.fillRect(-6.5, -1.6, 6.8, 1.6);
      ctx.strokeRect(-6.5, -1.6, 6.8, 1.6);
      ctx.restore();
    }

    // Armored miniature gun shield with team trim / emblem
    ctx.fillStyle = pal.coat;
    ctx.fillRect(6.5, -7.2, 2.8, 9.5);
    ctx.strokeRect(6.5, -7.2, 2.8, 9.5);
    if (skin === 'bulgaria') {
      ctx.fillStyle = '#F2EFE6';
      ctx.fillRect(6.7, -6.6, 2.4, 2.5);
      ctx.fillStyle = '#1E824C';
      ctx.fillRect(6.7, -4.1, 2.4, 2.5);
      ctx.fillStyle = '#C93636';
      ctx.fillRect(6.7, -1.6, 2.4, 2.5);
    } else if (skin === 'austria') {
      ctx.fillStyle = '#C83232';
      ctx.fillRect(6.7, -6.6, 2.4, 2.5);
      ctx.fillStyle = '#F4F3EE';
      ctx.fillRect(6.7, -4.1, 2.4, 2.5);
      ctx.fillStyle = '#C83232';
      ctx.fillRect(6.7, -1.6, 2.4, 2.5);
    } else if (skin === 'britain') {
      drawUnionJack(ctx, 7.9, -2.5, 4.6, 3.4);
    } else if (skin === 'italy') {
      drawItalianTricolore(ctx, 7.9, -2.5, 4.6, 3.4);
    }
    // Water-cooled corrugated jacket
    ctx.fillStyle = '#A88A48';
    ctx.fillRect(9.2, -3.6, 11.5, 4.4);
    ctx.strokeRect(9.2, -3.6, 11.5, 4.4);
    // Barrel tip
    ctx.fillStyle = '#222426';
    ctx.fillRect(20.5, -2.4, 3.5, 2.2);

    // Rising water-jacket steam wisps while cooling & reloading
    if (isReload) {
      const sPhase = (reloadProgress * 2) % 1;
      ctx.fillStyle = `rgba(226, 232, 240, ${(1 - sPhase) * 0.45})`;
      ctx.beginPath();
      ctx.arc(14.5, -5.5 - sPhase * 8, 2.0 + sPhase * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isAttack) {
      drawMuzzleFlash(ctx, 24.5, -1.3, 8.2, animTime);
      // Flying brass shell casing glint
      const cPhase = (animTime * 18) % 1;
      ctx.fillStyle = '#F3CD5C';
      ctx.fillRect(
        2 - cPhase * 7,
        -5 - Math.sin(cPhase * Math.PI) * 6,
        2.5,
        1.2
      );
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawArtillerySprite(
  ctx: CanvasRenderingContext2D,
  team: Team,
  pal: TeamPalette,
  state: UnitState,
  animTime: number,
  skin: UnitSkin = 'germany',
  reloadProgress = 0
) {
  const isHeavyBulgaria = skin === 'bulgaria';

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 15.5, isHeavyBulgaria ? 23 : 21, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -24);
  }

  const wheelAngle = isMoving
    ? animTime * 3.8
    : isRetreat
    ? -animTime * 5.2
    : 0;
  const barrelRecoil = isAttack
    ? -Math.sin(Math.min(1, (animTime * 3.2) % 1) * Math.PI) * 6.5
    : 0;
  const crewStride = isMoving
    ? Math.sin(animTime * 7) * 4
    : isRetreat
    ? Math.sin(animTime * 12) * 5
    : 0;

  // Crewman behind carriage (steps forward to load shell & ram during reload)
  ctx.save();
  const reloadStep = isReload
    ? Math.sin(Math.min(1, reloadProgress * 1.1) * Math.PI) * 4.5
    : 0;
  const crewX = isRetreat ? -18 : isMoving ? -16 : -14 + reloadStep;
  const crewY = isAttack ? 2 : isReload ? 0.8 : 0;
  ctx.translate(crewX, crewY);
  if (isRetreat) {
    ctx.scale(-1, 1);
  }
  // Crew legs
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-1, 4);
  ctx.lineTo(-2 - crewStride, 13.5);
  ctx.moveTo(1.5, 4);
  ctx.lineTo(2 + crewStride, 13.5);
  ctx.stroke();
  ctx.strokeStyle = pal.coatDark;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Crew torso
  ctx.save();
  ctx.rotate(isMoving ? 0.22 : isRetreat ? 0.28 : isAttack ? -0.14 : isReload ? 0.2 : 0);
  ctx.fillStyle = pal.coat;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.3;
  roundedRectPath(ctx, -4.5, -7, 9, 11.5, 2);
  ctx.fill();
  ctx.stroke();

  if (isReload) {
    // 3-stage artillery shell loading animation:
    // 0.00-0.45: Carry gleaming brass artillery shell & slide it into open breech
    // 0.45-0.82: Pump wooden rammer staff into breech
    // 0.82-1.00: Slam breech shut & ready firing lanyard
    const p = reloadProgress;
    if (p < 0.45) {
      const feed = p / 0.45;
      const shellX = 4.5 + feed * 5.5;
      const shellY = -1.8 - Math.sin(feed * Math.PI) * 1.6;
      ctx.strokeStyle = pal.coatLight;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(2, -3);
      ctx.lineTo(shellX, shellY + 1);
      ctx.stroke();

      // Brass artillery round with pointed nose
      ctx.fillStyle = '#EAB308';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1;
      ctx.fillRect(shellX - 2, shellY - 1.5, 5.2, 3);
      ctx.strokeRect(shellX - 2, shellY - 1.5, 5.2, 3);
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.moveTo(shellX + 3.2, shellY - 1.5);
      ctx.lineTo(shellX + 5.8, shellY);
      ctx.lineTo(shellX + 3.2, shellY + 1.5);
      ctx.closePath();
      ctx.fill();
    } else if (p < 0.82) {
      const ramPhase = (p - 0.45) / 0.37;
      const thrust = Math.abs(Math.sin(ramPhase * Math.PI * 2)) * 5.2;
      ctx.strokeStyle = '#7C542F';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(1.5 + thrust, -2.5);
      ctx.lineTo(13.5 + thrust, -3.5);
      ctx.stroke();
      ctx.strokeStyle = pal.coatLight;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(2, -3);
      ctx.lineTo(6.5 + thrust * 0.7, -2.8);
      ctx.stroke();
    } else {
      // Closing breech handle & grabbing lanyard
      ctx.strokeStyle = pal.coatLight;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(2, -3);
      ctx.lineTo(8.5, -2.2);
      ctx.stroke();
    }
  } else {
    // Arms pushing/pulling trail or pulling lanyard
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(2, -3);
    ctx.lineTo(isAttack ? 8 : 9, isAttack ? -6 : 1);
    ctx.stroke();
  }

  drawHelmet(ctx, 0, -10.5, team, pal, isReload ? 0.1 : 0, skin);
  ctx.restore();
  ctx.restore();

  // Trail carriage beam extending back into mud
  ctx.save();
  const carriageLift = isMoving || isRetreat ? -2.2 : 0;
  ctx.translate(0, carriageLift);
  ctx.fillStyle = pal.hullDark;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(2, 3);
  ctx.lineTo(-16, 12.5 - carriageLift * 0.6);
  ctx.lineTo(-18, isHeavyBulgaria ? 8.2 - carriageLift * 0.6 : 9.5 - carriageLift * 0.6);
  ctx.lineTo(-1, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isHeavyBulgaria) {
    // Heavy rear spade anchor block on Bulgarian siege carriage
    ctx.fillStyle = '#2B2C27';
    ctx.fillRect(-19.5, 9.5 - carriageLift * 0.6, 5.2, 4.2);
    ctx.strokeRect(-19.5, 9.5 - carriageLift * 0.6, 5.2, 4.2);
  }

  // Cannon breech + long elevated barrel
  ctx.save();
  ctx.translate(2, -2);
  ctx.rotate(
    isRetreat
      ? -0.34
      : isReload
      ? (isHeavyBulgaria ? -0.16 : -0.12)
      : isHeavyBulgaria
      ? -0.24
      : -0.2
  );
  ctx.translate(barrelRecoil, 0);

  // Recoil recuperator cylinder under barrel
  ctx.fillStyle = isHeavyBulgaria ? '#3B3D36' : '#4B4F52';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.3;
  if (isHeavyBulgaria) {
    // Beefier heavy siege hydraulic recoil cradle
    ctx.fillRect(-7.5, 0.8, 19.5, 4.6);
    ctx.strokeRect(-7.5, 0.8, 19.5, 4.6);
  } else {
    ctx.fillRect(-5, 0.5, 16, 3.2);
    ctx.strokeRect(-5, 0.5, 16, 3.2);
  }

  // Main iron gun barrel
  ctx.fillStyle = isHeavyBulgaria ? '#2A2D28' : '#32363A';
  ctx.beginPath();
  if (isHeavyBulgaria) {
    // Heavier large-bore siege howitzer barrel & reinforced breech block
    ctx.moveTo(-9, -5.2);
    ctx.lineTo(4, -4.6);
    ctx.lineTo(24.5, -3.4);
    ctx.lineTo(24.5, 2.2);
    ctx.lineTo(4, 3.0);
    ctx.lineTo(-9, 3.6);
  } else {
    ctx.moveTo(-7, -3.8);
    ctx.lineTo(23, -2.5);
    ctx.lineTo(23, 1.5);
    ctx.lineTo(-7, 2.2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Highlight stripe along barrel
  ctx.fillStyle = '#6A7178';
  ctx.fillRect(isHeavyBulgaria ? -7 : -5, isHeavyBulgaria ? -3.6 : -2.5, isHeavyBulgaria ? 28 : 25, 1.3);

  // Muzzle band (flanged heavy muzzle ring on Bulgaria)
  ctx.fillStyle = pal.accent;
  if (isHeavyBulgaria) {
    ctx.fillRect(21.5, -4.1, 3.6, 7.0);
    ctx.strokeRect(21.5, -4.1, 3.6, 7.0);
  } else {
    ctx.fillRect(20.5, -2.9, 2.8, 4.8);
    ctx.strokeRect(20.5, -2.9, 2.8, 4.8);
  }

  // Open breech smoke wisp while artillery is venting & reloading
  if (isReload) {
    const vent = (reloadProgress * 3) % 1;
    ctx.fillStyle = `rgba(220, 218, 210, ${(1 - vent) * 0.55})`;
    ctx.beginPath();
    ctx.arc(-9.5, -2.5 - vent * 7.5, 2.2 + vent * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isAttack) {
    drawMuzzleFlash(ctx, isHeavyBulgaria ? 26.2 : 24.5, -0.5, isHeavyBulgaria ? 14.5 : 12.5, animTime);
    ctx.fillStyle = 'rgba(225, 222, 212, 0.55)';
    ctx.beginPath();
    ctx.arc(isHeavyBulgaria ? 30 : 28, -1, 5.5 + Math.abs(Math.sin(animTime * 16)) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Armored Gun Shield with Team Color Bar / Heavy Shield & Coat of Arms
  ctx.fillStyle = pal.hull;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (isHeavyBulgaria) {
    // Heavier twin-angled fortress/siege gun shield
    ctx.moveTo(2.5, -14.2);
    ctx.lineTo(9.8, -13.2);
    ctx.lineTo(11.6, 6.8);
    ctx.lineTo(2.5, 6.8);
  } else {
    ctx.moveTo(4, -12.5);
    ctx.lineTo(8.5, -12.5);
    ctx.lineTo(10, 6);
    ctx.lineTo(3.5, 6);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isHeavyBulgaria) {
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(4.0, -11.8, 5.4, 2.2);
    drawBulgarianCoatOfArms(ctx, 6.8, -2.6, 5.8);
  } else if (skin === 'austria') {
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(5.2, -9.5, 2.8, 12.5);
    drawAustrianTriband(ctx, 6.8, -3.5, 6.4, 4.4);
  } else if (skin === 'britain') {
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(5.2, -9.5, 2.8, 12.5);
    drawUnionJack(ctx, 6.8, -3.5, 6.8, 4.6);
  } else if (skin === 'italy') {
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(5.2, -9.5, 2.8, 12.5);
    drawItalianTricolore(ctx, 6.8, -3.5, 6.6, 4.5);
  } else {
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(5.2, -9.5, 2.8, 12.5);
  }

  // Large Spoked Field Wheel (reinforced heavy steel wheel for Bulgaria)
  ctx.save();
  ctx.translate(2, 6);
  ctx.rotate(wheelAngle);
  const wheelRadius = isHeavyBulgaria ? 10.6 : 9.5;

  // Outer iron tire & wooden rim
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = isHeavyBulgaria ? 5.0 : 4.2;
  ctx.beginPath();
  ctx.arc(0, 0, wheelRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = isHeavyBulgaria ? '#49473E' : '#6F4C2B';
  ctx.lineWidth = isHeavyBulgaria ? 2.8 : 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, wheelRadius, 0, Math.PI * 2);
  ctx.stroke();

  // 8 spokes
  ctx.strokeStyle = isHeavyBulgaria ? '#3B3A32' : '#5C3C20';
  ctx.lineWidth = isHeavyBulgaria ? 1.8 : 1.4;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * (wheelRadius - 1), Math.sin(a) * (wheelRadius - 1));
    ctx.stroke();
  }

  // Brass axle hub
  ctx.fillStyle = pal.accent;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, isHeavyBulgaria ? 3.4 : 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawEarlyTankSprite(
  ctx: CanvasRenderingContext2D,
  team: Team,
  pal: TeamPalette,
  state: UnitState,
  animTime: number,
  skin: UnitSkin = 'germany',
  reloadProgress = 0
) {
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 15.5, 27, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -23);
  }

  const chug = Math.sin(animTime * (isMoving || isRetreat ? 22 : 9)) * 0.7;
  const rock = isAttack
    ? -Math.sin(Math.min(1, (animTime * 4) % 1) * Math.PI) * 0.07
    : isMoving
    ? Math.sin(animTime * 5) * 0.03
    : isRetreat
    ? -0.05 + Math.sin(animTime * 8) * 0.025
    : 0;

  ctx.save();
  ctx.translate(0, chug);
  ctx.rotate(rock);

  // Exhaust pipe on roof
  ctx.fillStyle = '#2B2B2B';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.3;
  ctx.fillRect(-13, -15, 3.5, 6);
  ctx.strokeRect(-13, -15, 3.5, 6);

  // Exhaust smoke (subtle idle puff vs thick black engine smoke on retreat!)
  if (isRetreat) {
    for (let i = 0; i < 3; i++) {
      const p = ((animTime * 2.2 + i * 0.33) % 1);
      ctx.fillStyle = `rgba(38, 36, 34, ${(1 - p) * 0.72})`;
      ctx.beginPath();
      ctx.arc(-12 - p * 12, -16 - p * 14, 3.2 + p * 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Engine spark flicker
    if (Math.sin(animTime * 36) > 0.3) {
      ctx.fillStyle = '#FF922B';
      ctx.beginPath();
      ctx.arc(-11, -16, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const p = (animTime * 1.3) % 1;
    ctx.fillStyle = `rgba(175, 175, 170, ${(1 - p) * 0.35})`;
    ctx.beginPath();
    ctx.arc(-12 - p * 6, -16 - p * 8, 2.2 + p * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iconic WWI Mark I / Mark IV Rhomboid Hull + Continuous Wrap-Around Track Frame
  ctx.fillStyle = '#2B2A28';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, 6);
  ctx.lineTo(-16, -9);
  ctx.lineTo(8, -11.5);
  ctx.lineTo(24, -1.5);
  ctx.lineTo(18, 13);
  ctx.lineTo(-17, 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Animated caterpillar track cleats around top & bottom runs
  const cleatSpeed = isMoving ? 24 : isRetreat ? -22 : 0;
  const cleatOffset = ((animTime * cleatSpeed) % 7 + 7) % 7;
  ctx.strokeStyle = '#6B6760';
  ctx.lineWidth = 1.6;
  // Bottom track cleats
  for (let x = -16 + cleatOffset; x <= 17; x += 7) {
    ctx.beginPath();
    ctx.moveTo(x, 11.2);
    ctx.lineTo(x, 13.8);
    ctx.stroke();
  }
  // Top track cleats
  for (let x = -14 + cleatOffset; x <= 8; x += 7) {
    ctx.beginPath();
    ctx.moveTo(x, -11.8);
    ctx.lineTo(x, -9.2);
    ctx.stroke();
  }

  // Inner Armored Steel Side Plate (Rhomboid Cutout)
  ctx.fillStyle = pal.hull;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-17, 5);
  ctx.lineTo(-12.5, -6);
  ctx.lineTo(7, -8);
  ctx.lineTo(19, -0.5);
  ctx.lineTo(14.5, 9.5);
  ctx.lineTo(-13.5, 9.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper highlight plate
  ctx.fillStyle = pal.hullLight;
  ctx.beginPath();
  ctx.moveTo(-12, -5.5);
  ctx.lineTo(6.5, -7.2);
  ctx.lineTo(16.5, -0.8);
  ctx.lineTo(-13.5, -0.8);
  ctx.closePath();
  ctx.fill();

  // Authentic WWI painted national identification bands at nose
  if (skin === 'bulgaria') {
    // Bulgarian White - Green - Red tricolore stripes
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(9.5, -5.8, 3.0, 14.5);
    ctx.fillStyle = '#1E824C';
    ctx.fillRect(12.5, -4.4, 2.6, 13);
    ctx.fillStyle = '#C93636';
    ctx.fillRect(15.1, -3.1, 2.6, 11.2);
  } else if (skin === 'austria') {
    // Austro-Hungarian Red - White - Red identification stripes
    ctx.fillStyle = '#C83232';
    ctx.fillRect(9.5, -5.8, 3.0, 14.5);
    ctx.fillStyle = '#F4F3EE';
    ctx.fillRect(12.5, -4.4, 2.6, 13);
    ctx.fillStyle = '#C83232';
    ctx.fillRect(15.1, -3.1, 2.6, 11.2);
  } else if (skin === 'britain') {
    // British WWI Mark IV tank Red - White - Red nose identification stripes
    ctx.fillStyle = '#D62828';
    ctx.fillRect(9.5, -5.8, 3.0, 14.5);
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(12.5, -4.4, 2.6, 13);
    ctx.fillStyle = '#D62828';
    ctx.fillRect(15.1, -3.1, 2.6, 11.2);
  } else if (skin === 'italy') {
    // Italian Green - White - Red tricolore nose stripes
    ctx.fillStyle = '#1D8A4E';
    ctx.fillRect(9.5, -5.8, 3.0, 14.5);
    ctx.fillStyle = '#F4F5F7';
    ctx.fillRect(12.5, -4.4, 2.6, 13);
    ctx.fillStyle = '#D62828';
    ctx.fillRect(15.1, -3.1, 2.6, 11.2);
  } else if (team === 'red') {
    // Imperial German Black - White - Red stripes
    ctx.fillStyle = '#15171B';
    ctx.fillRect(9.5, -5.8, 3.0, 14.5);
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(12.5, -4.4, 2.6, 13);
    ctx.fillStyle = '#C93636';
    ctx.fillRect(15.1, -3.1, 2.6, 11.2);
  } else {
    // French Entente Blue - White - Red Tricolore stripes
    ctx.fillStyle = '#255BB5';
    ctx.fillRect(9.5, -5.8, 3.0, 14.5);
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(12.5, -4.4, 2.6, 13);
    ctx.fillStyle = '#D92B2B';
    ctx.fillRect(15.1, -3.1, 2.6, 11.2);
  }

  // Rivets along side armor
  ctx.fillStyle = pal.hullDark;
  for (let rx = -11; rx <= 7; rx += 4.5) {
    ctx.fillRect(rx, 6.8, 1.4, 1.4);
  }

  // Side Sponson Turret with 6-Pounder Naval Gun
  const gunRecoil = isAttack
    ? -Math.sin(Math.min(1, (animTime * 4) % 1) * Math.PI) * 4.5
    : 0;

  ctx.fillStyle = pal.hullDark;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  roundedRectPath(ctx, -5, -3.8, 12.5, 9, 2);
  ctx.fill();
  ctx.stroke();

  // National emblem on sponson
  if (skin === 'bulgaria') {
    drawBulgarianCoatOfArms(ctx, -0.5, 1.0, 6.4);
  } else if (skin === 'austria') {
    drawAustrianTriband(ctx, -0.5, 0.8, 7.6, 5.1);
  } else if (skin === 'britain') {
    drawUnionJack(ctx, -0.5, 0.8, 8.2, 5.4);
  } else if (skin === 'italy') {
    drawItalianTricolore(ctx, -0.5, 0.8, 8.0, 5.2);
  } else if (team === 'red') {
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(-3.6, -2.2, 6.2, 6.2);
    ctx.fillStyle = '#14161A';
    ctx.fillRect(-1.4, -2.0, 1.8, 5.8);
    ctx.fillRect(-3.4, 0.0, 5.8, 1.8);
  } else {
    ctx.fillStyle = '#D92B2B';
    ctx.beginPath();
    ctx.arc(-0.5, 0.8, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EFECE4';
    ctx.beginPath();
    ctx.arc(-0.5, 0.8, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#255BB5';
    ctx.beginPath();
    ctx.arc(-0.5, 0.8, 1.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sponson 6-pounder cannon barrel
  ctx.save();
  ctx.translate(7 + gunRecoil, 0.5);
  if (isReload) {
    ctx.rotate(Math.sin(reloadProgress * Math.PI) * 0.09);
  }
  ctx.fillStyle = '#25282B';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.fillRect(0, -1.8, 15, 3.6);
  ctx.strokeRect(0, -1.8, 15, 3.6);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(13, -2.1, 2.2, 4.2);

  if (isReload) {
    // Open sponson breech glow + brass 6-pounder shell sliding in + thin cooling smoke
    const openGlow = Math.sin(reloadProgress * Math.PI);
    ctx.fillStyle = `rgba(251, 191, 36, ${openGlow * 0.75})`;
    ctx.fillRect(-1.8, -1.5, 2.2, 3.0);
    if (reloadProgress < 0.7) {
      const slide = reloadProgress / 0.7;
      ctx.fillStyle = '#EAB308';
      ctx.fillRect(-4.5 + slide * 4.5, -1.0, 3.4, 2.0);
    }
    const vent = (reloadProgress * 2) % 1;
    ctx.fillStyle = `rgba(220, 224, 230, ${(1 - vent) * 0.45})`;
    ctx.beginPath();
    ctx.arc(15.5, -2.5 - vent * 5, 1.8 + vent * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isAttack) {
    drawMuzzleFlash(ctx, 16, 0, 10.5, animTime);
  }
  ctx.restore();

  // Commander cupola visor slit on top
  ctx.fillStyle = pal.hullDark;
  ctx.fillRect(-5, -13.5, 10, 3.5);
  ctx.strokeRect(-5, -13.5, 10, 3.5);
  ctx.fillStyle = '#111';
  ctx.fillRect(-1, -12.3, 4.5, 1.2);

  ctx.restore();
}

function drawArmouredCarSprite(
  ctx: CanvasRenderingContext2D,
  team: Team,
  pal: TeamPalette,
  state: UnitState,
  animTime: number,
  skin: UnitSkin = 'germany',
  reloadProgress = 0
) {
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 14.5, 22, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -24);
  }

  // Subtle speed lines behind fast armored scout
  if (isMoving) {
    ctx.save();
    ctx.strokeStyle = 'rgba(240, 248, 255, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    const shift = (animTime * 26) % 8;
    ctx.beginPath();
    ctx.moveTo(-22 - shift, -6);
    ctx.lineTo(-30 - shift, -6);
    ctx.moveTo(-24 - ((shift + 4) % 8), 2);
    ctx.lineTo(-33 - ((shift + 4) % 8), 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  if (isRetreat) {
    ctx.scale(-1, 1);
  }

  const wheelSpeed = isMoving ? 15 : isRetreat ? 17 : 0;
  const wheelAngle = animTime * wheelSpeed;
  const bounce =
    isMoving || isRetreat
      ? Math.sin(animTime * 24) * 0.75
      : isAttack
      ? Math.sin(animTime * 34) * 0.45
      : Math.sin(animTime * 4) * 0.25;
  const pitch = isAttack
    ? -0.025 + Math.sin(animTime * 28) * 0.015
    : isMoving
    ? Math.sin(animTime * 9) * 0.02
    : isRetreat
    ? -0.035
    : 0;

  // Rear exhaust puff
  if (isRetreat) {
    for (let i = 0; i < 3; i++) {
      const p = (animTime * 2.4 + i * 0.33) % 1;
      ctx.fillStyle = `rgba(38, 36, 34, ${(1 - p) * 0.72})`;
      ctx.beginPath();
      ctx.arc(-20 - p * 11, 5 - p * 9, 2.8 + p * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const p = (animTime * (isMoving ? 2.4 : 1.2)) % 1;
    ctx.fillStyle = `rgba(182, 180, 174, ${(1 - p) * (isMoving ? 0.42 : 0.26)})`;
    ctx.beginPath();
    ctx.arc(-20 - p * 8, 6 - p * 5, 1.8 + p * 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(0, bounce);
  ctx.rotate(pitch);

  // Under-chassis steel frame & exhaust pipe
  ctx.fillStyle = '#252626';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-19.5, 4.5, 38, 3.5);
  ctx.strokeRect(-19.5, 4.5, 38, 3.5);

  // Front armored bumper
  ctx.fillStyle = '#36383B';
  ctx.fillRect(18.5, 3.5, 3.2, 4.5);
  ctx.strokeRect(18.5, 3.5, 3.2, 4.5);

  // Main WWI Rolls-Royce / Ehrhardt style armored body & sloped engine bonnet
  ctx.fillStyle = pal.hull;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-18.5, 6);
  ctx.lineTo(-18.5, -4.5);
  ctx.lineTo(-14.5, -6.2);
  ctx.lineTo(3.5, -6.2);
  ctx.lineTo(6.2, -3.5);
  ctx.lineTo(18.5, -2.2);
  ctx.lineTo(19.5, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top highlight beveled plate on cabin & bonnet
  ctx.fillStyle = pal.hullLight;
  ctx.beginPath();
  ctx.moveTo(-14.2, -5.4);
  ctx.lineTo(3.2, -5.4);
  ctx.lineTo(5.6, -2.8);
  ctx.lineTo(17.6, -1.6);
  ctx.lineTo(17.6, 0.2);
  ctx.lineTo(-17.4, 0.2);
  ctx.lineTo(-17.4, -3.8);
  ctx.closePath();
  ctx.fill();

  // Armored radiator shutter grille at front nose + brass headlamp
  ctx.fillStyle = '#2A2C2E';
  ctx.fillRect(16.6, -1.2, 2.2, 5.8);
  ctx.strokeStyle = '#565A5F';
  ctx.lineWidth = 0.8;
  for (let gy = -0.2; gy <= 3.6; gy += 1.6) {
    ctx.beginPath();
    ctx.moveTo(16.7, gy);
    ctx.lineTo(18.7, gy);
    ctx.stroke();
  }
  ctx.fillStyle = '#EAB308';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(19.2, -2.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sloped driver's visor slit & side armor panel seams
  ctx.fillStyle = pal.hullDark;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.1;
  ctx.fillRect(2.2, -4.5, 4.4, 3.0);
  ctx.strokeRect(2.2, -4.5, 4.4, 3.0);
  ctx.fillStyle = '#111417';
  ctx.fillRect(3.2, -3.6, 2.8, 1.1);

  // Rivets along side armor plate
  ctx.fillStyle = pal.hullDark;
  for (let rx = -15.5; rx <= 13; rx += 4.6) {
    ctx.fillRect(rx, 3.4, 1.2, 1.2);
  }

  // Painted national hull markings & insignia
  if (skin === 'bulgaria') {
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(9.5, -1.8, 2.1, 6.2);
    ctx.fillStyle = '#1E824C';
    ctx.fillRect(11.6, -1.6, 2.1, 6.0);
    ctx.fillStyle = '#C93636';
    ctx.fillRect(13.7, -1.4, 2.1, 5.8);
    drawBulgarianCoatOfArms(ctx, -6.5, 0.2, 5.4);
  } else if (skin === 'austria') {
    ctx.fillStyle = '#C83232';
    ctx.fillRect(9.5, -1.8, 2.1, 6.2);
    ctx.fillStyle = '#F4F3EE';
    ctx.fillRect(11.6, -1.6, 2.1, 6.0);
    ctx.fillStyle = '#C83232';
    ctx.fillRect(13.7, -1.4, 2.1, 5.8);
    drawAustrianTriband(ctx, -6.5, 0.2, 7.0, 4.6);
  } else if (skin === 'britain') {
    ctx.fillStyle = '#D62828';
    ctx.fillRect(9.5, -1.8, 2.1, 6.2);
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(11.6, -1.6, 2.1, 6.0);
    ctx.fillStyle = '#D62828';
    ctx.fillRect(13.7, -1.4, 2.1, 5.8);
    drawUnionJack(ctx, -6.5, 0.2, 7.4, 4.8);
  } else if (skin === 'italy') {
    ctx.fillStyle = '#1D8A4E';
    ctx.fillRect(9.5, -1.8, 2.1, 6.2);
    ctx.fillStyle = '#F4F5F7';
    ctx.fillRect(11.6, -1.6, 2.1, 6.0);
    ctx.fillStyle = '#D62828';
    ctx.fillRect(13.7, -1.4, 2.1, 5.8);
    drawItalianTricolore(ctx, -6.5, 0.2, 7.2, 4.6);
  } else if (team === 'red') {
    ctx.fillStyle = '#15171B';
    ctx.fillRect(9.5, -1.8, 2.1, 6.2);
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(11.6, -1.6, 2.1, 6.0);
    ctx.fillStyle = '#C93636';
    ctx.fillRect(13.7, -1.4, 2.1, 5.8);
    // Imperial German Iron Cross
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(-9.2, -2.5, 5.4, 5.4);
    ctx.fillStyle = '#14161A';
    ctx.fillRect(-7.3, -2.3, 1.6, 5.0);
    ctx.fillRect(-9.0, -0.6, 5.0, 1.6);
  } else {
    ctx.fillStyle = '#255BB5';
    ctx.fillRect(9.5, -1.8, 2.1, 6.2);
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(11.6, -1.6, 2.1, 6.0);
    ctx.fillStyle = '#D92B2B';
    ctx.fillRect(13.7, -1.4, 2.1, 5.8);
    // French Entente cockade
    ctx.fillStyle = '#D92B2B';
    ctx.beginPath();
    ctx.arc(-6.5, 0.2, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EFECE4';
    ctx.beginPath();
    ctx.arc(-6.5, 0.2, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#255BB5';
    ctx.beginPath();
    ctx.arc(-6.5, 0.2, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arched steel wheel mudguards/fenders
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-11.5, 8.2, 6.8, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(12.2, 8.2, 6.8, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.strokeStyle = pal.hullDark;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(-11.5, 8.2, 6.8, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(12.2, 8.2, 6.8, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  // Cylindrical Rotating Roof Machine Gun Turret
  const mgJitter = isAttack ? Math.sin(animTime * 54) * 1.3 : 0;
  ctx.fillStyle = pal.hullDark;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  roundedRectPath(ctx, -10.5, -13.5, 12.5, 7.6, 2.2);
  ctx.fill();
  ctx.stroke();

  // Turret beveled top & viewing slit
  ctx.fillStyle = pal.hullLight;
  ctx.fillRect(-9.2, -12.8, 9.8, 2.2);
  ctx.fillStyle = '#141618';
  ctx.fillRect(-4.5, -10.0, 3.8, 1.2);

  // Turret roof cupola hatch (flips open during reload!)
  ctx.save();
  ctx.translate(-9.2, -13.5);
  const hatchAngle = isReload ? -Math.sin(reloadProgress * Math.PI) * 1.25 : 0;
  ctx.rotate(hatchAngle);
  ctx.fillStyle = pal.hull;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.fillRect(0, -2.0, 7.5, 2.0);
  ctx.strokeRect(0, -2.0, 7.5, 2.0);
  ctx.restore();

  // Turret-mounted water-cooled Vickers/Maxim heavy machine gun
  ctx.save();
  ctx.translate(2.0 + mgJitter, -10.0);
  if (isReload) {
    ctx.rotate(-Math.sin(reloadProgress * Math.PI) * 0.14);
  }
  // Heavy water-cooled barrel jacket
  ctx.fillStyle = '#3A3E42';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.fillRect(0, -2.1, 14.5, 4.0);
  ctx.strokeRect(0, -2.1, 14.5, 4.0);
  // Brass cooling band & protruding muzzle
  ctx.fillStyle = pal.accent;
  ctx.fillRect(10.5, -2.1, 2.2, 4.0);
  ctx.fillStyle = '#1E2022';
  ctx.fillRect(14.5, -1.0, 4.5, 2.0);
  ctx.strokeRect(14.5, -1.0, 4.5, 2.0);

  if (isReload) {
    // Gunner lifting fresh brass ammo belt into turret MG feed + cooling steam puff
    const lift = Math.sin(reloadProgress * Math.PI);
    ctx.strokeStyle = '#EAB308';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-5.5, -2.2 - lift * 3.8);
    ctx.quadraticCurveTo(-2.0, -5.2 - lift * 3.5, 1.5, -1.4);
    ctx.stroke();

    const steam = (reloadProgress * 2.2) % 1;
    ctx.fillStyle = `rgba(226, 232, 240, ${(1 - steam) * 0.55})`;
    ctx.beginPath();
    ctx.arc(8.5, -3.5 - steam * 5.5, 1.6 + steam * 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isAttack) {
    drawMuzzleFlash(ctx, 19.5, 0, 8.2, animTime);
    // Ejecting brass shell casings from turret MG
    const cPhase = (animTime * 11) % 1;
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-1.5 - cPhase * 7, -3.5 - Math.sin(cPhase * Math.PI) * 5, 2.0, 1.1);
  }
  ctx.restore();

  ctx.restore(); // end chassis bounce/pitch

  // Draw rugged armored artillery wheels (rear + front) with spinning spokes
  const drawArmouredWheel = (wx: number, wy: number) => {
    ctx.save();
    ctx.translate(wx, wy);
    // Thick black rubber tire
    ctx.fillStyle = '#1C1D1F';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Armored steel disc rim
    ctx.fillStyle = pal.hullDark;
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();

    // Rotating spokes/bolts
    ctx.rotate(wheelAngle);
    ctx.strokeStyle = pal.hullLight;
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 3.1, Math.sin(a) * 3.1);
      ctx.stroke();
    }

    // Center hubcap
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(0, 0, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawArmouredWheel(-11.5, 8.6);
  drawArmouredWheel(12.2, 8.6);

  ctx.restore();
}

function drawBicycleSprite(
  ctx: CanvasRenderingContext2D,
  team: Team,
  pal: TeamPalette,
  state: UnitState,
  animTime: number,
  skin: UnitSkin = 'france',
  reloadProgress = 0
) {
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 17, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -26);
  }

  // Subtle wind streaks behind speeding cyclist
  if (isMoving) {
    ctx.save();
    ctx.strokeStyle = 'rgba(240, 248, 255, 0.5)';
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    const shift = (animTime * 28) % 8;
    ctx.beginPath();
    ctx.moveTo(-18 - shift, -8);
    ctx.lineTo(-27 - shift, -8);
    ctx.moveTo(-20 - ((shift + 4) % 8), 1);
    ctx.lineTo(-30 - ((shift + 4) % 8), 1);
    ctx.moveTo(-17 - shift, 8);
    ctx.lineTo(-24 - shift, 8);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  if (isRetreat) {
    ctx.scale(-1, 1);
  }

  const wheelSpeed = isMoving ? 14 : isRetreat ? 16 : 0;
  const wheelAngle = animTime * wheelSpeed;
  const pedalAngle = animTime * (isMoving ? 13 : isRetreat ? 15 : 0);
  const bounce =
    isMoving || isRetreat
      ? Math.sin(animTime * 22) * 0.75
      : state === 'idle'
      ? Math.sin(animTime * 2.5) * 0.35
      : 0;
  const recoil = isAttack ? -Math.abs(Math.sin(animTime * 24)) * 2.0 : 0;

  ctx.translate(0, bounce);

  // Helper to draw a crisp spoked bicycle wheel
  const drawWheel = (wx: number, wy: number) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(wheelAngle);

    // Outer tire
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, 6.6, 0, Math.PI * 2);
    ctx.stroke();

    // Inner steel rim
    ctx.strokeStyle = '#9BA5B0';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
    ctx.stroke();

    // 6 spinning spokes
    ctx.strokeStyle = 'rgba(220, 228, 236, 0.7)';
    ctx.lineWidth = 0.85;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 5.2, Math.sin(a) * 5.2);
      ctx.stroke();
    }

    // Hub
    ctx.fillStyle = '#D2D8DF';
    ctx.beginPath();
    ctx.arc(0, 0, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Rear & Front Spoked Wheels
  drawWheel(-11, 7.2);
  drawWheel(11, 7.2);

  // Back leg (pedaling behind frame)
  const backFootX = -1.5 + Math.cos(pedalAngle + Math.PI) * 3.4;
  const backFootY = 7.2 + Math.sin(pedalAngle + Math.PI) * 3.4;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-4.5, -2.5);
  ctx.lineTo((backFootX - 1) * 0.65, 2.2);
  ctx.lineTo(isMoving || isRetreat ? backFootX : -3.5, isMoving || isRetreat ? backFootY : 9.5);
  ctx.stroke();
  ctx.strokeStyle = pal.coatDark;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // WWI Military Folding-Bicycle Steel Frame
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  // Rear triangle + seat tube + top/down tubes + front fork
  ctx.moveTo(-11, 7.2);
  ctx.lineTo(-1.5, 7.2);
  ctx.lineTo(-5.2, -3.2);
  ctx.lineTo(-11, 7.2);
  ctx.moveTo(-5.2, -2.2);
  ctx.lineTo(6.8, -3.2);
  ctx.lineTo(-1.5, 7.2);
  ctx.moveTo(11, 7.2);
  ctx.lineTo(6.2, -6.5);
  ctx.stroke();

  // Metallic frame highlight
  ctx.strokeStyle = '#536270';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Handlebars curving toward rider
  ctx.strokeStyle = '#B8C2CC';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(6.2, -6.5);
  ctx.lineTo(3.2, -7.2);
  ctx.stroke();

  // Leather saddle
  ctx.fillStyle = '#4A2F1B';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(-5.5, -3.6, 3.6, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rider Torso (French blue uniform leaning forward over bike)
  ctx.save();
  ctx.translate(-3.8, -5.2);
  ctx.rotate(isMoving ? 0.34 : isRetreat ? 0.42 : isAttack ? 0.14 : 0.18);

  // Small cyclist haversack on back
  ctx.fillStyle = '#5E4B37';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  roundedRectPath(ctx, -6.8, -8.5, 4.4, 7.2, 1.3);
  ctx.fill();
  ctx.stroke();

  // Blue French cyclist jacket
  ctx.fillStyle = pal.coat;
  ctx.beginPath();
  ctx.moveTo(-4, -9.5);
  ctx.lineTo(4.2, -9.5);
  ctx.lineTo(5, 2.5);
  ctx.lineTo(-4.5, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Coat highlight & red French collar tabs
  ctx.fillStyle = pal.coatLight;
  ctx.fillRect(-0.8, -8.5, 2.8, 9.5);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(-2.8, -9.2, 2, 1.4);
  ctx.fillRect(1.2, -9.2, 2, 1.4);

  // Leather waist belt
  ctx.fillStyle = '#3B2B1E';
  ctx.fillRect(-4.3, -1.5, 9, 1.8);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(0.6, -1.6, 2, 2.0);

  // Left arm gripping the handlebars
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(1.8, -6.8);
  ctx.lineTo(8.5, -2.2);
  ctx.stroke();
  ctx.strokeStyle = pal.coatDark;
  ctx.lineWidth = 1.9;
  ctx.stroke();

  // Handlebar pennant for Britain & Italy skins
  if (skin === 'britain') {
    drawUnionJack(ctx, 8.8, -5.2, 5.4, 3.6);
  } else if (skin === 'italy') {
    drawItalianTricolore(ctx, 8.8, -5.2, 5.4, 3.6);
  }

  // Head + Cap/Helmet
  drawHelmet(ctx, 0.8, -13.2, team, pal, isRetreat ? -0.18 : -0.1, skin);

  // Right arm + WWI Pistol
  ctx.save();
  if (isAttack) {
    // Extended arm firing revolver straight ahead
    ctx.translate(2 + recoil, -7.2);
    ctx.rotate(-0.14);
    // Sleeve
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(9.5, -0.5);
    ctx.stroke();
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 2.0;
    ctx.stroke();
    // Revolver grip & barrel
    ctx.fillStyle = '#5E3A20';
    ctx.fillRect(9.2, -0.5, 2.4, 3.6);
    ctx.fillStyle = '#2B3036';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.0;
    ctx.fillRect(9.5, -2.2, 6.8, 2.1);
    ctx.strokeRect(9.5, -2.2, 6.8, 2.1);
    drawMuzzleFlash(ctx, 16.8, -1.1, 5.8, animTime);
  } else if (isRetreat) {
    // Both hands tight on handlebars sprinting away
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(1.5, -6.5);
    ctx.lineTo(8.8, -2.4);
    ctx.stroke();
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 2.0;
    ctx.stroke();
  } else if (isMoving) {
    // Pistol held raised forward ready to open fire while speeding
    ctx.translate(1.5, -6.8);
    ctx.rotate(-0.32);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(8.2, -1);
    ctx.stroke();
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 2.0;
    ctx.stroke();
    ctx.fillStyle = '#5E3A20';
    ctx.fillRect(8.0, -1.0, 2.2, 3.2);
    ctx.fillStyle = '#2B3036';
    ctx.fillRect(8.2, -2.5, 5.8, 1.9);
  } else if (isReload) {
    // Revolver cylinder swung open, ejecting brass & snapping shut
    const swing = Math.sin(reloadProgress * Math.PI);
    ctx.translate(1.2, -6.2);
    ctx.rotate(0.28 * swing - 0.18);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(7.2, -0.5);
    ctx.stroke();
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.fillStyle = '#5E3A20';
    ctx.fillRect(7.0, -0.6, 2.2, 3.0);
    ctx.fillStyle = '#2B3036';
    ctx.fillRect(7.2, -2.1, 5.2, 1.8);
    // Open cylinder & brass speedloader
    ctx.fillStyle = '#EAB308';
    ctx.fillRect(7.8, -3.4 + swing * 1.4, 2.0, 1.6);
    if (reloadProgress < 0.55) {
      const c = reloadProgress / 0.55;
      ctx.fillStyle = `rgba(243, 205, 92, ${1 - c})`;
      ctx.fillRect(7.5, -1 + c * 6.5, 1.8, 1.0);
    }
  } else {
    // Idle: pistol held angled at ready
    ctx.translate(1.2, -6.2);
    ctx.rotate(-0.55);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(7.5, -0.5);
    ctx.stroke();
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.fillStyle = '#5E3A20';
    ctx.fillRect(7.2, -0.6, 2.2, 3.0);
    ctx.fillStyle = '#2B3036';
    ctx.fillRect(7.4, -2.1, 5.5, 1.8);
  }
  ctx.restore();

  ctx.restore(); // rider torso

  // Front leg (pedaling in foreground)
  const frontFootX = -1.5 + Math.cos(pedalAngle) * 3.4;
  const frontFootY = 7.2 + Math.sin(pedalAngle) * 3.4;
  const kneeX = isMoving || isRetreat ? -0.5 + Math.cos(pedalAngle - 0.8) * 2.5 : -0.5;
  const kneeY = isMoving || isRetreat ? 1.8 + Math.sin(pedalAngle - 0.8) * 1.8 : 2.5;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-4.2, -2.2);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(isMoving || isRetreat ? frontFootX : -1.5, isMoving || isRetreat ? frontFootY : 12.2);
  ctx.stroke();
  ctx.strokeStyle = pal.coat;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Boot
  ctx.fillStyle = '#251D17';
  ctx.beginPath();
  ctx.ellipse(
    isMoving || isRetreat ? frontFootX + 0.8 : -0.5,
    isMoving || isRetreat ? frontFootY + 0.6 : 12.5,
    2.7,
    1.5,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.restore();
}

function drawStahlhelm(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pal: TeamPalette,
  tilt = 0,
  skin: UnitSkin = 'germany'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // Head / face
  ctx.fillStyle = pal.skin;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 1, 4.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // M1916 / M1917 Steel Helmet (olive-feldgrau on Bulgaria, pike-grey on Austria, charcoal-black on Germany)
  ctx.fillStyle =
    skin === 'bulgaria'
      ? '#464536'
      : skin === 'austria'
      ? '#626970'
      : '#25292E';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, -1.2, 5.4, Math.PI, 0);
  ctx.lineTo(6.3, 0.3); // front steel brow visor
  ctx.lineTo(4.2, 0.5);
  ctx.lineTo(1.8, 1.8);
  ctx.lineTo(-5.8, 2.2); // flared coal-scuttle rear neck skirt
  ctx.lineTo(-6.5, 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Metallic steel highlight along crown
  ctx.fillStyle =
    skin === 'bulgaria'
      ? '#67644E'
      : skin === 'austria'
      ? '#889099'
      : '#4B525C';
  ctx.beginPath();
  ctx.ellipse(-1.1, -3.7, 2.5, 1.1, -0.25, 0, Math.PI * 2);
  ctx.fill();

  if (skin === 'bulgaria') {
    // Bulgarian white-green-red helmet shield decal
    ctx.fillStyle = '#F2EFE6';
    ctx.fillRect(-2.6, -1.5, 2.2, 0.8);
    ctx.fillStyle = '#1E824C';
    ctx.fillRect(-2.6, -0.7, 2.2, 0.8);
    ctx.fillStyle = '#C93636';
    ctx.fillRect(-2.6, 0.1, 2.2, 0.8);
  } else if (skin === 'austria') {
    // Austrian red-white-red helmet shield decal + brass lug
    ctx.fillStyle = '#C83232';
    ctx.fillRect(-2.6, -1.5, 2.2, 0.8);
    ctx.fillStyle = '#F4F3EE';
    ctx.fillRect(-2.6, -0.7, 2.2, 0.8);
    ctx.fillStyle = '#C83232';
    ctx.fillRect(-2.6, 0.1, 2.2, 0.8);
  } else {
    // Chin strap / side vent lug
    ctx.fillStyle = '#D9B04A';
    ctx.beginPath();
    ctx.arc(-1.8, -0.7, 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawStickGrenade(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Wooden handle
  ctx.fillStyle = '#7C542F';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.0;
  ctx.fillRect(-5.5, -0.9, 6.2, 1.8);
  ctx.strokeRect(-5.5, -0.9, 6.2, 1.8);
  // Dark steel explosive canister head
  ctx.fillStyle = '#2A2E33';
  ctx.fillRect(0.6, -2.1, 4.2, 4.2);
  ctx.strokeRect(0.6, -2.1, 4.2, 4.2);
  // Red warning stripe on head
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(1.8, -1.8, 1.1, 3.6);
  ctx.restore();
}

function drawStormtrooperSprite(
  ctx: CanvasRenderingContext2D,
  pal: TeamPalette,
  state: UnitState,
  animTime: number,
  skin: UnitSkin = 'germany',
  reloadProgress = 0
) {
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 13, 10.5, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -22);
  }

  // High-speed assault sprint streaks (same pace as bayonet charge)
  if (isMoving) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 224, 170, 0.52)';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    const shimmer = (animTime * 20) % 6;
    ctx.beginPath();
    ctx.moveTo(-11 - shimmer, -8);
    ctx.lineTo(-18 - shimmer, -8);
    ctx.moveTo(-13 - ((shimmer + 3) % 6), -1);
    ctx.lineTo(-21 - ((shimmer + 3) % 6), -1);
    ctx.moveTo(-10 - shimmer, 5);
    ctx.lineTo(-16 - shimmer, 5);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  if (isRetreat) {
    ctx.scale(-1, 1);
  }

  const stridePhase = isRetreat ? animTime * 15 : animTime * 17;
  const legSwing = isMoving || isRetreat ? Math.sin(stridePhase) * 7.2 : 0;
  const bob =
    isMoving || isRetreat
      ? Math.abs(Math.sin(stridePhase)) * -2.8
      : state === 'idle'
      ? Math.sin(animTime * 2.8) * 0.6
      : 0;
  const attackBeat = (animTime * 1.45) % 1;
  const isThrowPhase = isAttack && attackBeat < 0.38;
  const crouch = isAttack ? 2.2 : isRetreat ? 1.5 : isMoving ? 1.8 : 0;
  const lean = isRetreat
    ? 0.24
    : isMoving
    ? 0.26
    : isThrowPhase
    ? -0.06
    : isAttack
    ? 0.1
    : 0.04;
  const recoil =
    isAttack && !isThrowPhase ? -Math.abs(Math.sin(animTime * 26)) * 2.2 : 0;

  // Back leg
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-1, 3 + bob + crouch);
  ctx.lineTo(-2 - legSwing, 12);
  ctx.stroke();
  ctx.strokeStyle = pal.coatDark;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Front leg
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(1.5, 3 + bob + crouch);
  ctx.lineTo(2 + legSwing, 12);
  ctx.stroke();
  ctx.strokeStyle = pal.coat;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Assault Boots
  ctx.fillStyle = '#251D17';
  ctx.beginPath();
  ctx.ellipse(-1.5 - legSwing, 12.5, 3, 1.7, 0, 0, Math.PI * 2);
  ctx.ellipse(2.5 + legSwing, 12.5, 3, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Upper body group
  ctx.save();
  ctx.translate(recoil * 0.4, bob + crouch);
  ctx.rotate(lean);

  // Stormtrooper assault canvas grenade haversack on back
  ctx.fillStyle = '#534A3B';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  roundedRectPath(ctx, -8.5, -7.5, 5.5, 9, 1.5);
  ctx.fill();
  ctx.stroke();

  // Dark stormtrooper tunic
  ctx.fillStyle = pal.coat;
  ctx.beginPath();
  ctx.moveTo(-4.8, -8.5);
  ctx.lineTo(4.8, -8.5);
  ctx.lineTo(6.4, 5);
  ctx.lineTo(-6, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Armored assault chest rig & bandolier grenade pouches
  ctx.fillStyle = '#333840';
  ctx.fillRect(-3.8, -6.8, 7.6, 5.2);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(-3.8, -6.8, 7.6, 5.2);

  // Assault insignia stripe on collar & shoulder
  ctx.fillStyle = skin === 'bulgaria' ? pal.stripe : '#DC2626';
  ctx.fillRect(-3.8, -8.3, 7.6, 1.6);

  if (skin === 'bulgaria') {
    drawBulgarianCoatOfArms(ctx, -1.6, -4.2, 3.6);
  } else if (skin === 'austria') {
    drawAustrianTriband(ctx, -1.6, -4.2, 3.8, 2.6);
  }

  // Leather belt + spare stick grenade tucked at waist
  ctx.fillStyle = '#3B2B1E';
  ctx.fillRect(-5.4, -0.5, 11, 2.2);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(0.8, -0.6, 2.2, 2.4);
  drawStickGrenade(ctx, -3.4, 0.2, 1.15);

  // Head & M1916 Stahlhelm
  drawStahlhelm(ctx, 0.5, -12.5, pal, isRetreat ? -0.15 : 0, skin);

  // Weapon & Grenade Throwing Arms
  ctx.save();
  if (isThrowPhase) {
    // Carbine slung low with left hand while right arm hurls Stielhandgranate
    ctx.save();
    ctx.translate(0.5, -2.5);
    ctx.rotate(0.45);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.1;
    ctx.fillRect(-4, -1, 11, 2.4);
    ctx.strokeRect(-4, -1, 11, 2.4);
    ctx.fillStyle = '#2B2D30';
    ctx.fillRect(6.5, -0.6, 7.5, 1.6);
    ctx.restore();

    // Throwing arm swinging forward overhead
    const throwProg = attackBeat / 0.38;
    const armAngle = -2.2 + throwProg * 1.9;
    ctx.save();
    ctx.translate(1.5, -7.2);
    ctx.rotate(armAngle);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(8.5, 0);
    ctx.stroke();
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 2.0;
    ctx.stroke();
    drawStickGrenade(ctx, 10.5, -0.8, 0.4 + throwProg * 1.5);
    ctx.restore();
  } else if (isAttack) {
    // Firing compact carbine / MP18 SMG in a 3-round burst
    ctx.translate(recoil, -5.0);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-2, -1, 10.5, 2.7);
    ctx.strokeRect(-2, -1, 10.5, 2.7);
    // Perforated SMG barrel shroud & side box magazine
    ctx.fillStyle = '#25282B';
    ctx.fillRect(8, -0.8, 10.5, 2.1);
    ctx.fillStyle = '#181A1D';
    ctx.fillRect(6, 1.3, 2.4, 3.6);
    // Hands
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(1.5, 0.6, 2.4, 0, Math.PI * 2);
    ctx.arc(8.0, 0.8, 2.2, 0, Math.PI * 2);
    ctx.fill();

    drawMuzzleFlash(ctx, 19.2, 0.2, 7.2, animTime);
  } else if (isRetreat) {
    ctx.translate(1, -2);
    ctx.rotate(0.55);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-5, -1, 12, 2.5);
    ctx.strokeRect(-5, -1, 12, 2.5);
    ctx.fillStyle = '#25282B';
    ctx.fillRect(6.5, -0.6, 7.5, 1.7);
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (isMoving) {
    // Sprinting assault posture with SMG/carbine held ready
    ctx.translate(2, -3.4);
    ctx.rotate(-0.12 + Math.sin(stridePhase) * 0.05);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-3.5, -1, 10.5, 2.6);
    ctx.strokeRect(-3.5, -1, 10.5, 2.6);
    ctx.fillStyle = '#25282B';
    ctx.fillRect(6.8, -0.7, 9.5, 1.9);
    ctx.fillStyle = '#181A1D';
    ctx.fillRect(5.2, 1.2, 2.2, 3.3);
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(1, 0.6, 2.4, 0, Math.PI * 2);
    ctx.arc(7.2, 0.6, 2.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (isReload) {
    // Swapping fresh MP18 stick magazine & prepping next stick grenade
    const magSlide = Math.max(0, 1 - reloadProgress * 1.45) * 5.2;
    ctx.translate(2, -3.2);
    ctx.rotate(-0.34);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-4, -1, 10.5, 2.6);
    ctx.strokeRect(-4, -1, 10.5, 2.6);
    ctx.fillStyle = '#25282B';
    ctx.fillRect(6.2, -0.7, 9, 1.9);
    // Sliding magazine into magwell
    ctx.fillStyle = '#181A1D';
    ctx.fillRect(4.8, 1.2 + magSlide, 2.2, 3.6);
    // Hand seating magazine
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(0, 0.6, 2.3, 0, Math.PI * 2);
    ctx.arc(5.8, 2.8 + magSlide * 0.7, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Idle: SMG/carbine held diagonally across chest + stick grenade ready
    ctx.translate(2, -3.0);
    ctx.rotate(-0.52);
    ctx.fillStyle = '#6B4226';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-4, -1, 10.5, 2.6);
    ctx.strokeRect(-4, -1, 10.5, 2.6);
    ctx.fillStyle = '#25282B';
    ctx.fillRect(6.2, -0.7, 9, 1.9);
    ctx.fillStyle = '#181A1D';
    ctx.fillRect(4.8, 1.2, 2.2, 3.2);
    ctx.fillStyle = pal.coatDark;
    ctx.beginPath();
    ctx.arc(0, 0.6, 2.3, 0, Math.PI * 2);
    ctx.arc(5.5, 0.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore(); // upper body
  ctx.restore();
}

function drawCavalrySprite(
  ctx: CanvasRenderingContext2D,
  team: Team,
  pal: TeamPalette,
  state: UnitState,
  animTime: number,
  skin: UnitSkin = 'germany',
  reloadProgress = 0
) {
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 14.5, 18.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -27);
  }

  // Intense wind speed lines during 244-speed cavalry charge
  if (isMoving) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 248, 220, 0.56)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    const shift = (animTime * 34) % 9;
    ctx.beginPath();
    ctx.moveTo(-19 - shift, -11);
    ctx.lineTo(-30 - shift, -11);
    ctx.moveTo(-22 - ((shift + 4) % 9), -1);
    ctx.lineTo(-34 - ((shift + 4) % 9), -1);
    ctx.moveTo(-18 - shift, 8);
    ctx.lineTo(-27 - shift, 8);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  if (isRetreat) {
    ctx.scale(-1, 1);
  }

  const gallopPhase = isMoving
    ? animTime * 19
    : isRetreat
    ? animTime * 20
    : animTime * 2.5;
  const gallopBob =
    isMoving || isRetreat
      ? Math.sin(gallopPhase) * 1.6
      : Math.sin(animTime * 2.4) * 0.4;
  const gallopPitch =
    isMoving || isRetreat ? Math.cos(gallopPhase) * 0.08 : 0;

  // Horse colors: dark charcoal charger for Central Powers, rich chestnut bay for Entente
  const horseCoat = team === 'red' ? '#4A382E' : '#7E4526';
  const horseDark = team === 'red' ? '#2D211B' : '#572D17';
  const horseMane = team === 'red' ? '#171412' : '#261810';

  ctx.translate(0, gallopBob);
  ctx.rotate(gallopPitch);

  // Flowing horse tail
  const tailWave = isMoving || isRetreat ? Math.sin(animTime * 18) * 2.4 : Math.sin(animTime * 3) * 0.6;
  ctx.fillStyle = horseMane;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-14, -2);
  ctx.quadraticCurveTo(-22, -1 + tailWave, -24, 5 + tailWave * 0.6);
  ctx.quadraticCurveTo(-19, 4 + tailWave * 0.4, -14, 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Far-side legs (darker)
  const frontSwing = isMoving || isRetreat ? Math.sin(gallopPhase) * 6.5 : 0;
  const backSwing = isMoving || isRetreat ? Math.sin(gallopPhase + Math.PI * 0.85) * 6.5 : 0;

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Far hind leg
  ctx.moveTo(-10, 2);
  ctx.lineTo(-11 - backSwing * 0.7, 13.5);
  // Far fore leg
  ctx.moveTo(9, 2);
  ctx.lineTo(10 + frontSwing * 0.7, 13.5);
  ctx.stroke();

  ctx.strokeStyle = horseDark;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Horse muscular barrel / torso
  ctx.fillStyle = horseCoat;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(-0.5, 0.5, 14.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Team saddle blanket & leather saddle
  ctx.fillStyle = pal.stripe;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-7, -5.2);
  ctx.lineTo(5, -5.2);
  ctx.lineTo(4, 1.8);
  ctx.lineTo(-8, 1.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (skin === 'bulgaria') {
    drawBulgarianCoatOfArms(ctx, -1.8, -1.6, 4.4);
  } else if (skin === 'austria') {
    drawAustrianTriband(ctx, -1.8, -1.4, 5.4, 3.6);
  } else if (skin === 'britain') {
    drawUnionJack(ctx, -1.8, -1.4, 5.8, 3.8);
  } else if (skin === 'italy') {
    drawItalianTricolore(ctx, -1.8, -1.4, 5.8, 3.8);
  }

  ctx.fillStyle = '#3B2314';
  ctx.beginPath();
  ctx.ellipse(-1.5, -5.4, 5.2, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Arched horse neck & head
  const headNod = isMoving || isRetreat ? Math.sin(gallopPhase) * 0.09 : Math.sin(animTime * 2.2) * 0.04;
  ctx.save();
  ctx.translate(10.5, -2.5);
  ctx.rotate(headNod);

  // Mane crest
  ctx.fillStyle = horseMane;
  ctx.beginPath();
  ctx.moveTo(-2, -3);
  ctx.lineTo(3, -11.5);
  ctx.lineTo(6.5, -10.5);
  ctx.lineTo(2, -1);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = horseCoat;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-3.5, 2.5);
  ctx.lineTo(3, -10);
  ctx.lineTo(7.8, -8.5);
  ctx.lineTo(4.2, 3.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horse head & muzzle
  ctx.beginPath();
  ctx.moveTo(2.5, -10.2);
  ctx.lineTo(7.5, -11.2);
  ctx.lineTo(13.2, -5.5);
  ctx.lineTo(11.4, -3.4);
  ctx.lineTo(4.8, -6.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ears
  ctx.beginPath();
  ctx.moveTo(4.5, -10.8);
  ctx.lineTo(5.8, -14.2);
  ctx.lineTo(7.2, -10.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Leather bridle & brass bit
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(10.5, -5.2);
  ctx.lineTo(6.5, -9.2);
  ctx.moveTo(10.5, -5.2);
  ctx.lineTo(-1, -4.5);
  ctx.stroke();

  // Eye
  ctx.fillStyle = '#141210';
  ctx.beginPath();
  ctx.arc(7.6, -8.8, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Near-side legs (foreground)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Near hind leg
  ctx.moveTo(-9.5, 2.5);
  ctx.lineTo(-10 + backSwing, 13.8);
  // Near fore leg
  ctx.moveTo(9.5, 2.5);
  ctx.lineTo(10 - frontSwing, 13.8);
  ctx.stroke();

  ctx.strokeStyle = horseCoat;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Hooves
  ctx.fillStyle = '#1B1917';
  ctx.fillRect(-11.4 + backSwing, 12.6, 2.8, 1.8);
  ctx.fillRect(8.6 - frontSwing, 12.6, 2.8, 1.8);

  // Rider Seated in Saddle
  ctx.save();
  ctx.translate(-1.5, -6.0);
  ctx.rotate(isMoving ? 0.24 : isRetreat ? 0.28 : isAttack ? 0.18 : 0.05);

  // Rider leg in stirrup
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.0;
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.lineTo(2, 5.5);
  ctx.lineTo(0.5, 9.5);
  ctx.stroke();
  ctx.strokeStyle = pal.coatDark;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Riding boot
  ctx.fillStyle = '#221A14';
  ctx.fillRect(-0.5, 8.8, 3.6, 2);

  // Rider torso
  ctx.fillStyle = pal.coat;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-4, -9.5);
  ctx.lineTo(4, -9.5);
  ctx.lineTo(4.6, 2);
  ctx.lineTo(-4.4, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Coat highlight & sash/belt
  ctx.fillStyle = pal.coatLight;
  ctx.fillRect(-0.8, -8.5, 2.6, 9);
  ctx.fillStyle = '#3B2B1E';
  ctx.fillRect(-4.2, -1.6, 8.6, 1.8);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(0.6, -1.7, 1.8, 2);

  // Head & Helmet / Military Cap
  drawHelmet(ctx, 0.5, -13.2, team, pal, isRetreat ? -0.15 : 0, skin);

  // Rider Sword Arm & Gleaming Cavalry Saber
  const slashPhase = isAttack ? Math.sin(animTime * 19) : 0;
  ctx.save();
  if (isAttack) {
    // Sweeping downward saber slash with bright metallic arc
    ctx.translate(2, -6.5);
    ctx.rotate(-0.2 + slashPhase * 1.15);

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(7.5, -1);
    ctx.stroke();
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 1.9;
    ctx.stroke();

    // Brass basket hilt + curved steel cavalry saber blade
    ctx.fillStyle = pal.accent;
    ctx.fillRect(6.5, -2.6, 2.2, 3.8);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.0;
    ctx.fillStyle = '#F0F6FC';
    ctx.beginPath();
    ctx.moveTo(8.2, -1.6);
    ctx.quadraticCurveTo(17.5, -4.5, 24, -1.5);
    ctx.quadraticCurveTo(17, -1.8, 8.2, -0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gleaming sword slash arc
    ctx.strokeStyle = 'rgba(245, 250, 255, 0.88)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(11, -1, 14, -0.85, 0.75);
    ctx.stroke();
  } else if (isMoving) {
    // Charging saber held angled forward/high ready to strike
    ctx.translate(2, -7.2);
    ctx.rotate(-0.45);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(7.5, -1);
    ctx.stroke();
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 1.9;
    ctx.stroke();

    ctx.fillStyle = pal.accent;
    ctx.fillRect(6.5, -2.5, 2.1, 3.6);
    ctx.fillStyle = '#E6EEF5';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(8.2, -1.6);
    ctx.quadraticCurveTo(17, -4.2, 23, -1.2);
    ctx.quadraticCurveTo(16.5, -1.6, 8.2, -0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (isRetreat) {
    // Saber tucked low while galloping back
    ctx.translate(1.5, -5.5);
    ctx.rotate(0.6);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(6.5, 1);
    ctx.stroke();
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else if (isReload) {
    // Coiling saber back overhead into ready guard stance for the next strike
    ctx.translate(2, -6.5);
    ctx.rotate(-1.32 + Math.sin(reloadProgress * Math.PI) * 0.42);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(6.5, 0);
    ctx.stroke();
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = pal.accent;
    ctx.fillRect(5.8, -1.8, 2.0, 3.4);
    ctx.fillStyle = '#F0F6FC';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(7.5, -1.0);
    ctx.quadraticCurveTo(14.5, -3.2, 19.5, -0.8);
    ctx.quadraticCurveTo(14, -1.0, 7.5, 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Idle: saber held upright at shoulder rest
    ctx.translate(2, -6.5);
    ctx.rotate(-1.25);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(6.5, 0);
    ctx.stroke();
    ctx.strokeStyle = pal.coatLight;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = pal.accent;
    ctx.fillRect(5.8, -1.8, 2.0, 3.4);
    ctx.fillStyle = '#DFE8F0';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(7.5, -1.0);
    ctx.quadraticCurveTo(14.5, -3.2, 19.5, -0.8);
    ctx.quadraticCurveTo(14, -1.0, 7.5, 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore(); // rider
  ctx.restore();
}

function drawZeppelinSprite(
  ctx: CanvasRenderingContext2D,
  pal: TeamPalette,
  state: UnitState,
  animTime: number,
  skin: UnitSkin = 'germany',
  reloadProgress = 0
) {
  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  const hoverWave = Math.sin(animTime * 2.2);
  const hoverY = -12.5 + hoverWave * 1.4;
  const shadowScale = 1 - hoverWave * 0.04;

  // High-altitude ground shadow far beneath the airship
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 15.5, 22 * shadowScale, 4.4 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -27);
  }

  // Subtle airship slipstream lines when cruising or retreating
  if (isMoving || isRetreat) {
    ctx.save();
    ctx.strokeStyle = 'rgba(235, 242, 248, 0.34)';
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    const shift = (animTime * 16) % 8;
    const dir = isRetreat ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(dir * (28 + shift), hoverY - 5);
    ctx.lineTo(dir * (36 + shift), hoverY - 5);
    ctx.moveTo(dir * (30 + ((shift + 4) % 8)), hoverY + 3);
    ctx.lineTo(dir * (38 + ((shift + 4) % 8)), hoverY + 3);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  if (isRetreat) {
    ctx.scale(-1, 1);
  }

  const pitch = isMoving ? 0.045 : isRetreat ? -0.04 : Math.sin(animTime * 1.4) * 0.02;
  ctx.translate(0, hoverY);
  ctx.rotate(pitch);

  // Dorsal & ventral tail stabilizer fins (stern at -x)
  ctx.fillStyle = pal.hullDark;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  // Dorsal fin
  ctx.beginPath();
  ctx.moveTo(-25, -3.5);
  ctx.lineTo(-27, -11.5);
  ctx.lineTo(-17.5, -6.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Ventral fin
  ctx.beginPath();
  ctx.moveTo(-25, 3.5);
  ctx.lineTo(-27, 11);
  ctx.lineTo(-17.5, 6.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crimson Central Powers rudder stripes
  ctx.fillStyle = pal.stripe;
  ctx.beginPath();
  ctx.moveTo(-25.8, -5.2);
  ctx.lineTo(-26.8, -10.4);
  ctx.lineTo(-22.2, -8.1);
  ctx.lineTo(-21.6, -4.6);
  ctx.closePath();
  ctx.fill();

  // Suspended forward command gondola & aft engine gondola
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.1;
  // Rigging struts
  ctx.beginPath();
  ctx.moveTo(7, 7.5);
  ctx.lineTo(8.5, 11);
  ctx.moveTo(15, 6.5);
  ctx.lineTo(14.5, 11);
  ctx.moveTo(-9, 7.5);
  ctx.lineTo(-8, 11);
  ctx.moveTo(-2, 8);
  ctx.lineTo(-2.5, 11);
  ctx.stroke();

  // Forward command gondola
  ctx.fillStyle = '#2B2F36';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  roundedRectPath(ctx, 5.5, 9.6, 11.5, 4.4, 1.8);
  ctx.fill();
  ctx.stroke();
  // Warm command cabin viewport slits
  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(8.2, 10.9, 2.2, 1.4);
  ctx.fillRect(11.6, 10.9, 2.2, 1.4);

  // Aft engine car
  ctx.fillStyle = '#24272D';
  roundedRectPath(ctx, -10.5, 9.6, 9, 4.0, 1.5);
  ctx.fill();
  ctx.stroke();

  // Spinning twin pusher propellers
  const propSpin = Math.sin(animTime * (isMoving || isRetreat ? 46 : 26));
  const propLen = 3.6 * Math.abs(propSpin) + 1.1;
  ctx.strokeStyle = '#D9DFE6';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-11.4, 11.6 - propLen);
  ctx.lineTo(-11.4, 11.6 + propLen);
  ctx.moveTo(4.2, 11.8 - propLen * 0.85);
  ctx.lineTo(4.2, 11.8 + propLen * 0.85);
  ctx.stroke();

  // Attack animation: open bomb bay & dropping bomb | Reload animation: winching fresh bomb into bay
  if (isAttack) {
    const dropPhase = (animTime * 2.6) % 1;
    // Open bay glow
    ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.beginPath();
    ctx.ellipse(0.5, 9.5, 3.6, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dropping aerial bomb silhouette
    const by = 11.5 + dropPhase * 6.5;
    ctx.fillStyle = '#1E2126';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.ellipse(0.5, by, 2.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(-0.8, by - 3.6, 2.6, 1.4);
  } else if (isReload) {
    // Bomb bay hoist winching a fresh bomb up into the rack & doors closing
    const hoistY = 16.5 - reloadProgress * 6.5;
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(0.5, 8.8);
    ctx.lineTo(0.5, hoistY);
    ctx.stroke();

    ctx.fillStyle = '#1E2126';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.ellipse(0.5, hoistY, 2.0, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(-0.7, hoistY - 3.2, 2.4, 1.2);
  }

  // Main rigid duralumin airship envelope
  const hullGrad = ctx.createLinearGradient(0, -9.5, 0, 9.5);
  hullGrad.addColorStop(0, '#6B7480');
  hullGrad.addColorStop(0.35, '#525A65');
  hullGrad.addColorStop(0.75, '#333840');
  hullGrad.addColorStop(1, '#20242A');

  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 28.5, 9.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horizontal structural longeron ribs & vertical frame rings (clipped to envelope)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 28.0, 8.7, 0, 0, Math.PI * 2);
  ctx.clip();

  // Upper highlight sheen
  ctx.fillStyle = 'rgba(232, 238, 245, 0.14)';
  ctx.beginPath();
  ctx.ellipse(1, -4.5, 24, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Structural ribs
  ctx.strokeStyle = 'rgba(20, 22, 25, 0.42)';
  ctx.lineWidth = 1.0;
  for (let rx = -20; rx <= 20; rx += 8) {
    ctx.beginPath();
    ctx.moveTo(rx, -9.5);
    ctx.quadraticCurveTo(rx + 2, 0, rx, 9.5);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-28, -3.2);
  ctx.quadraticCurveTo(0, -4.4, 28, -3.2);
  ctx.moveTo(-28, 3.4);
  ctx.quadraticCurveTo(0, 4.6, 28, 3.4);
  ctx.stroke();

  // Nose cone accent & crimson team nose band
  ctx.fillStyle = pal.stripe;
  ctx.fillRect(22.5, -9, 2.4, 18);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(24.9, -9, 1.2, 18);

  ctx.restore();

  // Side horizontal stabilizer fin
  ctx.fillStyle = '#3C424A';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-26.5, 0);
  ctx.lineTo(-17.5, -2.1);
  ctx.lineTo(-17.5, 2.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // National hull insignia
  if (skin === 'bulgaria') {
    drawBulgarianCoatOfArms(ctx, 4.5, 0.2, 7.6);
  } else if (skin === 'austria') {
    drawAustrianTriband(ctx, 4.5, -0.3, 8.8, 5.8);
  } else {
    // Imperial German Iron Cross (Eisernes Kreuz) hull insignia
    ctx.save();
    ctx.translate(4.5, -0.5);
    ctx.fillStyle = '#ECEAE3';
    ctx.fillRect(-3.8, -3.8, 7.6, 7.6);
    ctx.fillStyle = '#141619';
    ctx.fillRect(-1.2, -3.3, 2.4, 6.6);
    ctx.fillRect(-3.3, -1.2, 6.6, 2.4);
    ctx.restore();
  }

  ctx.restore();
}

function drawBiplaneSprite(
  ctx: CanvasRenderingContext2D,
  team: Team,
  pal: TeamPalette,
  state: UnitState,
  animTime: number,
  skin: UnitSkin = 'germany',
  reloadProgress = 0
) {
  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  const hoverWave = Math.sin(animTime * 3.4);
  const hoverY = -12 + hoverWave * 1.5;
  const shadowScale = 1 - hoverWave * 0.05;

  // Ground shadow below flying scout plane
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 15.5, 15.5 * shadowScale, 3.6 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -27);
  }

  // High-speed slipstream streaks when flying or retreating
  if (isMoving || isRetreat) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 250, 232, 0.48)';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    const shift = (animTime * 30) % 9;
    const dir = isRetreat ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(dir * (19 + shift), hoverY - 6);
    ctx.lineTo(dir * (29 + shift), hoverY - 6);
    ctx.moveTo(dir * (21 + ((shift + 4) % 9)), hoverY + 2);
    ctx.lineTo(dir * (31 + ((shift + 4) % 9)), hoverY + 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  if (isRetreat) {
    ctx.scale(-1, 1);
  }

  const pitch = isAttack
    ? 0.14
    : isMoving
    ? 0.07
    : isRetreat
    ? -0.05
    : Math.sin(animTime * 2.1) * 0.035;
  ctx.translate(0, hoverY);
  ctx.rotate(pitch);

  const fuselageColor =
    skin === 'bulgaria'
      ? '#544E39'
      : skin === 'austria'
      ? '#747C84'
      : skin === 'britain'
      ? pal.coat
      : skin === 'italy'
      ? pal.coat
      : team === 'red'
      ? '#B92E2E'
      : pal.coat;
  const fuselageDark =
    skin === 'bulgaria'
      ? '#363223'
      : skin === 'austria'
      ? '#4C5258'
      : skin === 'britain'
      ? pal.coatDark
      : skin === 'italy'
      ? pal.coatDark
      : team === 'red'
      ? '#7D1B1B'
      : pal.coatDark;
  const wingTopColor =
    skin === 'bulgaria'
      ? '#1E7A48'
      : skin === 'austria'
      ? '#9BA3AB'
      : skin === 'britain'
      ? '#8F8055'
      : skin === 'italy'
      ? '#9ACAF5'
      : team === 'red'
      ? '#D63B3B'
      : '#DFCFA4';
  const wingBottomColor =
    skin === 'bulgaria'
      ? '#145834'
      : skin === 'austria'
      ? '#727A82'
      : skin === 'britain'
      ? '#6D613F'
      : skin === 'italy'
      ? '#6FA5D6'
      : team === 'red'
      ? '#9C2525'
      : '#C4B182';

  // Tail fin & rudder
  ctx.fillStyle =
    skin === 'bulgaria'
      ? '#F2EFE6'
      : skin === 'austria'
      ? '#C83232'
      : skin === 'britain'
      ? '#183B8A'
      : skin === 'italy'
      ? '#1D8A4E'
      : team === 'red'
      ? '#EFECE4'
      : '#2B66BD';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-18.5, -1.5);
  ctx.lineTo(-19.5, -8.5);
  ctx.lineTo(-13.5, -7.2);
  ctx.lineTo(-11.5, -1.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (skin === 'bulgaria') {
    // Bulgarian white-green-red rudder stripes
    ctx.fillStyle = '#1E824C';
    ctx.fillRect(-16.6, -7.6, 1.8, 5.6);
    ctx.fillStyle = '#C93636';
    ctx.fillRect(-14.8, -7.3, 1.8, 5.4);
  } else if (skin === 'austria') {
    // Austro-Hungarian red-white-red rudder stripe
    ctx.fillStyle = '#F4F3EE';
    ctx.fillRect(-18.6, -5.6, 5.2, 1.8);
  } else if (skin === 'britain') {
    // British Union Jack tail fin marking
    drawUnionJack(ctx, -16.0, -4.8, 6.2, 4.4);
  } else if (skin === 'italy') {
    // Italian green-white-red vertical rudder stripes
    ctx.fillStyle = '#F4F5F7';
    ctx.fillRect(-16.6, -7.6, 1.8, 5.6);
    ctx.fillStyle = '#D62828';
    ctx.fillRect(-14.8, -7.3, 1.8, 5.4);
  } else if (team === 'red') {
    // Black rudder cross bar
    ctx.fillStyle = '#181A1E';
    ctx.fillRect(-17.4, -7.4, 1.8, 5.0);
    ctx.fillRect(-18.8, -5.6, 4.4, 1.6);
  } else {
    // Entente blue-white-red vertical rudder stripes
    ctx.fillStyle = '#F3F4F6';
    ctx.fillRect(-16.6, -7.6, 1.8, 5.6);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-14.8, -7.3, 1.8, 5.4);
  }

  // Horizontal tailplane
  ctx.fillStyle = wingBottomColor;
  ctx.beginPath();
  ctx.ellipse(-15, -0.5, 4.8, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fixed landing gear struts & spoked wheels
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(4.5, 3);
  ctx.lineTo(6.5, 8.2);
  ctx.moveTo(9.5, 3);
  ctx.lineTo(7.2, 8.2);
  ctx.stroke();
  ctx.fillStyle = '#242628';
  ctx.beginPath();
  ctx.arc(6.8, 8.6, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Lower wing (mounted beneath fuselage)
  ctx.fillStyle = wingBottomColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-2.5, 2.0);
  ctx.lineTo(10.0, 2.0);
  ctx.lineTo(7.5, 5.4);
  ctx.lineTo(-4.5, 5.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main fuselage body
  ctx.fillStyle = fuselageColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-18.5, -1.4);
  ctx.lineTo(14.5, -3.5);
  ctx.lineTo(16.2, -0.2);
  ctx.lineTo(14.5, 3.4);
  ctx.lineTo(-18.0, 1.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lower fuselage belly shadow
  ctx.fillStyle = fuselageDark;
  ctx.beginPath();
  ctx.moveTo(-17, 0.3);
  ctx.lineTo(14.2, 1.1);
  ctx.lineTo(14.0, 3.0);
  ctx.lineTo(-17.2, 0.9);
  ctx.closePath();
  ctx.fill();

  // Fuselage side national insignia
  if (skin === 'bulgaria') {
    drawBulgarianCoatOfArms(ctx, -5.2, 0.2, 4.6);
  } else if (skin === 'austria') {
    drawAustrianTriband(ctx, -5.2, 0.0, 5.6, 3.8);
  } else if (skin === 'britain') {
    drawUnionJack(ctx, -5.2, 0.0, 5.8, 3.8);
  } else if (skin === 'italy') {
    // Italian green-white-red roundel
    ctx.fillStyle = '#1D8A4E';
    ctx.beginPath();
    ctx.arc(-5.2, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(-5.2, 0, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#D62828';
    ctx.beginPath();
    ctx.arc(-5.2, 0, 0.65, 0, Math.PI * 2);
    ctx.fill();
  } else if (team === 'red') {
    ctx.fillStyle = '#ECEAE3';
    ctx.fillRect(-7.5, -1.9, 4.6, 3.8);
    ctx.fillStyle = '#15171A';
    ctx.fillRect(-5.9, -1.6, 1.4, 3.2);
    ctx.fillRect(-7.1, -0.6, 3.8, 1.2);
  } else {
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.arc(-5.2, 0, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(-5.2, 0, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(-5.2, 0, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Open cockpit & scarfed WWI pilot
  const scarfWave = Math.sin(animTime * 22) * 1.4;
  ctx.strokeStyle = '#F3EFE4';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.5, -4.4);
  ctx.quadraticCurveTo(-5.5, -5.8 + scarfWave, -9.5, -4.2 - scarfWave * 0.5);
  ctx.stroke();

  // Pilot leather cap & goggles
  ctx.fillStyle = '#4A3121';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0.5, -4.4, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#A7D8F5';
  ctx.fillRect(1.5, -5.2, 1.6, 1.1);

  // Wooden interplane struts connecting lower & upper wings
  ctx.strokeStyle = '#6E4726';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-1.0, 2.8);
  ctx.lineTo(0.2, -7.2);
  ctx.moveTo(6.8, 2.8);
  ctx.lineTo(8.0, -7.2);
  ctx.stroke();

  // Upper biplane wing
  ctx.fillStyle = wingTopColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-3.8, -9.8);
  ctx.lineTo(11.6, -9.8);
  ctx.lineTo(9.4, -6.2);
  ctx.lineTo(-5.5, -6.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper wing trim stripe
  ctx.fillStyle =
    skin === 'bulgaria'
      ? pal.accent
      : skin === 'austria'
      ? '#C83232'
      : skin === 'britain'
      ? '#D62828'
      : skin === 'italy'
      ? '#1D8A4E'
      : team === 'red'
      ? '#EFECE4'
      : '#3B82F6';
  ctx.fillRect(1.5, -9.4, 3.0, 2.8);

  // Nose cowling
  ctx.fillStyle = team === 'red' ? '#2A2D34' : '#D6D9DF';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(15.2, -0.1, 2.4, 3.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fast-spinning front propeller disc & blades
  const propSpin = Math.sin(animTime * (isMoving || isRetreat ? 54 : 36));
  const bladeH = 6.8 * Math.abs(propSpin) + 1.8;
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.52)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(17.8, -bladeH);
  ctx.lineTo(17.8, bladeH);
  ctx.stroke();
  ctx.strokeStyle = '#4A3121';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(17.8, -bladeH * 0.72);
  ctx.lineTo(17.8, bladeH * 0.72);
  ctx.stroke();

  // Synchronized twin forward machine gun muzzle flash OR pilot clearing/swapping MG drum during reload
  if (isAttack) {
    drawMuzzleFlash(ctx, 18.2, -2.1, 7.2, animTime);
  } else if (isReload) {
    const reach = Math.sin(reloadProgress * Math.PI);
    // Pilot arm reaching up to swap/cock the upper-wing / cowl MG drum
    ctx.strokeStyle = '#4A3121';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1.2, -3.5);
    ctx.lineTo(4.5 + reach * 2.2, -6.2 - reach * 1.4);
    ctx.stroke();
    // Brass MG drum magazine clicking into place
    ctx.fillStyle = '#EAB308';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(6.5, -5.2 - (1 - reach) * 1.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawNapoleonicShako(
  ctx: CanvasRenderingContext2D,
  team: Team,
  x: number,
  y: number,
  scale = 1,
  skin?: UnitSkin
) {
  const np = NAPOLEONIC_PALETTES[resolveNapoleonicSkin(team, skin)];

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.15;

  if (np.isCzapka) {
    // Iconic Polish Duchy of Warsaw square-topped crimson-and-white Czapka!
    // Lower black leather turban base
    ctx.fillStyle = '#181A20';
    ctx.beginPath();
    ctx.moveTo(-4.3, -1.3);
    ctx.lineTo(-4.5, -4.6);
    ctx.lineTo(4.5, -4.6);
    ctx.lineTo(4.3, -1.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall flared square-topped crimson cloth crown
    ctx.fillStyle = np.czapkaTop ?? '#C8232E';
    ctx.beginPath();
    ctx.moveTo(-4.5, -4.5);
    ctx.lineTo(-6.2, -9.6);
    ctx.lineTo(6.0, -9.8);
    ctx.lineTo(4.5, -4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp white piping band across czapka waist & crown rim
    ctx.fillStyle = '#F7F5EE';
    ctx.fillRect(-4.5, -5.2, 9.0, 1.2);
    ctx.fillRect(-5.8, -9.4, 11.4, 1.0);

    // Silver-white Polish sunburst front plate
    ctx.fillStyle = np.shakoPlate;
    ctx.beginPath();
    ctx.arc(2.0, -3.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Classic 1812 tall flared felt shako
    ctx.fillStyle = '#181A20';
    ctx.beginPath();
    ctx.moveTo(-4.3, -1.5);
    ctx.lineTo(-5.0, -8.8);
    ctx.lineTo(5.0, -8.5);
    ctx.lineTo(4.3, -1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top lace band (gold for Coalition/France/Austria, silver for Prussia)
    ctx.fillStyle = np.shakoBand;
    ctx.fillRect(-4.7, -8.1, 9.4, 1.4);

    // Front shako plate / cockade
    ctx.fillStyle = np.shakoPlate;
    ctx.beginPath();
    ctx.moveTo(1.5, -6.4);
    ctx.lineTo(3.6, -4.5);
    ctx.lineTo(1.5, -2.5);
    ctx.lineTo(-0.2, -4.5);
    ctx.closePath();
    ctx.fill();
  }

  // Forward leather peak visor
  ctx.fillStyle = '#0F1014';
  ctx.beginPath();
  ctx.moveTo(1.4, -1.5);
  ctx.lineTo(6.6, -0.3);
  ctx.lineTo(5.8, 0.7);
  ctx.lineTo(0.8, -0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tall upright plume (with two-tone base for Prussia/Austria/Warsaw)
  ctx.fillStyle = np.plume;
  ctx.beginPath();
  ctx.ellipse(2.2, -11.6, 1.6, 3.3, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (np.plumeBase) {
    ctx.fillStyle = np.plumeBase;
    ctx.beginPath();
    ctx.ellipse(2.0, -9.8, 1.4, 1.35, 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawNapoleonicArtillerySprite(
  ctx: CanvasRenderingContext2D,
  team: Team,
  state: UnitState,
  animTime: number,
  reloadProgress = 0,
  skin?: UnitSkin
) {
  const np = NAPOLEONIC_PALETTES[resolveNapoleonicSkin(team, skin)];
  const {
    coat,
    coatLight,
    coatDark,
    trim,
    carriageWood,
    carriageLight,
    carriageDark,
  } = np;
  const skinTone = '#EBC2A0';

  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(1, 15.5, 22, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -27);
  }

  ctx.save();
  if (isRetreat) {
    ctx.scale(-1, 1);
  }

  // Whole-carriage recoil jump on 1812 smoothbore discharge
  const fireCycle = isAttack ? Math.max(0, Math.sin(animTime * 11)) : 0;
  const carriageRecoil = isAttack ? -Math.pow(fireCycle, 2) * 6.5 : 0;
  const barrelKickRot = isAttack ? -Math.pow(fireCycle, 2) * 0.11 : 0;
  const roll =
    isMoving || isRetreat
      ? animTime * (isRetreat ? 5.6 : 4.2)
      : carriageRecoil * 0.18;
  const bump =
    isMoving || isRetreat ? Math.abs(Math.sin(animTime * 8.5)) * -1.4 : 0;
  const trailLift = isMoving || isRetreat ? -2.8 : 0;

  // Reload drill phase (3 distinct muzzle-loading stages)
  const rProg = isReload
    ? reloadProgress > 0
      ? reloadProgress
      : (animTime * 0.55) % 1
    : 0;
  const isSwabbing = isReload && rProg < 0.36;
  const isLoadingBall = isReload && rProg >= 0.36 && rProg < 0.72;
  const isReturningToBreech = isReload && rProg >= 0.72;

  // Stacked cast-iron cannonballs beside trail when emplaced
  if (!isMoving && !isRetreat) {
    ctx.save();
    ctx.fillStyle = '#22252B';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.0;
    const balls: Array<[number, number]> = [
      [-18, 12.2],
      [-13.5, 12.2],
      [-15.7, 8.6],
    ];
    for (const [bx, by] of balls) {
      ctx.beginPath();
      ctx.arc(bx, by, 2.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6D7480';
      ctx.beginPath();
      ctx.arc(bx - 0.7, by - 0.8, 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22252B';
    }
    ctx.restore();
  }

  // Far wooden spoked wheel (behind carriage for 3D depth)
  ctx.save();
  ctx.translate(1.5 + carriageRecoil, 4.5 + bump);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.fillStyle = '#4B331E';
  ctx.beginPath();
  ctx.arc(0, 0, 8.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Gunner crewman positioning
  // In 1916 artillery, crewman stays behind breech. In 1812, crewman steps to the MUZZLE to swab & ram!
  let crewX = -15.5;
  let crewFacing = 1;
  let crewStride = 0;
  let crewLean = 0;
  if (isMoving || isRetreat) {
    crewX = -17.5;
    crewStride = Math.sin(animTime * (isRetreat ? 12 : 8.5)) * 4.5;
    crewLean = 0.22;
  } else if (isAttack) {
    crewX = -17.5;
    crewLean = -0.06;
  } else if (isSwabbing || isLoadingBall) {
    crewX = 20.5;
    crewFacing = -1; // faces back into the bronze muzzle!
    crewLean = 0.14;
  } else if (isReturningToBreech) {
    const t = (rProg - 0.72) / 0.28;
    crewX = 20.5 * (1 - t) + -15.5 * t;
    crewFacing = t < 0.55 ? -1 : 1;
    crewStride = Math.sin(t * Math.PI * 4) * 3.8;
    crewLean = 0.08;
  }

  // Draw gunner behind carriage when at breech (drawn after barrel if at muzzle so rammer overlaps cleanly)
  const drawGunner = () => {
    ctx.save();
    ctx.translate(crewX, 0 + bump * 0.6);
    ctx.scale(crewFacing, 1);

    // White breeches & black gaitered legs
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-1, 3);
    ctx.lineTo(-2.5 - crewStride, 12.8);
    ctx.moveTo(1.5, 3);
    ctx.lineTo(2.5 + crewStride, 12.8);
    ctx.stroke();

    ctx.strokeStyle = np.breeches;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-1, 3);
    ctx.lineTo(-1.8 - crewStride * 0.55, 8.2);
    ctx.moveTo(1.5, 3);
    ctx.lineTo(2.0 + crewStride * 0.55, 8.2);
    ctx.stroke();

    ctx.strokeStyle = '#1B1C20';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-1.8 - crewStride * 0.55, 8.2);
    ctx.lineTo(-2.5 - crewStride, 12.8);
    ctx.moveTo(2.0 + crewStride * 0.55, 8.2);
    ctx.lineTo(2.5 + crewStride, 12.8);
    ctx.stroke();

    ctx.save();
    ctx.rotate(crewLean);

    // Coat tails
    ctx.fillStyle = np.plastron ?? coatDark;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-4.8, 1);
    ctx.lineTo(-6.2, 6.8);
    ctx.lineTo(-1.5, 5.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 1812 artillery coatee torso
    ctx.fillStyle = coat;
    roundedRectPath(ctx, -4.4, -7.8, 8.6, 11.2, 2.2);
    ctx.fill();
    ctx.stroke();

    // Coat highlight / Polish red plastron & collar
    ctx.fillStyle = np.plastron ?? coatLight;
    ctx.fillRect(-1.5, -7.0, np.plastron ? 4.4 : 3.6, 7.6);
    ctx.fillStyle = trim;
    ctx.fillRect(-3.6, -8.2, 7.2, 2.0);

    // Crossed leather belts
    ctx.strokeStyle = np.belts;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-3.4, -6.4);
    ctx.lineTo(3.2, 1.8);
    ctx.moveTo(3.4, -6.4);
    ctx.lineTo(-3.2, 1.8);
    ctx.stroke();

    // Head + 1812 artillery shako / Polish czapka
    ctx.fillStyle = skinTone;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0.5, -11.0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawNapoleonicShako(ctx, team, 0.3, -12.6, 0.88, skin);

    // Arms + era-specific tools (Linstock slow-match or Sponge/Rammer)
    if (isSwabbing) {
      // Plunging sponge-staff in and out of the muzzle
      const thrust = Math.sin(((rProg / 0.36) * Math.PI * 4)) * 3.8;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-0.5, -4.5);
      ctx.lineTo(4.5 + thrust * 0.4, -3.5);
      ctx.stroke();
      ctx.strokeStyle = coat;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Long wooden sponge-staff entering muzzle
      ctx.strokeStyle = '#6B4928';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-3.5 + thrust, -5.2);
      ctx.lineTo(13.5 + thrust, -6.2);
      ctx.stroke();

      // White sheepskin wool swab head
      ctx.fillStyle = '#EAE6DB';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(14.5 + thrust, -6.3, 2.6, 2.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Soft steam puff at muzzle while swabbing
      ctx.fillStyle = 'rgba(235, 240, 245, 0.55)';
      ctx.beginPath();
      ctx.arc(14.5, -10.2 - Math.abs(thrust) * 0.6, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (isLoadingBall) {
      const subP = (rProg - 0.36) / 0.36;
      if (subP < 0.44) {
        // Lifting & inserting heavy iron cannonball into the muzzle
        const lift = Math.sin((subP / 0.44) * Math.PI);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(0, -4.5);
        ctx.lineTo(5.8, -5.8 - lift * 1.4);
        ctx.stroke();
        ctx.strokeStyle = coat;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Cast-iron roundshot cannonball in gunner's hands
        ctx.fillStyle = '#202328';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(7.8, -6.4 - lift * 1.6, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#808896';
        ctx.beginPath();
        ctx.arc(7.1, -7.2 - lift * 1.6, 0.75, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Ramming the charge & ball firmly down the bronze bore
        const ram = Math.sin(((subP - 0.44) / 0.56) * Math.PI * 3) * 4.0;
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(0, -4.5);
        ctx.lineTo(4.8 + ram * 0.5, -5.2);
        ctx.stroke();
        ctx.strokeStyle = coat;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.strokeStyle = '#7A5430';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-4 + ram, -5.5);
        ctx.lineTo(13 + ram, -6.2);
        ctx.stroke();
        // Flat wooden rammer head
        ctx.fillStyle = '#A67C4E';
        ctx.fillRect(12.2 + ram, -7.7, 2.2, 3.0);
      }
    } else if (isMoving || isRetreat) {
      // Pushing carriage trail
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0.5, -4.5);
      ctx.lineTo(6.5, 1.5);
      ctx.stroke();
      ctx.strokeStyle = coat;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else {
      // Holding Napoleonic wooden linstock (slow-match ignition pole)
      const dip = isAttack ? 5.2 * fireCycle : Math.sin(animTime * 2.5) * 0.7;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0.5, -4.5);
      ctx.lineTo(5.6, -4.2 + dip * 0.35);
      ctx.stroke();
      ctx.strokeStyle = coat;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Wooden linstock pole angled toward breech touch-hole
      const tipX = 11.5;
      const tipY = -11.5 + dip;
      ctx.strokeStyle = '#5C3B1E';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(1.2, -1.5);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      // Glowing red slow-match ember at tip
      ctx.fillStyle = isAttack ? '#FFF3B0' : '#FF5A1F';
      ctx.beginPath();
      ctx.arc(tipX, tipY, isAttack ? 2.4 : 1.6, 0, Math.PI * 2);
      ctx.fill();
      if (isAttack && fireCycle > 0.3) {
        // Touch-hole ignition spark flash
        ctx.fillStyle = 'rgba(255, 200, 60, 0.85)';
        ctx.beginPath();
        ctx.arc(tipX + 1.5, tipY + 0.5, 3.6 * fireCycle, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
    ctx.restore();
  };

  if (crewX < 4) {
    drawGunner();
  }

  // Gribeauval Wooden Gun Carriage + Cast Bronze 12-Pounder Barrel
  ctx.save();
  ctx.translate(carriageRecoil, bump);

  // Split wooden carriage trail extending back to ground
  ctx.fillStyle = carriageWood;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-21, 11.5 + trailLift);
  ctx.lineTo(-18.5, 8.2 + trailLift);
  ctx.lineTo(-4, -3.4);
  ctx.lineTo(8.5, -3.4);
  ctx.lineTo(8.5, 1.6);
  ctx.lineTo(-4.5, 2.6);
  ctx.lineTo(-15.5, 12.2 + trailLift);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top wood bevel highlight (or crisp faction trim stripe such as Duchy of Warsaw white on crimson)
  ctx.fillStyle = np.carriageStripe ?? carriageLight;
  ctx.beginPath();
  ctx.moveTo(-17.8, 8.3 + trailLift);
  ctx.lineTo(-3.8, -2.5);
  ctx.lineTo(7.4, -2.5);
  ctx.lineTo(7.4, -0.7);
  ctx.lineTo(-3.6, -0.6);
  ctx.lineTo(-16.5, 9.6 + trailLift);
  ctx.closePath();
  ctx.fill();

  // Black iron carriage reinforcement brackets & elevating wedge
  ctx.fillStyle = '#25282E';
  ctx.fillRect(-3.8, -3.5, 2.2, 5.4);
  ctx.fillRect(3.2, -3.5, 2.2, 5.2);
  ctx.fillRect(-19.8, 9.2 + trailLift, 3.2, 2.8);
  // Wooden elevating quoin wedge under breech
  ctx.fillStyle = carriageDark;
  ctx.beginPath();
  ctx.moveTo(-8.2, -1.6);
  ctx.lineTo(-2.5, -1.6);
  ctx.lineTo(-2.5, -4.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Classical Cast-Bronze 12-Pounder Smoothbore Barrel
  ctx.save();
  ctx.translate(2, -4.6);
  ctx.rotate(-0.14 + barrelKickRot);

  // Tapered bronze tube (thick breech -> slender chase -> flared muzzle astragal)
  ctx.fillStyle = '#C4933F';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(-11.5, -4.2);
  ctx.lineTo(14.5, -2.7);
  ctx.lineTo(17.8, -3.6); // flared muzzle tulip swell
  ctx.lineTo(18.6, -2.8);
  ctx.lineTo(18.6, 2.8);
  ctx.lineTo(17.8, 3.6);
  ctx.lineTo(14.5, 2.7);
  ctx.lineTo(-11.5, 4.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gleaming upper golden-bronze specular reflection strip
  ctx.fillStyle = '#EBC878';
  ctx.beginPath();
  ctx.moveTo(-10.5, -3.1);
  ctx.lineTo(14.8, -1.8);
  ctx.lineTo(14.8, -0.4);
  ctx.lineTo(-10.5, -1.1);
  ctx.closePath();
  ctx.fill();

  // Lower bronze underside shadow
  ctx.fillStyle = '#875F20';
  ctx.beginPath();
  ctx.moveTo(-10.5, 1.6);
  ctx.lineTo(14.8, 1.0);
  ctx.lineTo(14.8, 2.2);
  ctx.lineTo(-10.5, 3.3);
  ctx.closePath();
  ctx.fill();

  // Classical bronze reinforcing rings (astragals)
  ctx.strokeStyle = '#6E4C17';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-9.5, -4.0);
  ctx.lineTo(-9.5, 4.0);
  ctx.moveTo(-2.5, -3.6);
  ctx.lineTo(-2.5, 3.6);
  ctx.moveTo(5.8, -3.1);
  ctx.lineTo(5.8, 3.1);
  ctx.moveTo(14.4, -2.8);
  ctx.lineTo(14.4, 2.8);
  ctx.stroke();

  // Spherical cascabel pommel knob at breech
  ctx.fillStyle = '#B88735';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(-13.4, 0, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Dark muzzle bore opening
  ctx.fillStyle = '#181614';
  ctx.beginPath();
  ctx.ellipse(18.5, 0, 1.0, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dramatic 1812 black-powder cannon muzzle blast & white smoke bloom
  if (isAttack && fireCycle > 0.12) {
    ctx.save();
    ctx.translate(19.5, 0);

    // Outer white black-powder smoke halo
    ctx.fillStyle = `rgba(242, 240, 234, ${0.72 * fireCycle})`;
    ctx.beginPath();
    ctx.arc(8, -2.5, 6.2 * fireCycle + 2, 0, Math.PI * 2);
    ctx.arc(10.5, 2.2, 5.2 * fireCycle + 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Jagged fiery cannon muzzle blast
    ctx.fillStyle = 'rgba(255, 138, 28, 0.92)';
    ctx.beginPath();
    ctx.moveTo(0, -2.2);
    ctx.lineTo(13.5 * fireCycle + 4, -5.8 * fireCycle);
    ctx.lineTo(8.5 * fireCycle + 3, -1.5);
    ctx.lineTo(16.5 * fireCycle + 5, 0);
    ctx.lineTo(8.5 * fireCycle + 3, 1.5);
    ctx.lineTo(13.5 * fireCycle + 4, 5.8 * fireCycle);
    ctx.lineTo(0, 2.2);
    ctx.closePath();
    ctx.fill();

    // Hot white-yellow core
    ctx.fillStyle = '#FFF9C4';
    ctx.beginPath();
    ctx.ellipse(4.5 * fireCycle + 1.5, 0, 5.2 * fireCycle + 1.5, 2.2 * fireCycle + 0.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore(); // end bronze barrel

  // Large Iconic 10-Spoke Wooden Napoleonic Carriage Wheel (foreground)
  ctx.save();
  ctx.translate(2.5, 4.8);

  // Outer iron wheel tire rim
  ctx.strokeStyle = '#24262B';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, 9.6, 0, Math.PI * 2);
  ctx.stroke();

  // Inner wooden felloe ring
  ctx.strokeStyle = carriageLight;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(0, 0, 8.1, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp outer rim outline
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, 10.6, 0, Math.PI * 2);
  ctx.stroke();

  // 10 rotating wooden spokes
  ctx.save();
  ctx.rotate(roll);
  ctx.strokeStyle = carriageWood;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 8.2, Math.sin(a) * 8.2);
    ctx.stroke();
  }
  ctx.restore();

  // Wooden & brass axle hub nave
  ctx.fillStyle = carriageDark;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, 2.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#E3B947';
  ctx.beginPath();
  ctx.arc(0, 0, 1.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // end foreground wheel
  ctx.restore(); // end carriage

  // Draw gunner in foreground when at the muzzle (swabbing/ramming)
  if (crewX >= 4) {
    drawGunner();
  }

  ctx.restore();
}

function drawNapoleonicCavalrySprite(
  ctx: CanvasRenderingContext2D,
  team: Team,
  state: UnitState,
  animTime: number,
  reloadProgress = 0,
  skin?: UnitSkin
) {
  const np = NAPOLEONIC_PALETTES[resolveNapoleonicSkin(team, skin)];
  const {
    coat,
    coatLight,
    coatDark,
    plume,
    horseBody,
    horseLight,
    horseDark,
    horseMane,
  } = np;
  const gold = '#E8C45E';
  const skinTone = '#EBC2A0';

  const isRetreat = state === 'retreating';
  const isMoving = state === 'moving';
  const isAttack = state === 'attacking';
  const isReload = state === 'reloading';

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 14.2, 18.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isRetreat) {
    drawRetreatIndicator(ctx, animTime, -29);
  }

  // Intense speed lines when charging or retreating
  if (isMoving || isRetreat) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.5)';
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    const sh = (animTime * 28) % 9;
    ctx.beginPath();
    ctx.moveTo(-18 - sh, -10);
    ctx.lineTo(-27 - sh, -10);
    ctx.moveTo(-21 - ((sh + 4) % 9), -1);
    ctx.lineTo(-30 - ((sh + 4) % 9), -1);
    ctx.moveTo(-17 - ((sh + 6) % 9), 7);
    ctx.lineTo(-25 - ((sh + 6) % 9), 7);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  if (isRetreat) {
    ctx.scale(-1, 1);
  }

  const gallopFreq = isMoving || isRetreat ? 16 : isAttack ? 12 : isReload ? 6.5 : 3.2;
  const gPhase = animTime * gallopFreq;
  const strideAmp = isMoving || isRetreat ? 1.0 : isAttack ? 0.55 : isReload ? 0.3 : 0.08;
  const bodyBob =
    isMoving || isRetreat
      ? Math.sin(gPhase) * -2.2
      : isAttack
      ? -1.6 * Math.abs(Math.sin(animTime * 10))
      : Math.sin(animTime * 2.8) * 0.55;
  const bodyPitch =
    isMoving || isRetreat
      ? Math.cos(gPhase) * 0.09
      : isAttack
      ? -0.09 * Math.abs(Math.sin(animTime * 10))
      : 0;

  // Flowing horse tail
  const tailWave = Math.sin(animTime * (isMoving || isRetreat ? 15 : 4.5)) * 2.4;
  ctx.fillStyle = horseMane;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-12.5, -1.5 + bodyBob);
  ctx.quadraticCurveTo(-20.5, -1 + bodyBob + tailWave * 0.4, -22.5, 5.2 + tailWave);
  ctx.quadraticCurveTo(-17.5, 4.8 + tailWave * 0.5, -13.5, 2.2 + bodyBob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Helper to draw articulated galloping horse legs
  const drawHorseLeg = (
    hipX: number,
    hipY: number,
    phaseOffset: number,
    color: string
  ) => {
    const s = Math.sin(gPhase + phaseOffset) * strideAmp;
    const kneeX = hipX + s * 6.2;
    const kneeY = hipY + 5.6 - Math.max(0, s) * 1.8;
    const hoofX = hipX + s * 10.5 - (s < 0 ? 1.4 : 0);
    const hoofY = 12.6 - Math.max(0, s) * 2.4;

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(hoofX, hoofY);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = 2.3;
    ctx.stroke();

    // Dark hoof
    ctx.fillStyle = '#181512';
    ctx.beginPath();
    ctx.ellipse(hoofX + 0.5, hoofY + 0.5, 1.8, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  // Far legs (darker)
  drawHorseLeg(-9.0, 2.5 + bodyBob, 0.7, horseDark);
  drawHorseLeg(7.5, 2.2 + bodyBob, Math.PI + 0.65, horseDark);

  // Horse torso, neck, and head
  ctx.save();
  ctx.translate(0, bodyBob);
  ctx.rotate(bodyPitch);

  // Muscular barrel chest & hindquarters
  ctx.fillStyle = horseBody;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(-0.5, 0.6, 12.5, 5.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Upper coat sheen / dappling
  ctx.fillStyle = horseLight;
  ctx.beginPath();
  ctx.ellipse(0.5, -1.6, 9.2, 2.5, -0.04, 0, Math.PI * 2);
  ctx.fill();

  // Ornate 1812 Napoleonic pointed shabraque (dress saddlecloth) with faction trim
  ctx.fillStyle = np.shabraque;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-12.2, -3.5);
  ctx.lineTo(4.2, -4.4);
  ctx.lineTo(3.5, 3.2);
  ctx.lineTo(-10.8, 4.2);
  ctx.lineTo(-13.8, 2.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Embroidered double border on shabraque
  ctx.strokeStyle = np.shabraqueTrim;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-11.4, 2.8);
  ctx.lineTo(2.4, 2.1);
  ctx.moveTo(-12.2, 1.4);
  ctx.lineTo(-10.5, 2.8);
  ctx.stroke();

  // Cylindrical rear saddle valise roll
  ctx.fillStyle = np.plastron ?? coatDark;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.ellipse(-7.8, -4.6, 3.2, 2.2, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = np.shabraqueTrim;
  ctx.beginPath();
  ctx.arc(-7.8, -4.6, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Arched warhorse neck & head
  const headNod = isMoving || isRetreat ? Math.sin(gPhase) * 0.08 : Math.sin(animTime * 2.4) * 0.05;
  ctx.save();
  ctx.translate(9.5, -2.5);
  ctx.rotate(headNod);

  // Flowing mane along neck crest
  ctx.fillStyle = horseMane;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-3.2, -3.4);
  ctx.quadraticCurveTo(0.2, -9.8, 4.8, -10.4);
  ctx.lineTo(2.8, -5.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Neck
  ctx.fillStyle = horseBody;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-3.0, 2.2);
  ctx.lineTo(1.8, -9.2);
  ctx.lineTo(6.0, -7.8);
  ctx.lineTo(3.6, 3.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head & muzzle
  ctx.beginPath();
  ctx.moveTo(2.4, -9.8);
  ctx.lineTo(10.6, -5.6);
  ctx.lineTo(9.4, -3.2);
  ctx.lineTo(4.0, -4.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Alert horse ears
  ctx.beginPath();
  ctx.moveTo(2.5, -9.4);
  ctx.lineTo(3.2, -12.6);
  ctx.lineTo(4.8, -9.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bridle straps & brass boss
  ctx.strokeStyle = '#2B1F16';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(8.6, -4.6);
  ctx.lineTo(-4.0, -1.6);
  ctx.moveTo(8.6, -4.6);
  ctx.lineTo(4.2, -8.8);
  ctx.stroke();
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.arc(8.6, -4.6, 1.0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // end horse neck/head
  ctx.restore(); // end horse torso

  // Near legs (foreground)
  drawHorseLeg(-8.0, 3.0 + bodyBob, 0, horseBody);
  drawHorseLeg(8.5, 2.6 + bodyBob, Math.PI, horseBody);

  // 1812 Napoleonic Cuirassier / Heavy Dragoon Rider
  ctx.save();
  ctx.translate(-1.2, -5.2 + bodyBob);
  const riderLean = isMoving || isRetreat ? 0.24 : isAttack ? 0.16 : isReload ? -0.05 : 0.04;
  ctx.rotate(riderLean);

  // Riding breeches & tall glossy black jackboot in stirrup
  ctx.fillStyle = np.breeches;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-2.2, -0.5);
  ctx.lineTo(2.8, 0.2);
  ctx.lineTo(3.5, 5.2);
  ctx.lineTo(-0.5, 5.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tall flared black cuirassier jackboot
  ctx.fillStyle = '#17181C';
  ctx.beginPath();
  ctx.moveTo(-0.4, 4.4);
  ctx.lineTo(3.6, 4.4);
  ctx.lineTo(2.6, 11.4);
  ctx.lineTo(4.8, 12.0);
  ctx.lineTo(-0.8, 12.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Coat tails & tunic base
  ctx.fillStyle = np.plastron ?? coatDark;
  ctx.beginPath();
  ctx.moveTo(-4.6, -1.5);
  ctx.lineTo(-6.8, 3.2);
  ctx.lineTo(-1.5, 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Uniform coat torso
  ctx.fillStyle = coat;
  roundedRectPath(ctx, -4.4, -10.8, 8.8, 10.6, 2.2);
  ctx.fill();
  ctx.stroke();

  if (np.isCzapka) {
    // Duchy of Warsaw Polish Lancer/Uhlans crimson plastron kurtka over crisp white coat!
    ctx.fillStyle = '#C8232E';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-2.6, -10.2);
    ctx.lineTo(4.0, -10.2);
    ctx.lineTo(3.8, -1.8);
    ctx.lineTo(-1.8, -2.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp white Polish sash & shoulder epaulette
    ctx.fillStyle = '#F7F5EE';
    ctx.fillRect(-3.8, -2.6, 8.0, 1.6);
    ctx.fillStyle = '#C8232E';
    ctx.beginPath();
    ctx.ellipse(-0.4, -10.2, 3.0, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Gleaming 1812 breastplate cuirass (darkened steel for Prussia, polished steel for others)
    ctx.fillStyle = np.cuirassColor ?? '#9BA6B4';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(-3.6, -10.2);
    ctx.lineTo(3.8, -10.2);
    ctx.lineTo(4.1, -2.0);
    ctx.lineTo(0.2, -0.6);
    ctx.lineTo(-3.4, -2.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular reflection on cuirass
    ctx.fillStyle = np.cuirassHighlight ?? '#DDE5EE';
    ctx.beginPath();
    ctx.moveTo(-1.4, -9.4);
    ctx.lineTo(2.4, -9.4);
    ctx.lineTo(2.1, -3.0);
    ctx.lineTo(-0.8, -3.6);
    ctx.closePath();
    ctx.fill();

    // Brass cuirass belt rivets & fringed shoulder epaulette
    ctx.fillStyle = gold;
    ctx.fillRect(-3.8, -2.5, 7.8, 1.3);
    ctx.fillStyle = np.trim;
    ctx.beginPath();
    ctx.ellipse(-0.4, -10.2, 3.0, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }

  // Rider Head
  ctx.fillStyle = skinTone;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.arc(0.4, -13.8, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iconic 1812 Cavalry Headdress (Polish Czapka for Warsaw, Crested Cuirassier Helmet for others)
  ctx.save();
  ctx.translate(0.4, -15.4);

  if (np.isCzapka) {
    drawNapoleonicShako(ctx, team, 0, 0.8, 0.96, skin);
  } else {
    // Flowing black horsehair tail streaming behind helmet crest
    const hairWave = Math.sin(animTime * (isMoving || isRetreat ? 16 : 5)) * 2.0;
    ctx.fillStyle = '#141418';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-1.8, -4.6);
    ctx.quadraticCurveTo(-7.8, -5.8 + hairWave * 0.4, -11.4, 1.2 + hairWave);
    ctx.quadraticCurveTo(-7.5, 2.2 + hairWave * 0.5, -4.2, -1.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Raised golden-brass helmet comb crest
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(-3.4, -2.6);
    ctx.quadraticCurveTo(0.2, -7.8, 4.0, -3.6);
    ctx.lineTo(2.4, -1.6);
    ctx.lineTo(-3.0, -1.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Helmet skull bowl (black for Prussia/Austria, brass for Coalition, steel for France)
    ctx.fillStyle = np.helmetBowl;
    ctx.beginPath();
    ctx.arc(0, -0.4, 4.2, Math.PI, 0);
    ctx.lineTo(5.6, 1.0);
    ctx.lineTo(-4.8, 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fur turban band around helmet base
    ctx.fillStyle = '#241B14';
    ctx.fillRect(-4.3, -1.1, 8.6, 1.6);

    // Tall colorful side plume
    ctx.fillStyle = plume;
    ctx.beginPath();
    ctx.ellipse(-2.0, -5.4, 1.35, 2.9, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (np.plumeBase) {
      ctx.fillStyle = np.plumeBase;
      ctx.beginPath();
      ctx.ellipse(-1.8, -3.7, 1.15, 1.1, -0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore(); // end cavalry headdress

  // Sword arm + Curved Napoleonic Heavy Cavalry Saber
  const slashPhase = isAttack ? Math.sin(animTime * 19) : 0;
  const rProg = isReload
    ? reloadProgress > 0
      ? reloadProgress
      : (animTime * 0.8) % 1
    : 0;
  const armAngle = isAttack
    ? -1.15 + (slashPhase * 0.5 + 0.5) * 1.95
    : isReload
    ? 0.45 - Math.sin(rProg * Math.PI) * 1.35
    : isMoving
    ? -0.55 + Math.sin(gPhase) * 0.12
    : isRetreat
    ? -0.95
    : -0.78 + Math.sin(animTime * 2.6) * 0.06;

  ctx.save();
  ctx.translate(0.6, -8.2);
  ctx.rotate(armAngle);

  // Sleeved sword arm with bright cuff
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(7.4, -1.0);
  ctx.stroke();
  ctx.strokeStyle = coatLight;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Ornate brass basket-hilt guard
  ctx.fillStyle = gold;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(8.2, -1.1, 2.2, 3.0, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Curved gleaming 1812 steel saber blade
  ctx.fillStyle = '#E8EEF5';
  ctx.strokeStyle = '#2B313B';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(9.4, -2.0);
  ctx.quadraticCurveTo(18.5, -3.4, 24.8, -6.2);
  ctx.quadraticCurveTo(19.0, -0.6, 9.4, -0.3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore(); // end sword arm

  // Gleaming sweeping saber slash arc on melee strike
  if (isAttack && slashPhase > -0.15) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 250, 226, ${0.45 + 0.45 * Math.max(0, slashPhase)})`;
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(4, -7, 21.5, -1.15, 0.55);
    ctx.stroke();

    ctx.strokeStyle = `rgba(232, 196, 94, ${0.32 + 0.35 * Math.max(0, slashPhase)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(4, -7, 17.5, -1.0, 0.45);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end rider
  ctx.restore(); // end retreat flip
}

export function drawUnitSprite(
  ctx: CanvasRenderingContext2D,
  type: UnitType,
  team: Team,
  state: UnitState,
  animTime: number,
  facing: 1 | -1,
  scale = 1,
  bayonetCharging = false,
  skin?: UnitSkin,
  reloadProgress = 0
) {
  const resolvedSkin = resolveSkin(team, skin);
  const pal = SKIN_PALETTES[resolvedSkin];
  ctx.save();
  ctx.scale(facing * scale, scale);

  switch (type) {
    case 'soldier':
      drawSoldierSprite(ctx, team, pal, state, animTime, bayonetCharging, resolvedSkin, reloadProgress);
      break;
    case 'musket_soldier':
      drawMusketSoldierSprite(ctx, team, state, animTime, reloadProgress, skin);
      break;
    case 'napoleonic_artillery':
      drawNapoleonicArtillerySprite(ctx, team, state, animTime, reloadProgress, skin);
      break;
    case 'napoleonic_cavalry':
      drawNapoleonicCavalrySprite(ctx, team, state, animTime, reloadProgress, skin);
      break;
    case 'machinegunner':
      drawMachineGunnerSprite(ctx, team, pal, state, animTime, resolvedSkin, reloadProgress);
      break;
    case 'artillery':
      drawArtillerySprite(ctx, team, pal, state, animTime, resolvedSkin, reloadProgress);
      break;
    case 'tank':
      drawEarlyTankSprite(ctx, team, pal, state, animTime, resolvedSkin, reloadProgress);
      break;
    case 'armoured_car':
      drawArmouredCarSprite(ctx, team, pal, state, animTime, resolvedSkin, reloadProgress);
      break;
    case 'bicycle':
      drawBicycleSprite(ctx, team, pal, state, animTime, resolvedSkin, reloadProgress);
      break;
    case 'stormtrooper':
      drawStormtrooperSprite(ctx, pal, state, animTime, resolvedSkin, reloadProgress);
      break;
    case 'cavalry':
      drawCavalrySprite(ctx, team, pal, state, animTime, resolvedSkin, reloadProgress);
      break;
    case 'zeppelin':
      drawZeppelinSprite(ctx, pal, state, animTime, resolvedSkin, reloadProgress);
      break;
    case 'biplane':
      drawBiplaneSprite(ctx, team, pal, state, animTime, resolvedSkin, reloadProgress);
      break;
  }

  ctx.restore();
}
