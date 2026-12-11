import * as clay from './public-api';

describe('@voidbrain/clay entry point', () => {
  it('exports the page spec format', () => {
    expect(Object.keys(clay).sort()).toEqual(['PAGE_SPEC_LIMITS', 'validatePageSpec']);
  });
});
