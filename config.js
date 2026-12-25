window.MARE_ALTA_API_BASE =
  window.MARE_ALTA_API_URL ??
  (location.hostname.includes("staging")
    ? "https://mare-alta-api-staging-w4wh.kymus.app"
    : "https://mare-alta-api-j6cp.kymus.app");
