import * as clay from './public-api';

describe('@voidbrain/clay entry point', () => {
  it('exports the page spec and board formats, the renderer, the board and boardToSpec', () => {
    expect(Object.keys(clay).sort()).toEqual([
      'ClayBoard',
      'ClaySpecRenderer',
      'PAGE_SPEC_LIMITS',
      'applyBoardFileOps',
      'boardToSpec',
      'checkRenderable',
      'parseBoardFile',
      'serializeBoardFile',
      'validateBoardFile',
      'validatePageSpec',
    ]);
  });
});
