import "./StickerPack.css";

// The drawings people can take: each downloads as the file type shown on its tile.
const FREE_ICONS = [
  { file: "rainbow", ext: "png", label: "Rainbow" },
  { file: "cloud", ext: "png", label: "Cloud" },
  { file: "sun", ext: "png", label: "Sun" },
  { file: "star", ext: "png", label: "Star" },
  { file: "moon", ext: "png", label: "Moon" },
  { file: "atom", ext: "png", label: "Atom" },
  { file: "coffee-cup", ext: "png", label: "Coffee cup" },
  { file: "arcadia-portrait", ext: "png", label: "Portrait with a hard hat" },
  { file: "portrait", ext: "png", label: "Portrait" },
  { file: "guitar", ext: "png", label: "Guitar" },
  { file: "vinyl-record", ext: "svg", label: "Vinyl record" },
  { file: "broccoli", ext: "svg", label: "Broccoli" },
  { file: "burger", ext: "svg", label: "Burger" },
  { file: "campfire", ext: "svg", label: "Campfire" },
  { file: "coffee", ext: "svg", label: "Coffee cup" },
  { file: "drink", ext: "svg", label: "Drink" },
  { file: "fries", ext: "svg", label: "Fries" },
  { file: "hourglass", ext: "svg", label: "Hourglass" },
  { file: "ice-cream", ext: "svg", label: "Ice cream" },
  { file: "laptop", ext: "svg", label: "Laptop" },
  { file: "money", ext: "svg", label: "Money" },
  { file: "pizza", ext: "svg", label: "Pizza" },
  { file: "snake", ext: "svg", label: "Snake" },
  { file: "sunglasses", ext: "svg", label: "Sunglasses" },
  { file: "tissues", ext: "svg", label: "Tissues" },
];

/* The free hand-drawn icons: tap one to download it. Lives at the bottom of the Craft page. */
const StickerPack = () => (
  <section className="footer-iconpack craft-stickers" aria-label="Free icons to download">
    <p className="footer-iconpack-title">take an icon, it's free</p>
    <ul className="footer-iconpack-list">
      {FREE_ICONS.map(({ file, ext, label }) => (
        <li key={file}>
          <a className="footer-iconpack-item" href={`/footer/free-icons/${file}.${ext}`} download={`${file}.${ext}`} aria-label={`Download ${label} as ${ext.toUpperCase()}`}>
            <img src={`/footer/free-icons/${file}.${ext}`} alt="" width="48" height="48" className="footer-iconpack-img" draggable="false" />
            <span className="footer-iconpack-png">{ext}</span>
          </a>
        </li>
      ))}
    </ul>
  </section>
);

export default StickerPack;
