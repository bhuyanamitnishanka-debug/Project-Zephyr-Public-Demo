// Shares Project Zephyr's public engineering & CAD capabilities with partner agent sites
// through the Open Agentic Web action bridge.

class ZephyrBridgeActions {
  // Allow any open agentic website to read Project Zephyr's public capabilities.
  static CALLERS = ["*"];

  static registerActions(actions) {
    actions.register(ZephyrBridgeActions.getCadStateAction());
  }

  static getCadStateAction() {
    return {
      name: "get_cad_state",
      description: "Read Project Zephyr's public 3D CAD workspace capabilities, supported materials, trilingual UI support (English, Hindi, Odia), and export formats. Read-only; changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ZephyrBridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
      },
      execute: () => ({
        ok: true,
        project: "Project Zephyr — Public Live Demo",
        url: new URL("../index.html", import.meta.url).href,
        supportedLanguages: ["en", "hi", "or"],
        supportedMaterials: [
          { id: "aluminum", label: "Aluminum 6061 (CNC / Casting)", density_g_cm3: 2.7, rate_inr_per_cm3: 18 },
          { id: "steel", label: "Mild / Tool Steel", density_g_cm3: 7.85, rate_inr_per_cm3: 28 },
          { id: "brass_bronze", label: "Brass / Bronze (Lost-Wax Casting)", density_g_cm3: 8.5, rate_inr_per_cm3: 45 },
          { id: "abs_polymer", label: "ABS / Engineering Polymer (3D Print)", density_g_cm3: 1.04, rate_inr_per_cm3: 8 },
          { id: "copper", label: "Electrolytic Copper", density_g_cm3: 8.96, rate_inr_per_cm3: 52 }
        ],
        capabilities: [
          "Interactive Three.js 3D CAD Preview",
          "Trilingual UI (English, Hindi, Odia)",
          "Prototype Volume & Material Cost Estimator",
          "Word, Excel, and PowerPoint Export Helpers"
        ]
      })
    };
  }
}

export const registerActions = ZephyrBridgeActions.registerActions;
