export async function load(): Promise<number> {
  return 1;
}

void Promise.resolve().then(() => {
  load();
});
