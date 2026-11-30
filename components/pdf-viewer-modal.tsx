"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

export function PdfViewerModal({
  src,
  title,
  onClose,
}: {
  src: string;
  title: string;
  onClose: () => void;
}) {
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 h-[90vh] w-[calc(100%_-_2rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 border bg-card shadow-xl"
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Dialog.Close
            aria-label="PDF penceresini kapat"
            className="absolute -top-3 -right-3 z-10 inline-flex size-8 items-center justify-center rounded-full border bg-card shadow-md hover:bg-accent"
          >
            <X className="size-4" />
          </Dialog.Close>
          <iframe src={src} className="h-full w-full" title={title} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
