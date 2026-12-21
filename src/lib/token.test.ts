import { readAudience } from './token';

const tokenWith = (claims: object) => `header.${btoa(JSON.stringify(claims))}.signature`;

describe('readAudience', () => {
  it('reads one audience or several', () => {
    expect(readAudience(tokenWith({ aud: 'https://a.invalid' }))).toEqual(['https://a.invalid']);
    expect(readAudience(tokenWith({ aud: ['a', 'b'] }))).toEqual(['a', 'b']);
  });

  it('returns nothing for a token it cannot read', () => {
    expect(readAudience('opaque')).toEqual([]);
    expect(readAudience('a.!!!.c')).toEqual([]);
    expect(readAudience(tokenWith({}))).toEqual([]);
  });
});
