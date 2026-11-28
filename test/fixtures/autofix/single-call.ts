export const append = (values: Array<number>, next: () => number): Array<number> => {
  values.push(1);
  values.push(next());

  return values;
};
