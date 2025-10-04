import React, { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";

export function UploadFileDialog({ open, onOpenChange, title, accept, help }: { open: boolean; onOpenChange: () => void; title: string; accept: string; help: string }) {
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload {title}</DialogTitle>
          <DialogDescription>{help}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder={`e.g. ${title}`} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="file">File</Label>
            <Input id="file" type="file" accept={accept} onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <div className="mt-1 text-xs text-muted-foreground">Accepted: {accept.replace(/,/g, ", ")}</div>
          </div>
          <div className="flex justify-between">
            <Button 
              variant="outline" 
              size="sm"
              disabled={!file}
              onClick={() => {
                setFile(null);
                setName("");
                toast({ title: "File removed", description: "Selected file has been removed." });
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
            <Button onClick={() => {
              if (!file) { toast({ title: "Select a file", description: "Please choose a file to upload." }); return; }
              toast({ title: `${title} uploaded`, description: `${name || file.name} has been uploaded.` });
              onOpenChange();
            }}>Submit</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
