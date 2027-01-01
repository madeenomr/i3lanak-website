import * as DialogPrimitive from "@radix-ui/react-dialog";
import { brand } from "@shared/brand.config";
import { X } from "lucide-react";
import CallRequestForm from "@/components/CallRequestForm";

export default function CallDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-[rgba(8,20,80,.55)] backdrop-blur-[3px]" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-8 fixed inset-x-0 bottom-0 z-50 max-h-[94svh] overflow-y-auto rounded-t-[26px] bg-paper text-navy shadow-[0_-10px_50px_rgba(8,26,110,.35)] outline-none md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:max-h-[90vh] md:w-[min(760px,calc(100vw-48px))] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[28px]"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-navy/10 bg-paper/95 px-5 py-2 backdrop-blur md:px-8">
            <DialogPrimitive.Title className="display text-[22px] md:text-[28px]">
              Book a {brand.call.minutes}-min call
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              className="-mr-2 flex size-[56px] items-center justify-center rounded-full hover:bg-navy/5"
              aria-label="Close"
            >
              <X className="size-7" />
            </DialogPrimitive.Close>
          </div>
          <div className="px-5 pt-6 pb-[max(28px,env(safe-area-inset-bottom))] md:px-8 md:pb-9">
            <CallRequestForm idPrefix="dialog" />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
