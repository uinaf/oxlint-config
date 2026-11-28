declare const Effect: { catch: (handler: (error: { _tag: string }) => number) => number };

export const handled = Effect.catch((error) => (error._tag === "NotFound" ? 1 : 2));
