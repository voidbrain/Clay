import * as clay from './public-api';

describe('@voidbrain/clay entry point', () => {
  it('exports the page spec format and its renderer', () => {
    expect(Object.keys(clay).sort()).toEqual([
      'ClaySpecRenderer',
      'PAGE_SPEC_LIMITS',
      'checkRenderable',
      'validatePageSpec',
    ]);
  });
});
