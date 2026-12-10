import * as clay from './public-api';

describe('@voidbrain/clay entry point', () => {
  it('loads and exports nothing yet', () => {
    expect(Object.keys(clay)).toEqual([]);
  });
});
