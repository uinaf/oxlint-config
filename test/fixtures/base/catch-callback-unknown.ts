export async function settle(task: Promise<string>): Promise<string> {
  return task.catch((error: unknown) => String(error).trim());
}
