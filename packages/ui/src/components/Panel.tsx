import { forwardRef, HTMLAttributes, ReactNode } from "react";

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  header?: ReactNode;
}

export const Panel = forwardRef<HTMLDivElement, PanelProps>(
  ({ className = "", header, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`flex flex-col rounded-lg border border-zinc-200 bg-white ${className}`}
        {...props}
      >
        {header && (
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
            {header}
          </div>
        )}
        <div className="flex-1 overflow-auto">{children}</div>
      </div>
    );
  }
);

Panel.displayName = "Panel";

export interface PanelGroupProps extends HTMLAttributes<HTMLDivElement> {
  direction?: "horizontal" | "vertical";
}

export const PanelGroup = forwardRef<HTMLDivElement, PanelGroupProps>(
  ({ className = "", direction = "horizontal", children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`flex ${direction === "horizontal" ? "flex-row" : "flex-col"} gap-4 ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

PanelGroup.displayName = "PanelGroup";
