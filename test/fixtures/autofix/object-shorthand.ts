export const factories = {
  point: function (this: { x: number }, x: number) {
    this.x = x;
  },
};
