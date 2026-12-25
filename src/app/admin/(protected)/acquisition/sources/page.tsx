import { AcquisitionNav } from "@/components/admin/AcquisitionNav";
import { AcquisitionSourcesForm } from "@/components/admin/AcquisitionSourcesForm";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AcquisitionSourcesPage() {
  const sources = await prisma.feedSource.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl text-navy-950">Feed sources</h1>
      <AcquisitionNav current="/admin/acquisition/sources/" />
      <AcquisitionSourcesForm
        initialSources={sources.map((source) => ({
          ...source,
          credentialsConfigured: source.credentialEnvKeys.every((key) => Boolean(process.env[key])),
        }))}
      />
    </div>
  );
}
