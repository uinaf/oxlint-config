declare const Config: { use: <A>(f: (config: { port: number }) => A) => A };

export const port = Config.use((config) => config.port);
