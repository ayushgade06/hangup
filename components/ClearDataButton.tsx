"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { storage } from "@/lib/storage";
import { Button } from "@/components/ui";

export function ClearDataButton() {
  const [done, setDone] = useState(false);
  return (
    <div className="mt-4">
      <Button
        variant="secondary"
        onClick={() => {
          storage.clearAll();
          setDone(true);
        }}
      >
        <Trash2 className="size-4" aria-hidden />
        {done ? "Cleared" : "Clear all my data"}
      </Button>
    </div>
  );
}
