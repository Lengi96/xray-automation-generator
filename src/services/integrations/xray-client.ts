export class XrayClient {
  constructor(
    private readonly config: {
      stepsFieldId?: string;
      preconditionsFieldId?: string;
    }
  ) {}

  extractSteps(fields: Record<string, unknown>) {
    if (!this.config.stepsFieldId) {
      return [];
    }

    const value = fields[this.config.stepsFieldId];

    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .map((item, index) => {
        if (!item || typeof item !== "object") {
          return null;
        }

        const record = item as Record<string, unknown>;

        return {
          id: `live-step-${index + 1}`,
          index: index + 1,
          action: String(record.action ?? "").trim(),
          expectedResult: String(record.result ?? "").trim() || undefined,
          raw: {
            action: String(record.action ?? ""),
            expectedResult: String(record.result ?? "")
          }
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item?.action));
  }

  extractPreconditions(fields: Record<string, unknown>) {
    if (!this.config.preconditionsFieldId) {
      return [];
    }

    const value = fields[this.config.preconditionsFieldId];

    if (typeof value !== "string") {
      return [];
    }

    return value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }
}
