declare const PlatformError: {
  systemError: (options: { _tag: string; method: string; module: string }) => Error;
};

export const denied = PlatformError.systemError({
  _tag: "PermissionDenied",
  method: "readFileString",
  module: "FileSystem",
});
