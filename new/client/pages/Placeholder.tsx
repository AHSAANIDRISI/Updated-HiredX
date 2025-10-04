import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function PlaceholderPage({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h1 className="text-3xl font-bold">{title}</h1>
      {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      <div className="mt-6">
        <Link to="/"><Button variant="outline">Back to Home</Button></Link>
      </div>
    </div>
  );
}
