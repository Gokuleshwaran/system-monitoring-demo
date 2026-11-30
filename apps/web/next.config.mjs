/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@monitor/validation", "@monitor/shared-types", "@monitor/api-contracts"],
};

export default nextConfig;
