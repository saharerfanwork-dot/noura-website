/** @type {import('next').NextConfig} */
const isStaticExport = process.env.STATIC_EXPORT === "true";
const rawBasePath = process.env.PAGES_BASE_PATH || "";
const basePath =
  rawBasePath && rawBasePath !== "/" ? rawBasePath.replace(/\/+$/, "") : "";

const nextConfig = {
  ...(isStaticExport ? { output: "export", trailingSlash: true } : {}),
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    // Keep module resolution anchored to this project's canonical node_modules
    // path so Windows drive-letter casing across junctions never creates
    // duplicate Next.js context modules (e.g. ActionQueueContext).
    config.resolve.symlinks = false;
    return config;
  },
};

export default nextConfig;
