import Image from "next/image";

/** 名前ごとの [Figma書き出しファイル名, 表示サイズ(px)] */
const icons = {
  sprout: ["059efb22c705ad82", 20],
  exit: ["1c213cb0b919ef00", 16],
  milk: ["1794196a15b734ac", 18],
  diaper: ["74cf3a11ebc61ad3", 18],
  plus: ["9b68793c483b329f", 18],
  plusGreen: ["a06880f3a719fed0", 18],
  milkSmall: ["73544eab14d6b421", 16],
  diaperSmall: ["3ba2a414c77fdf8f", 16],
  check: ["1658f5acf3d5bd02", 16],
  back: ["26bab21cfe1dbdcf", 19],
  milkLarge: ["21db2bcaa6ddb38c", 24],
  diaperLarge: ["7bc8697bef35c3dd", 24],
  calendar: ["0a3db1221aa8b63d", 18],
  time: ["b923b5981f5248f5", 18],
  alert: ["6ac5dd52d16eb10a", 15],
  alertBanner: ["9ce4344f01614d72", 17],
} as const;

export type IconName = keyof typeof icons;

export function Icon({ name }: { name: IconName }) {
  const [file, size] = icons[name];
  return (
    <Image
      alt=""
      src={`/figma/${file}.svg`}
      width={size}
      height={size}
      unoptimized
      loading="eager"
      className="icon"
    />
  );
}
