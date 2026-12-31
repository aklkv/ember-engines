export class External {
  constructor(segments) {
    this.segments = segments;
  }
}

// A place the engine links to that its host supplies. Names the models.
export function external(...segments) {
  return new External(segments);
}
