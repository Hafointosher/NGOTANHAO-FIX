// NGOTANHAO-FIX 2.4.0 | Ngô Tấn Hào (ngotanhao)
// Cloudflare Worker delivery gateway v0.5-ngotanhao
// PowerShell sources are bundled at deploy time, not fetched over HTTP at runtime.
import mainScript from "../../NgoTanHaoFix.ps1";
import phoneScript from "../../NgoTanHaoFix.PhoneActivation.ps1";
import repairScript from "../../NgoTanHaoFix.Repair.ps1";
import convertScript from "../../NgoTanHaoFix.OfficeConvert.ps1";

const GATEWAY_BUILD = "v0.5-ngotanhao";

const RELEASE = Object.freeze({
  main: { marker: "# NGOTANHAO-PS1: 2.4.0", code: mainScript },
  phone: { marker: "# NGOTANHAO-PHONE: 2.4.0", code: phoneScript },
  repair: { marker: "# NGOTANHAO-REPAIR: 2.4.0", code: repairScript },
  convert: { marker: "# NGOTANHAO-OFFICE-CONVERT: 2.4.0", code: convertScript },
});

function reply(body, status = 200) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Pragma": "no-cache",
    },
  });
}

function checkScripts() {
  if (
    !RELEASE.main.code.startsWith(RELEASE.main.marker) ||
    !RELEASE.phone.code.startsWith(RELEASE.phone.marker) ||
    !RELEASE.repair.code.startsWith(RELEASE.repair.marker) ||
    !RELEASE.convert.code.startsWith(RELEASE.convert.marker)
  ) {
    return "Version mismatch: reviewed NGOTANHAO-FIX 2.4.0 sources required";
  }
  return null;
}

export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return reply("Method not allowed", 405);
    }
    const { pathname } = new URL(request.url);

    if (!["/version", "/w", "/phone", "/repair", "/convert"].includes(pathname)) {
      return reply("Not found", 404);
    }

    const error = checkScripts();
    if (error) return reply(error, 503);
    if (pathname === "/version") {
      return reply("NGOTANHAO FIX 2.4.0 | Ngô Tấn Hào | Cloudflare bundled gateway | " + GATEWAY_BUILD);
    }

    const codes = {
      "/w": mainScript,
      "/phone": phoneScript,
      "/repair": repairScript,
      "/convert": convertScript,
    };
    return request.method === "HEAD" ? reply("") : reply(codes[pathname]);
  },
};
