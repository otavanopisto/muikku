import {
  animate,
  AnimationPlaybackControls,
  motion,
  useDragControls,
  useMotionValue,
} from "framer-motion";
import * as React from "react";
import { Provider, ReactReduxContext } from "react-redux";
import { IconButton } from "../button";
import Portal from "../portal";

// Using RouterContext to fix the issue with the dropdown router items not working because they are rendered outside of the router context
import { __RouterContext as RouterContext } from "react-router";
import Dropdown from "../dropdown";

const HANDLE_SIZE = 44;
const EDGE_GAP = 10;
const COLLAPSE_DURATION = 0.3;

type HandlePosition = "top" | "left";
type CollapseDock = "left" | "right";

/**
 * DraggableWindowProps
 */
interface DraggableWindowProps {
  children: React.ReactNode;
  className?: string;
  initialPosition?: { x: number; y: number };
  dragHandleClassName?: string;
  handlePosition?: HandlePosition;
  handleContent?: React.ReactNode;
  collapsible?: boolean;
  collapseDock?: CollapseDock;
  collapseLabel?: string;
  expandLabel?: string;
  defaultCollapsed?: boolean;
  width?: number | string;
  height?: number | string;
  onCollapsedChange?: (collapsed: boolean) => void;
}

/**
 * DraggableWindow - A simple draggable window component
 * @param props props
 */
function DraggableWindow(props: DraggableWindowProps) {
  const {
    className = "draggable-window",
    initialPosition,
    dragHandleClassName,
    handlePosition = "top",
    collapsible = false,
    collapseDock = "right",
    collapseLabel = "Hide window",
    expandLabel = "Show window",
    defaultCollapsed = false,
    width = 220,
    height = 350,
    handleContent,
    onCollapsedChange,
  } = props;

  const [dragging, setDragging] = React.useState<boolean>(false);
  const [collapsed, setCollapsed] = React.useState<boolean>(
    collapsible && defaultCollapsed
  );
  const dragControls = useDragControls();
  const windowRef = React.useRef<HTMLDivElement>(null);
  const constraintsRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const handleRef = React.useRef<HTMLDivElement>(null);
  const collapseAnimationRef = React.useRef<AnimationPlaybackControls | null>(
    null
  );
  const expandedPositionRef = React.useRef({
    x: initialPosition?.x ?? 0,
    y: initialPosition?.y ?? 0,
  });
  const collapsedRef = React.useRef(collapsed);
  const hasMountedRef = React.useRef(false);

  const x = useMotionValue(initialPosition?.x ?? 0);
  const y = useMotionValue(initialPosition?.y ?? 0);

  collapsedRef.current = collapsed;

  const sideHandle = handlePosition === "left";
  const windowWidth =
    typeof width === "number" && sideHandle ? width + HANDLE_SIZE : width;

  /**
   * Returns the visible handle size used when the window is docked
   */
  const getHandleSize = () => {
    if (sideHandle && handleRef.current) {
      return handleRef.current.offsetWidth;
    }

    return HANDLE_SIZE;
  };

  /**
   * Stops a running collapse or expand animation
   */
  const stopCollapseAnimation = () => {
    collapseAnimationRef.current?.stop();
    collapseAnimationRef.current = null;
  };

  /**
   * Animates the window x position
   * @param nextX target x
   */
  const animateX = (nextX: number) => {
    stopCollapseAnimation();
    collapseAnimationRef.current = animate(x, nextX, {
      duration: COLLAPSE_DURATION,
      ease: "easeInOut",
    });
  };

  /**
   * Animates the window y position
   * @param nextY target y
   */
  const animateY = (nextY: number) => {
    animate(y, nextY, {
      duration: COLLAPSE_DURATION,
      ease: "easeInOut",
    });
  };

  /**
   * Calculates x so the window sits outside the screen and only the handle remains visible
   */
  const getCollapsedX = () => {
    if (!windowRef.current) {
      return x.get();
    }

    const rect = windowRef.current.getBoundingClientRect();
    const handleSize = getHandleSize();
    const targetLeft =
      collapseDock === "right"
        ? window.innerWidth - handleSize
        : handleSize - rect.width;

    return x.get() + (targetLeft - rect.left);
  };

  /**
   * Keeps the restored window inside the viewport
   * @param nextX x
   * @param nextY y
   */
  const getClampedExpandedPosition = (nextX: number, nextY: number) => {
    if (!windowRef.current) {
      return { x: nextX, y: nextY };
    }

    const rect = windowRef.current.getBoundingClientRect();
    const maxX = Math.max(0, window.innerWidth - rect.width - EDGE_GAP);
    const maxY = Math.max(0, window.innerHeight - rect.height - EDGE_GAP);
    const minOffset = -EDGE_GAP;

    return {
      x: Math.min(Math.max(nextX, minOffset), maxX - EDGE_GAP),
      y: Math.min(Math.max(nextY, minOffset), maxY - EDGE_GAP),
    };
  };

  const getCollapsedXRef = React.useRef(getCollapsedX);
  const animateXRef = React.useRef(animateX);
  const animateYRef = React.useRef(animateY);
  const getClampedExpandedPositionRef = React.useRef(
    getClampedExpandedPosition
  );

  getCollapsedXRef.current = getCollapsedX;
  animateXRef.current = animateX;
  animateYRef.current = animateY;
  getClampedExpandedPositionRef.current = getClampedExpandedPosition;

  React.useEffect(() => {
    document.body.classList.toggle("draggable-window-dragging", dragging);

    return () => {
      document.body.classList.remove("draggable-window-dragging");
    };
  }, [dragging]);

  React.useEffect(() => {
    onCollapsedChange?.(collapsed);
  }, [collapsed, onCollapsedChange]);

  React.useLayoutEffect(() => {
    if (!collapsible) {
      return;
    }

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;

      if (collapsed) {
        x.set(getCollapsedXRef.current());
      }

      return;
    }

    if (collapsed) {
      animateXRef.current(getCollapsedXRef.current());
      return;
    }

    const restored = getClampedExpandedPositionRef.current(
      expandedPositionRef.current.x,
      expandedPositionRef.current.y
    );
    animateXRef.current(restored.x);
    animateYRef.current(restored.y);
  }, [collapsed, collapsible, collapseDock, x]);

  React.useEffect(() => {
    /**
     * Keeps a collapsed window docked after viewport changes
     */
    const handleResize = () => {
      if (!collapsedRef.current || !windowRef.current) {
        return;
      }

      x.set(getCollapsedXRef.current());
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [x]);

  React.useEffect(
    () => () => {
      stopCollapseAnimation();
    },
    []
  );

  /**
   * Starts dragging from the handle unless the event comes from the toggle
   * @param e event
   */
  const handleHandlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest(".draggable-window__toggle")) {
      return;
    }

    e.preventDefault();
    setDragging(true);
    dragControls.start(e);
  };

  /**
   * Ends dragging
   */
  const handleHandlePointerUp = () => {
    setDragging(false);
  };

  /**
   * Prevents the toggle press from starting a drag
   * @param e event
   */
  const handleTogglePointerDown = (
    e: React.PointerEvent<HTMLAnchorElement>
  ) => {
    e.stopPropagation();
  };

  /**
   * Toggles collapsed state from the handle button
   * @param e event
   */
  const handleToggleCollapsed = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!collapsible) {
      return;
    }

    if (!collapsed) {
      expandedPositionRef.current = { x: x.get(), y: y.get() };
    }

    setCollapsed((current) => !current);
  };

  const windowClassName = [
    className,
    sideHandle ? "draggable-window--handle-left" : "",
    collapsed ? "draggable-window--collapsed" : "",
    collapsed ? `draggable-window--dock-${collapseDock}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const constraintsClassName = [
    "draggable-window__constraints",
    collapsed && collapseDock === "left"
      ? "draggable-window__constraints--collapsed-left"
      : "",
    collapsed && collapseDock === "right"
      ? "draggable-window__constraints--collapsed-right"
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  const contentClassName = [
    "draggable-window__content",
    dragging ? "draggable-window__content--dragging" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const toggleIcon =
    collapseDock === "right"
      ? collapsed
        ? "arrow-left"
        : "arrow-right"
      : collapsed
        ? "arrow-right"
        : "arrow-left";

  const windowContent = (
    <>
      <div ref={constraintsRef} className={constraintsClassName} />
      <motion.div
        ref={windowRef}
        drag={collapsed ? "y" : true}
        dragMomentum={false}
        dragListener={false}
        dragConstraints={constraintsRef}
        dragControls={dragControls}
        className={windowClassName}
        style={{
          width: windowWidth,
          height: height,
          x,
          y,
        }}
      >
        <div
          ref={handleRef}
          className={dragHandleClassName || "draggable-window__header"}
          onPointerDown={handleHandlePointerDown}
          onPointerUp={handleHandlePointerUp}
          onPointerCancel={handleHandlePointerUp}
        >
          <span className="draggable-window__grip" aria-hidden="true" />
          {handleContent}
          {collapsible && (
            <Dropdown
              openByHover
              modifier="draggable-window-tooltip"
              content={<p>{collapsed ? expandLabel : collapseLabel}</p>}
            >
              <IconButton
                icon={toggleIcon}
                className="draggable-window__toggle"
                aria-expanded={!collapsed}
                aria-label={collapsed ? expandLabel : collapseLabel}
                onPointerDown={handleTogglePointerDown}
                onClick={handleToggleCollapsed}
              />
            </Dropdown>
          )}
        </div>
        <div ref={contentRef} className={contentClassName}>
          {props.children}
        </div>
      </motion.div>
    </>
  );

  // Using ReactReduxContext and RouterContext consumers to get
  // the store and router context inside the portal.
  // This is needed because Portal component is rendered outside of the router context
  // and some of the components inside the portal needs to have access to the store and router context.
  return (
    <ReactReduxContext.Consumer>
      {({ store }) => (
        <RouterContext.Consumer>
          {(routerContext) => (
            <Portal isOpen>
              <Provider store={store}>
                <RouterContext.Provider value={routerContext}>
                  {windowContent}
                </RouterContext.Provider>
              </Provider>
            </Portal>
          )}
        </RouterContext.Consumer>
      )}
    </ReactReduxContext.Consumer>
  );
}

export default DraggableWindow;
