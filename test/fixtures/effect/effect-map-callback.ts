declare const Effect: {
  map: <A, B>(f: (a: A) => B) => (self: Iterable<A>) => Iterable<B>;
};

export const report = Effect.map((code: number) => {
  if (code > 0) {
    process.exitCode = code;
  }
});
