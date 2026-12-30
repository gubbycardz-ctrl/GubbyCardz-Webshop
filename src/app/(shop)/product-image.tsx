import Image from "next/image";
import { productImageUrl } from "@/modules/catalog";

/** The product's photo, or the logo while there is none. `className` sets the size of the box. */
export function ProductImage({ imageId, name, className = "" }: { imageId?: string; name: string; className?: string }) {
  if (!imageId) return <ProductImagePlaceholder className={className} />;
  return (
    <span className={`relative block overflow-hidden bg-gradient-to-br from-brand-blue/15 via-foreground/5 to-brand-red/15 ${className}`}>
      {/* Already shrunk at upload, so Next's image optimizer would only add cost. */}
      <Image src={productImageUrl(imageId)} alt={name} fill unoptimized className="object-contain" />
    </span>
  );
}

function ProductImagePlaceholder({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex items-center justify-center bg-gradient-to-br from-brand-blue/15 via-foreground/5 to-brand-red/15 ${className}`}
    >
      <Image src="/brand/logo-emblem.png" alt="" width={512} height={489} className="h-auto w-3/4 opacity-70" />
    </span>
  );
}
