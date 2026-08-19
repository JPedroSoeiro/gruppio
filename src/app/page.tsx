import LocationExplorer from "@/components/location/LocationExplorer";
import { INITIAL_LOCATIONS } from "@/services/mockData";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-zinc-50">
      <LocationExplorer initialLocations={INITIAL_LOCATIONS} />
    </div>
  );
}
