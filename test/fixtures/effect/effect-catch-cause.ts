declare const Effect: {
  catch: (handler: (cause: Error) => string) => string;
};

export const message = Effect.catch((cause) => cause.message);
