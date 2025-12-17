import { signOut } from "@/auth";
import { Button } from "@/components/ui/button";
import { LogOut, User as UserIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface UserNavProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function UserNav({ user }: UserNavProps) {
  return (
    <div className="border-t p-4 bg-gray-50/50 dark:bg-gray-800/50">
      <div className="flex items-center gap-3 mb-4">
        <Avatar className="h-9 w-9 border">
          <AvatarImage src={user.image || ""} alt={user.name || "User"} />
          <AvatarFallback className="bg-primary/10 text-primary font-bold">
            {user.name?.charAt(0).toUpperCase() || (
              <UserIcon className="h-4 w-4" />
            )}
          </AvatarFallback>
        </Avatar>
        <div className="grid gap-0.5 text-sm">
          <span className="font-semibold truncate">{user.name}</span>
          <span className="text-xs text-muted-foreground truncate max-w-35">
            {user.email}
          </span>
        </div>
      </div>

      <form
        action={async () => {
          "use server";
          await signOut();
        }}
      >
        <Button
          variant="outline"
          size="sm"
          className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sair
        </Button>
      </form>
    </div>
  );
}
