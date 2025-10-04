import { UserButton as ClerkUserButton } from "@clerk/clerk-react";

export default function UserButton() {
  return (
    <ClerkUserButton 
      appearance={{
        elements: {
          avatarBox: "w-8 h-8",
          userButtonPopoverCard: "shadow-lg border bg-background",
          userButtonPopoverActionButton: "hover:bg-accent text-foreground",
          userButtonPopoverActionButtonText: "text-foreground",
          userButtonPopoverFooter: "hidden"
        }
      }}
      showName={false}
      userProfileMode="navigation"
      userProfileUrl="/user-profile"
    />
  );
}