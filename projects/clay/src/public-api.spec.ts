import * as clay from './public-api';

describe('@voidbrain/clay entry point', () => {
  it('exports the page spec and board formats, the renderer and the board', () => {
    expect(Object.keys(clay).sort()).toEqual([
      'ClayBoard',
      'ClaySpecRenderer',
      'PAGE_SPEC_LIMITS',
      'applyBoardFileOps',
      'checkRenderable',
      'parseBoardFile',
      'serializeBoardFile',
      'validateBoardFile',
      'validatePageSpec',
    ]);
  });
});
