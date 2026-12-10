/* The album's photographs, in the order they appear.
   Each entry:
     src      large image, about 2000px on the long edge (assets/album/large/...)
     thumb    small image for the contents grid (assets/album/thumb/...)
     w, h     pixel size of src, so pages lay out before images load
     title    short caption, e.g. "Drawing room"
     place    optional second line, e.g. "Georgian townhouse, Truro"
     alt      what the picture shows, for screen readers
   tools/prepare_photos.py writes this file from a folder of originals.
   Until Tom's photographs are in, entries with "scene" draw a painted-room
   illustration instead (the same ones used on the home page). */
window.TG_ALBUM = [
  { scene: 's-panel',   wall: 'primary',      title: 'Drawing room',          place: 'Panelling picked out in two tones' },
  { scene: 's-arch',    wall: 'secondary',    title: 'Hallway',               place: 'Arch, skirting and stair' },
  { scene: 's-kitchen', wall: 'accent',       title: 'Hand-painted kitchen',  place: 'Cabinetry, brushed by hand' },
  { scene: 's-sash',    wall: 'surface-tint', title: 'Sash windows',          place: 'Restored and repainted' },
  { scene: 's-paper',   wall: 'primary',      title: 'Wallpaper',             place: 'Hand-printed paper, matched and hung' },
  { scene: 's-facade',  wall: 'secondary',    title: 'Front door',            place: 'Exterior, made for the coast' },
  { scene: 's-hotel',   wall: 'primary',      title: 'Hotel bedroom',         place: 'Decorated with the hotel open' },
  { scene: 's-dining',  wall: 'metal',        title: 'Restaurant',            place: 'Dining room and bar' },
  { scene: 's-arch',    wall: 'accent',       title: 'Landing',               place: 'Limewash walls' },
  { scene: 's-panel',   wall: 'secondary',    title: 'Study',                 place: 'Deep colour, soft eggshell' },
  { scene: 's-kitchen', wall: 'primary',      title: 'Pantry',                place: 'Shelving and doors' },
  { scene: 's-sash',    wall: 'accent',       title: 'Bay window',            place: 'Shutters and cornice' }
];
