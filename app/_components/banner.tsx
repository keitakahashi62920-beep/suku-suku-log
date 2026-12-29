import { Icon } from "./icon";

type BannerProps = { message: string; success?: boolean };

export function Banner({ message, success = false }: BannerProps) {
  return (
    <div role={success ? "status" : "alert"} className={success ? "success" : "error-banner"}>
      <Icon name={success ? "check" : "alertBanner"} />
      <span>{message}</span>
    </div>
  );
}
