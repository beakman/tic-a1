export const PALETTES = [
  { id: 'amber',  name: 'Ámbar',      darkMeta: '#07091a', lightMeta: '#f0e8d8',
    darkDots:  ['#07091a', '#c98b1a', '#e8a832'],
    lightDots: ['#f0e8d8', '#a05c08', '#7a4406'] },
  { id: 'ocean',  name: 'Océano',     darkMeta: '#040c18', lightMeta: '#eaf2fc',
    darkDots:  ['#040c18', '#2080e8', '#50a8f8'],
    lightDots: ['#eaf2fc', '#1464c8', '#0a4aa0'] },
  { id: 'forest', name: 'Bosque',     darkMeta: '#050f06', lightMeta: '#eaf4ea',
    darkDots:  ['#050f06', '#28b048', '#40d060'],
    lightDots: ['#eaf4ea', '#168038', '#0a6028'] },
  { id: 'mono',   name: 'Monocromo', darkMeta: '#0a0a0a', lightMeta: '#ffffff',
    darkDots:  ['#0a0a0a', '#555555', '#ededed'],
    lightDots: ['#ffffff', '#888888', '#0a0a0a'] },
] as const

export const BLOCK_INFO: Record<string, { group: string; roman: string; name: string; topics: number }> = {
  A1: { group: 'A. Temas generales',   roman: 'I',   name: 'Marco constitucional español y Unión Europea',      topics: 6  },
  A2: { group: 'A. Temas generales',   roman: 'II',  name: 'Actuación administrativa y gestión financiera',     topics: 7  },
  A3: { group: 'A. Temas generales',   roman: 'III', name: 'Estructura social y económica de España',           topics: 6  },
  A4: { group: 'A. Temas generales',   roman: 'IV',  name: 'Dirección pública',                                 topics: 8  },
  B1: { group: 'B. Temas específicos', roman: 'I',   name: 'Organización y gestión de sistemas de información', topics: 24 },
  B2: { group: 'B. Temas específicos', roman: 'II',  name: 'Tecnología básica',                                 topics: 34 },
  B3: { group: 'B. Temas específicos', roman: 'III', name: 'Ingeniería de los sistemas de información',         topics: 22 },
  B4: { group: 'B. Temas específicos', roman: 'IV',  name: 'Redes, comunicaciones e internet',                  topics: 26 },
}

export const ALL_BLOCKS = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4'] as const
