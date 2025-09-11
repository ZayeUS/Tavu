import { Button } from "@/components/ui/button";

export function EmptyState({ icon, title, description, action }) {
  const IconComponent = icon;
  return (
    <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-muted rounded-lg text-center h-full">
      <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-primary/10 text-primary">
        <IconComponent className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-muted-foreground">{description}</p>
      {action && (
        <Button className="mt-6" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
