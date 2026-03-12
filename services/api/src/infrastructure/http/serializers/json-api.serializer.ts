export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export class JSONAPISerializer {
  public serializerConfig!: () => {
    type: string;
    attributes: string[];
    relationships?: Record<string, unknown>;
    canBeIncluded?: boolean;
  };

  public serialize(payload: { data: any; meta?: PaginationMeta }) {
    const config = this.serializerConfig();

    const serializeItem = (item: any) => {
      if (!item) return null;

      const { id, ...rest } = item;
      const attributes: Record<string, any> = {};

      for (const attr of config.attributes) {
        if (rest[attr] !== undefined) {
          attributes[attr] = rest[attr];
        }
      }

      const relationships: Record<string, any> = {};
      if (config.relationships) {
        for (const [relName, relConfig] of Object.entries(
          config.relationships as Record<string, any>
        )) {
          const relData = rest[relName];
          if (relData !== undefined) {
            const relType =
              relConfig.type ||
              (relConfig.config ? relConfig.config().type : undefined);

            if (relType) {
              if (Array.isArray(relData)) {
                relationships[relName] = {
                  data: relData.map((r: any) => ({
                    type: relType,
                    id: String(r.id),
                  })),
                };
              } else if (relData && relData.id) {
                relationships[relName] = {
                  data: { type: relType, id: String(relData.id) },
                };
              } else if (relData === null) {
                relationships[relName] = { data: null };
              }
            }
          }
        }
      }

      return {
        type: config.type,
        ...(id ? { id: String(id) } : {}),
        attributes,
        ...(Object.keys(relationships).length > 0 ? { relationships } : {}),
      };
    };

    return {
      data: Array.isArray(payload.data)
        ? payload.data.map(serializeItem)
        : serializeItem(payload.data),
      ...(payload.meta ? { meta: payload.meta } : {}),
    };
  }
}

export class JSONAPIDeserializer {
  static deserialize(body: any) {
    if (!body || typeof body !== "object" || !("data" in body)) {
      return { data: body };
    }

    const parseItem = (item: any) => {
      if (!item) return null;
      return {
        ...(item.id ? { id: item.id } : {}),
        ...item.attributes,
      };
    };

    return {
      data: Array.isArray(body.data)
        ? body.data.map(parseItem)
        : parseItem(body.data),
    };
  }
}

// --- Deserializer ---

export function deserialize<T = Record<string, unknown>>(body: unknown): T {
  const result = JSONAPIDeserializer.deserialize(body);
  return result.data as T;
}

// --- Serializer helpers ---

export function createSerializer(
  config: () => {
    type: string;
    attributes: string[];
    relationships?: Record<string, unknown>;
    canBeIncluded?: boolean;
  },
) {
  const serializer = new JSONAPISerializer();
  serializer.serializerConfig = config;
  return serializer;
}

export function serializeOne(
  serializer: JSONAPISerializer,
  data: Record<string, unknown>,
) {
  return serializer.serialize({ data });
}

export function serializeMany(
  serializer: JSONAPISerializer,
  data: Record<string, unknown>[],
  meta?: PaginationMeta,
) {
  return serializer.serialize({ data, meta });
}
