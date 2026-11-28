declare const Effect: {
  catch: (handler: () => string) => (self: string) => string;
  fn: (name: string) => (body: () => Generator<never, void>, pipe: (self: string) => string) => string;
  succeed: (value: string) => string;
};

export const version = Effect.fn("version")(function* () {}, Effect.catch(() => Effect.succeed("0.0.0")));
