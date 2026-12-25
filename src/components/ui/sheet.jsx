"use client";

import { Dialog } from "@base-ui/react/dialog";
import { cn } from "cn";

function Sheet({ open, onOpenChange, children }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </Dialog.Root>
  );
}

function SheetTrigger({ render, ...props }) {
  return <Dialog.Trigger render={render} {...props} />;
}

function SheetContent({ className, children, side = "right", ...props }) {
  const sideClasses = {
    right: "inset-y-0 right-0 w-80 border-l",
    left: "inset-y-0 left-0 w-80 border-r",
    top: "inset-x-0 top-0 border-b",
    bottom: "inset-x-0 bottom-0 border-t",
  };

  return (
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
      <Dialog.Popup
        className={cn(
          "fixed z-50 bg-background p-6 shadow-lg",
          sideClasses[side],
          className
        )}
        {...props}
      >
        {children}
      </Dialog.Popup>
    </Dialog.Portal>
  );
}

function SheetHeader({ className, ...props }) {
  return (
    <div
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }) {
  return <Dialog.Title className={cn("text-lg font-semibold", className)} {...props} />;
}

export { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger };
