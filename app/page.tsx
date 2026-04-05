import PlantDashboard from "@/components/PlantDashboard";
import { getDashboardPayload } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function Page() {
  const initialData = await getDashboardPayload();

  return <PlantDashboard initialData={initialData} />;
}
