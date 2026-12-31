import { cn } from "@/lib/utils";

/**
 * Full-height drag strip rendered on the right edge of a sidebar.
 * Drag to resize, double-click to reset, arrow keys for keyboard users.
 */
export default function SidebarResizeHandle({
  onPointerDown,
  onDoubleClick,
  onKeyDown,
  className,
}) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize sidebar"
      tabIndex={0}
      title="Drag to resize. Double-click to reset."
      onPointerDown={onPointerDown}
      onDoubleClick={onDoubleClick}
      onKeyDown={onKeyDown}
      className={cn(
        "absolute right-0 top-0 z-20 h-full w-1.5 cursor-col-resize touch-none bg-transparent outline-none transition-colors duration-150 hover:bg-blue-500/30 focus-visible:bg-blue-500/30",
        className,
      )}
    >
      <span className="sr-only">Drag to resize the sidebar</span>
    </div>
  );
}
