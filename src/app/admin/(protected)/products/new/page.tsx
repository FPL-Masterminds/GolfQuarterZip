import { ProductForm } from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-4xl text-navy-950">Add a product</h1>
      <p className="text-sm text-slate-600">New products start as candidates and stay off the public website until published.</p>
      <ProductForm />
    </div>
  );
}
