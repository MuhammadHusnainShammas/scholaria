import { Bell } from "lucide-react";

export default function Header() {
  return (
    <header className="border-border flex h-16.5 w-full items-center justify-between border-b-2 px-8">
      <h3>Page Name</h3>

      <div className="flex items-center gap-4">
        <Bell size={24} />

        <img
          src="https://tse1.mm.bing.net/th/id/OIP.tHQsHW3_feJZD6G4hCTT1gHaJy?r=0&rs=1&pid=ImgDetMain&o=7&rm=3"
          alt="profile image"
          className="size-10 max-w-full rounded-full object-cover"
        />
      </div>
    </header>
  );
}
