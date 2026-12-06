"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { voteCorridorAction } from "../_actions/vote-corridor";
import { useIsDesktop } from "../_lib/use-is-desktop";

interface VoteCorridorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PRESET_CORRIDORS = [
  "Lanang–Sasa",
  "Buhangin",
  "Toril",
  "Mintal",
  "Calinan",
] as const;

export function VoteCorridorDialog({
  open,
  onOpenChange,
}: VoteCorridorDialogProps) {
  const isDesktop = useIsDesktop();
  const [customCorridor, setCustomCorridor] = useState("");
  const [isPending, startTransition] = useTransition();

  function submitVote(corridorName: string) {
    const trimmed = corridorName.trim();
    if (!trimmed) {
      toast.error("Please pick or enter a Davao area.");
      return;
    }

    startTransition(async () => {
      const result = await voteCorridorAction({ corridor_name: trimmed });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Vote recorded! Thanks for helping us pick the next area.");
      setCustomCorridor("");
      onOpenChange(false);
    });
  }

  const voteBody = (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {PRESET_CORRIDORS.map((corridor) => (
          <Button
            key={corridor}
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => submitVote(corridor)}
            className="min-h-11 rounded-full px-4 text-xs font-medium"
          >
            {corridor}
          </Button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitVote(customCorridor);
        }}
        className="space-y-2 border-t border-border pt-3"
      >
        <Label htmlFor="custom-corridor">Other Davao area</Label>
        <div className="flex gap-2">
          <Input
            id="custom-corridor"
            maxLength={80}
            placeholder="e.g. Maa, Bangkal, Calinan"
            value={customCorridor}
            onChange={(e) => setCustomCorridor(e.target.value)}
            className="min-h-11"
          />
          <Button
            type="submit"
            disabled={isPending || !customCorridor.trim()}
            className="min-h-11 shrink-0"
          >
            {isPending ? "Saving..." : "Vote"}
          </Button>
        </div>
      </form>
    </div>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="border border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Vote for Next Area</DialogTitle>
            <DialogDescription>
              Currently covering Roxas–Obrero–Bajada and Matina–Ecoland. Where
              should AbangDVO expand next?
            </DialogDescription>
          </DialogHeader>
          {voteBody}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="max-h-[90dvh] border-border bg-card">
        <DrawerHeader className="text-left">
          <DrawerTitle>Vote for Next Area</DrawerTitle>
          <DrawerDescription>
            Currently covering Roxas–Obrero–Bajada and Matina–Ecoland. Where
            should AbangDVO expand next?
          </DrawerDescription>
        </DrawerHeader>
        <div className="overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {voteBody}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
