import classNames from "classnames";
import type { ComponentProps } from "react";

const variants = {
  primary: "bg-accent text-black hover:bg-accent-hover",
  ghost: "text-secondary hover:bg-surface-hover hover:text-white",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
};

/** The app's button styles. Pass `className` for size and shape. */
export function Button({
  variant = "ghost",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classNames(
        "flex cursor-pointer items-center justify-center gap-2 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
