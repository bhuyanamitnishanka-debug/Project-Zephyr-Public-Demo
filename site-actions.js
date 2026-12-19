// Registers Project Zephyr's CAD, Cost Estimator, Language, and Export operations
// with the Open Agentic Web browser runtime.
// agent-manifest.json loads this module through "actions.module".

const MATERIAL_RATES = {
  aluminum: { density_g_cm3: 2.7, rate_inr_per_cm3: 18, label: "Aluminum 6061 (CNC / Casting)" },
  steel: { density_g_cm3: 7.85, rate_inr_per_cm3: 28, label: "Mild / Tool Steel" },
  brass_bronze: { density_g_cm3: 8.5, rate_inr_per_cm3: 45, label: "Brass / Bronze (Lost-Wax Casting)" },
  abs_polymer: { density_g_cm3: 1.04, rate_inr_per_cm3: 8, label: "ABS / Engineering Polymer (3D Print)" },
  copper: { density_g_cm3: 8.96, rate_inr_per_cm3: 52, label: "Electrolytic Copper" }
};

class ZephyrSiteActions {
  static registerActions(actions) {
    actions.register(ZephyrSiteActions.getCadStateAction());
    actions.register(ZephyrSiteActions.estimatePrototypeCostAction());
    actions.register(ZephyrSiteActions.setUiLanguageAction());
    actions.register(ZephyrSiteActions.exportEngineeringReportAction());
  }

  /**
   * 1. READ: Inspect current 3D CAD parameters, active language, and supported materials.
   */
  static getCadStateAction() {
    return {
      name: "get_cad_state",
      description: "Read Project Zephyr's current 3D CAD workspace state, active UI language (English, Hindi, or Odia), supported materials, and current prototype cost estimator values.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
      },
      execute: () => {
        const lang = document.documentElement.lang || localStorage.getItem("zephyr_lang") || "en";
        const customState = typeof window.ZephyrApp?.getState === "function"
          ? window.ZephyrApp.getState()
          : {};

        return {
          ok: true,
          project: "Project Zephyr — Public Live Demo",
          url: window.location.href,
          activeLanguage: lang,
          supportedLanguages: ["en", "hi", "or"],
          supportedMaterials: Object.entries(MATERIAL_RATES).map(([id, info]) => ({
            id,
            label: info.label,
            density_g_cm3: info.density_g_cm3,
            rate_inr_per_cm3: info.rate_inr_per_cm3
          })),
          capabilities: [
            "Interactive Three.js 3D CAD Preview",
            "Trilingual UI (English, Hindi, Odia)",
            "Prototype Volume & Material Cost Estimator",
            "Word (.doc), Excel (.csv/.xlsx), and PowerPoint (.pptx) Export Helpers"
          ],
          cadWorkspace: {
            renderer: "Three.js WebGL",
            status: "active",
            ...customState
          },
          timestamp: new Date().toISOString()
        };
      }
    };
  }

  /**
   * 2. WRITE: Calculate prototype fabrication cost from material and volume (cm³).
   */
  static estimatePrototypeCostAction() {
    return {
      name: "estimate_prototype_cost",
      description: "Calculate estimated prototype weight and fabrication budget based on material type and part volume in cubic centimeters (cm³), and update the estimator on the page if available.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["material", "volume_cm3"],
        properties: {
          material: {
            type: "string",
            enum: ["aluminum", "steel", "brass_bronze", "abs_polymer", "copper"],
            description: "Material identifier from website_get_cad_state."
          },
          volume_cm3: {
            type: "number",
            minimum: 1,
            maximum: 1000000,
            description: "Part volume in cubic centimeters (cm³)."
          },
          quantity: {
            type: "integer",
            minimum: 1,
            maximum: 500,
            description: "Number of prototype units (defaults to 1)."
          }
        }
      },
      execute: (args) => {
        const spec = MATERIAL_RATES[args.material];
        if (!spec) {
          return { ok: false, reason: "Unsupported material selected.", field: "material" };
        }

        const qty = args.quantity || 1;
        const unitWeightGrams = Number((args.volume_cm3 * spec.density_g_cm3).toFixed(2));
        const unitMaterialCostInr = Number((args.volume_cm3 * spec.rate_inr_per_cm3).toFixed(2));
        const setupFeeInr = 750;
        const totalEstimatedInr = Number(((unitMaterialCostInr * qty) + setupFeeInr).toFixed(2));
        const totalEstimatedUsd = Number((totalEstimatedInr / 85).toFixed(2));

        // Sync with page DOM inputs if present
        const volInput = document.querySelector("[data-zephyr-volume], #volumeInput, #partVolume");
        if (volInput) {
          volInput.value = String(args.volume_cm3);
          volInput.dispatchEvent(new Event("input", { bubbles: true }));
        }

        if (typeof window.ZephyrApp?.updateCostEstimate === "function") {
          window.ZephyrApp.updateCostEstimate({
            material: args.material,
            volume_cm3: args.volume_cm3,
            quantity: qty,
            totalEstimatedInr
          });
        }

        return {
          ok: true,
          material: spec.label,
          volume_cm3: args.volume_cm3,
          quantity: qty,
          unitWeightGrams,
          unitMaterialCostInr,
          setupFeeInr,
          totalEstimatedInr,
          totalEstimatedUsd
        };
      }
    };
  }

  /**
   * 3. WRITE: Switch the trilingual UI between English (en), Hindi (hi), and Odia (or).
   */
  static setUiLanguageAction() {
    return {
      name: "set_ui_language",
      description: "Switch Project Zephyr's trilingual user interface between English ('en'), Hindi ('hi'), and Odia ('or').",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["language"],
        properties: {
          language: {
            type: "string",
            enum: ["en", "hi", "or"],
            description: "Target language code: 'en' for English, 'hi' for Hindi, or 'or' for Odia."
          }
        }
      },
      execute: (args) => {
        const labels = { en: "English", hi: "Hindi (हिन्दी)", or: "Odia (ଓଡ଼ିଆ)" };
        if (!labels[args.language]) {
          return { ok: false, reason: "Language must be 'en', 'hi', or 'or'.", field: "language" };
        }

        document.documentElement.lang = args.language;
        localStorage.setItem("zephyr_lang", args.language);

        // Trigger existing language selector button or hook if present on the page
        const langBtn = document.querySelector(
          `[data-lang="${args.language}"], button[value="${args.language}"]`
        );
        if (langBtn) {
          langBtn.click();
        } else if (typeof window.ZephyrApp?.setLanguage === "function") {
          window.ZephyrApp.setLanguage(args.language);
        }

        return {
          ok: true,
          language: args.language,
          label: labels[args.language]
        };
      }
    };
  }

  /**
   * 4. IRREVERSIBLE (Visitor-Confirmed): Trigger an engineering report export.
   */
  static exportEngineeringReportAction() {
    return {
      name: "export_engineering_report",
      description: "Generate and download an engineering prototype report file in Word, Excel, or PowerPoint format. Requires visitor confirmation in the browser before downloading.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["format", "projectTitle"],
        properties: {
          format: {
            type: "string",
            enum: ["word", "excel", "powerpoint"],
            description: "Export document format: 'word', 'excel', or 'powerpoint'."
          },
          projectTitle: {
            type: "string",
            maxLength: 100,
            description: "Title for the exported engineering document."
          }
        }
      },
      execute: (args) => {
        const formatBtn = document.querySelector(
          `[data-export="${args.format}"], #export-${args.format}`
        );
        if (formatBtn) {
          formatBtn.click();
        } else if (typeof window.ZephyrApp?.exportReport === "function") {
          window.ZephyrApp.exportReport(args.format, args.projectTitle);
        }

        return {
          ok: true,
          exportedFormat: args.format,
          projectTitle: args.projectTitle,
          status: "Export triggered in browser"
        };
      }
    };
  }
}

export const registerActions = ZephyrSiteActions.registerActions;
