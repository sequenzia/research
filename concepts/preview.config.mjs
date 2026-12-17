import site from "../next.config.mjs";

// Previously shared Synapse and Studio URLs still open the same page.
const config = {
  ...site,
  async redirects() {
    return [
      { source: "/synapse", destination: "/", permanent: false },
      { source: "/synapse/:path+", destination: "/:path+", permanent: false },
      { source: "/studio", destination: "/?studio=1", permanent: false },
      { source: "/studio/:path+", destination: "/:path+?studio=1", permanent: false },
    ];
  },
};

export default config;
